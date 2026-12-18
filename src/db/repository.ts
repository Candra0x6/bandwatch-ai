import { and, asc, eq, gte, sql } from 'drizzle-orm';
import type {
  BaselineDayPoint,
  DiscoCode,
  FeederListItem,
  FeederProvenance,
  FeederSupplyDetail,
  LiveDayPoint,
  ServiceBand,
} from '@/contracts';
import {
  VERIFIED_FEEDER_SEED_ROWS,
  computeBaselineSeriesStats,
  evaluateBandASupply,
  filterFeeders,
  formatWatDate,
  getFeederSeedById,
  roundKwh,
} from '@/lib/domain';
import { getNeonDb } from './client';
import {
  feederBaselinesTable,
  feedersTable,
  supplyReportsTable,
} from './schema';

export const MAX_REPORTS_PER_15_MIN = 10;
export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
export const CORROBORATION_MIN_REPORTERS = 3;
export const SUPPLY_WINDOW_DAYS = 7;

export class RateLimitError extends Error {
  readonly retryAfterSeconds: number;

  constructor(
    message = 'Too many supply reports submitted from this connection. Please try again in 15 minutes.',
    retryAfterSeconds = 900,
  ) {
    super(message);
    this.name = 'RateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class FeederNotFoundError extends Error {
  readonly feederId: string;

  constructor(feederId: string) {
    super(`Feeder "${feederId}" was not found.`);
    this.name = 'FeederNotFoundError';
    this.feederId = feederId;
  }
}

export interface RecordSupplyReportParams {
  readonly feederId: string;
  readonly hoursSupplied: number;
  readonly reporterHash: string;
  readonly ipHash: string;
  readonly now?: Date;
}

export interface RecordSupplyReportResult {
  readonly detail: FeederSupplyDetail;
  readonly reportRecorded: {
    readonly reportDateWat: string;
    readonly hoursSupplied: number;
    readonly updated: boolean;
  };
}

export interface SupplyTrackerRepository {
  listFeeders(params?: {
    disco?: DiscoCode;
    query?: string;
  }): Promise<FeederListItem[]>;
  getFeederDetail(
    feederId: string,
    now?: Date,
  ): Promise<FeederSupplyDetail | null>;
  recordReport(
    params: RecordSupplyReportParams,
  ): Promise<RecordSupplyReportResult>;
}

interface RawLiveReport {
  readonly reportDateWat: string;
  readonly hoursSupplied: number;
  readonly reporterHash: string;
}

function getWatWindowStartDate(now: Date, windowDays: number): string {
  const millisPerDay = 24 * 60 * 60 * 1000;
  const startInstant = new Date(now.getTime() - (windowDays - 1) * millisPerDay);
  return formatWatDate(startInstant);
}

function buildFeederSupplyDetail(
  feeder: FeederListItem,
  baselineDays: readonly BaselineDayPoint[],
  liveReports: readonly RawLiveReport[],
): FeederSupplyDetail {
  const sortedBaseline = [...baselineDays].sort((a, b) => a.dayOffset - b.dayOffset);
  const baselineStats = computeBaselineSeriesStats(
    sortedBaseline,
    feeder.promisedHours,
  );

  const distinctReporterSet = new Set<string>();
  const shortfallReporterSet = new Set<string>();
  const dayBuckets = new Map<string, { totalHours: number; reporters: Set<string>; count: number }>();

  let totalLiveHours = 0;

  for (const report of liveReports) {
    distinctReporterSet.add(report.reporterHash);
    totalLiveHours += report.hoursSupplied;
    if (report.hoursSupplied < feeder.promisedHours) {
      shortfallReporterSet.add(report.reporterHash);
    }

    const bucket = dayBuckets.get(report.reportDateWat) ?? {
      totalHours: 0,
      reporters: new Set<string>(),
      count: 0,
    };
    bucket.totalHours += report.hoursSupplied;
    bucket.count += 1;
    bucket.reporters.add(report.reporterHash);
    dayBuckets.set(report.reportDateWat, bucket);
  }

  const reportCount = liveReports.length;
  const distinctReporters = distinctReporterSet.size;
  const shortfallReporters = shortfallReporterSet.size;
  const avgHours = reportCount > 0 ? roundKwh(totalLiveHours / reportCount) : null;
  const isCorroborated = shortfallReporters >= CORROBORATION_MIN_REPORTERS;

  const provenance: FeederProvenance =
    reportCount === 0
      ? 'sample_baseline'
      : isCorroborated
        ? 'community_corroborated'
        : 'live_uncorroborated';

  const dailySeries: LiveDayPoint[] = Array.from(dayBuckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([reportDateWat, bucket]) => ({
      reportDateWat,
      avgHours: roundKwh(bucket.totalHours / bucket.count),
      distinctReporters: bucket.reporters.size,
    }));

  let liveConsecutiveShortfallDays = 0;
  for (let i = dailySeries.length - 1; i >= 0; i -= 1) {
    const point = dailySeries[i];
    if (point && point.avgHours < feeder.promisedHours) {
      liveConsecutiveShortfallDays += 1;
    } else {
      break;
    }
  }

  const monthlyKwhBasis = feeder.publishedCapKwh ?? 300;
  const remedy =
    feeder.band === 'A'
      ? evaluateBandASupply(
          isCorroborated && avgHours !== null ? avgHours : baselineStats.avgHours,
          isCorroborated
            ? Math.max(liveConsecutiveShortfallDays, baselineStats.consecutiveShortfallDays)
            : baselineStats.consecutiveShortfallDays,
          feeder.band,
          feeder.disco,
          monthlyKwhBasis,
        )
      : null;

  return {
    feeder,
    baselineSeries: {
      dataLabel: 'Sample Baseline Data',
      days: sortedBaseline,
      avgHours: baselineStats.avgHours,
      consecutiveShortfallDays: baselineStats.consecutiveShortfallDays,
    },
    liveCommunity: {
      windowDays: SUPPLY_WINDOW_DAYS,
      reportCount,
      distinctReporters,
      shortfallReporters,
      avgHours,
      isCorroborated,
      provenance,
      dailySeries,
    },
    remedy,
  };
}

interface StoredMemoryReport {
  readonly feederId: string;
  readonly reportDateWat: string;
  hoursSupplied: number;
  readonly reporterHash: string;
  readonly ipHash: string;
  readonly createdAtMs: number;
  updatedAtMs: number;
}

export class InMemorySupplyTrackerRepository implements SupplyTrackerRepository {
  private readonly reports = new Map<string, StoredMemoryReport>();
  private readonly ipActivityMs = new Map<string, number[]>();

  async listFeeders(params?: {
    disco?: DiscoCode;
    query?: string;
  }): Promise<FeederListItem[]> {
    return [...filterFeeders(params?.disco, params?.query)];
  }

  async getFeederDetail(
    feederId: string,
    now: Date = new Date(),
  ): Promise<FeederSupplyDetail | null> {
    const seed = getFeederSeedById(feederId);
    if (!seed) {
      return null;
    }
    const windowStart = getWatWindowStartDate(now, SUPPLY_WINDOW_DAYS);
    const liveReports: RawLiveReport[] = [];

    for (const report of this.reports.values()) {
      if (report.feederId === feederId && report.reportDateWat >= windowStart) {
        liveReports.push({
          reportDateWat: report.reportDateWat,
          hoursSupplied: report.hoursSupplied,
          reporterHash: report.reporterHash,
        });
      }
    }

    const feeder: FeederListItem = {
      id: seed.id,
      disco: seed.disco,
      businessUnit: seed.businessUnit,
      name: seed.name,
      state: seed.state,
      band: seed.band,
      promisedHours: seed.promisedHours,
      publishedCapKwh: seed.publishedCapKwh,
      capScheduleLabel: seed.capScheduleLabel,
    };

    return buildFeederSupplyDetail(feeder, seed.baselineDays, liveReports);
  }

  async recordReport(
    params: RecordSupplyReportParams,
  ): Promise<RecordSupplyReportResult> {
    const seed = getFeederSeedById(params.feederId);
    if (!seed) {
      throw new FeederNotFoundError(params.feederId);
    }

    const now = params.now ?? new Date();
    const nowMs = now.getTime();
    const windowCutoffMs = nowMs - RATE_LIMIT_WINDOW_MS;

    const existingTimestamps = this.ipActivityMs.get(params.ipHash) ?? [];
    const recentTimestamps = existingTimestamps.filter((ts) => ts >= windowCutoffMs);

    if (recentTimestamps.length >= MAX_REPORTS_PER_15_MIN) {
      this.ipActivityMs.set(params.ipHash, recentTimestamps);
      throw new RateLimitError();
    }

    recentTimestamps.push(nowMs);
    this.ipActivityMs.set(params.ipHash, recentTimestamps);

    const reportDateWat = formatWatDate(now);
    const roundedHours = Math.round(params.hoursSupplied * 2) / 2;
    const key = `${params.feederId}|${reportDateWat}|${params.reporterHash}`;
    const existing = this.reports.get(key);

    let updated = false;
    if (existing) {
      existing.hoursSupplied = roundedHours;
      existing.updatedAtMs = nowMs;
      updated = true;
    } else {
      this.reports.set(key, {
        feederId: params.feederId,
        reportDateWat,
        hoursSupplied: roundedHours,
        reporterHash: params.reporterHash,
        ipHash: params.ipHash,
        createdAtMs: nowMs,
        updatedAtMs: nowMs,
      });
    }

    const detail = await this.getFeederDetail(params.feederId, now);
    if (!detail) {
      throw new FeederNotFoundError(params.feederId);
    }

    return {
      detail,
      reportRecorded: {
        reportDateWat,
        hoursSupplied: roundedHours,
        updated,
      },
    };
  }

  clear(): void {
    this.reports.clear();
    this.ipActivityMs.clear();
  }
}

function toDiscoCode(raw: string): DiscoCode {
  if (raw === 'AEDC' || raw === 'IE' || raw === 'EKEDC') {
    return raw;
  }
  return 'OTHER';
}

function toServiceBand(raw: string): ServiceBand {
  if (
    raw === 'A' ||
    raw === 'B' ||
    raw === 'C' ||
    raw === 'D' ||
    raw === 'E' ||
    raw === 'R1'
  ) {
    return raw;
  }
  return 'A';
}

export class NeonSupplyTrackerRepository implements SupplyTrackerRepository {
  async listFeeders(params?: {
    disco?: DiscoCode;
    query?: string;
  }): Promise<FeederListItem[]> {
    const db = getNeonDb();
    const rows = await db
      .select()
      .from(feedersTable)
      .orderBy(asc(feedersTable.discoCode), asc(feedersTable.name));

    if (rows.length === 0) {
      return [...filterFeeders(params?.disco, params?.query)];
    }

    const normalizedQuery = params?.query?.trim().toLowerCase() ?? '';
    return rows
      .map(
        (row): FeederListItem => ({
          id: row.id,
          disco: toDiscoCode(row.discoCode),
          businessUnit: row.businessUnit,
          name: row.name,
          state: row.state,
          band: toServiceBand(row.band),
          promisedHours: row.promisedHours,
          publishedCapKwh: row.publishedCapKwh,
          capScheduleLabel: row.capScheduleLabel,
        }),
      )
      .filter((feeder) => {
        if (params?.disco && params.disco !== 'OTHER' && feeder.disco !== params.disco) {
          return false;
        }
        if (!normalizedQuery) {
          return true;
        }
        return (
          feeder.name.toLowerCase().includes(normalizedQuery) ||
          feeder.businessUnit.toLowerCase().includes(normalizedQuery) ||
          feeder.state.toLowerCase().includes(normalizedQuery) ||
          feeder.disco.toLowerCase().includes(normalizedQuery)
        );
      });
  }

  async getFeederDetail(
    feederId: string,
    now: Date = new Date(),
  ): Promise<FeederSupplyDetail | null> {
    const db = getNeonDb();
    const feederRows = await db
      .select()
      .from(feedersTable)
      .where(eq(feedersTable.id, feederId))
      .limit(1);

    const dbFeeder = feederRows[0];
    const fallbackSeed = getFeederSeedById(feederId);
    if (!dbFeeder && !fallbackSeed) {
      return null;
    }

    const feeder: FeederListItem = dbFeeder
      ? {
          id: dbFeeder.id,
          disco: toDiscoCode(dbFeeder.discoCode),
          businessUnit: dbFeeder.businessUnit,
          name: dbFeeder.name,
          state: dbFeeder.state,
          band: toServiceBand(dbFeeder.band),
          promisedHours: dbFeeder.promisedHours,
          publishedCapKwh: dbFeeder.publishedCapKwh,
          capScheduleLabel: dbFeeder.capScheduleLabel,
        }
      : {
          id: fallbackSeed ? fallbackSeed.id : feederId,
          disco: fallbackSeed ? fallbackSeed.disco : 'OTHER',
          businessUnit: fallbackSeed ? fallbackSeed.businessUnit : '',
          name: fallbackSeed ? fallbackSeed.name : '',
          state: fallbackSeed ? fallbackSeed.state : '',
          band: fallbackSeed ? fallbackSeed.band : 'A',
          promisedHours: fallbackSeed ? fallbackSeed.promisedHours : 20,
          publishedCapKwh: fallbackSeed ? fallbackSeed.publishedCapKwh : null,
          capScheduleLabel: fallbackSeed ? fallbackSeed.capScheduleLabel : '',
        };

    const baselineRows = await db
      .select()
      .from(feederBaselinesTable)
      .where(eq(feederBaselinesTable.feederId, feederId))
      .orderBy(asc(feederBaselinesTable.dayOffset));

    const baselineDays: readonly BaselineDayPoint[] =
      baselineRows.length > 0
        ? baselineRows.map((row) => ({
            dayOffset: row.dayOffset,
            label: row.label,
            hours: Number(row.baselineHours),
          }))
        : (fallbackSeed?.baselineDays ?? []);

    const windowStart = getWatWindowStartDate(now, SUPPLY_WINDOW_DAYS);
    const liveRows = await db
      .select({
        reportDateWat: supplyReportsTable.reportDateWat,
        hoursSupplied: supplyReportsTable.hoursSupplied,
        reporterHash: supplyReportsTable.reporterHash,
      })
      .from(supplyReportsTable)
      .where(
        and(
          eq(supplyReportsTable.feederId, feederId),
          gte(supplyReportsTable.reportDateWat, windowStart),
        ),
      );

    const liveReports: RawLiveReport[] = liveRows.map((row) => ({
      reportDateWat: row.reportDateWat,
      hoursSupplied: Number(row.hoursSupplied),
      reporterHash: row.reporterHash,
    }));

    return buildFeederSupplyDetail(feeder, baselineDays, liveReports);
  }

  async recordReport(
    params: RecordSupplyReportParams,
  ): Promise<RecordSupplyReportResult> {
    const db = getNeonDb();
    const now = params.now ?? new Date();

    const feederExists = await db
      .select({ id: feedersTable.id })
      .from(feedersTable)
      .where(eq(feedersTable.id, params.feederId))
      .limit(1);

    if (feederExists.length === 0) {
      const seed = getFeederSeedById(params.feederId);
      if (!seed) {
        throw new FeederNotFoundError(params.feederId);
      }
      await db
        .insert(feedersTable)
        .values({
          id: seed.id,
          discoCode: seed.disco,
          businessUnit: seed.businessUnit,
          name: seed.name,
          state: seed.state,
          band: seed.band,
          promisedHours: seed.promisedHours,
          publishedCapKwh: seed.publishedCapKwh,
          capScheduleLabel: seed.capScheduleLabel,
        })
        .onConflictDoNothing();
    }

    const windowStart = new Date(now.getTime() - RATE_LIMIT_WINDOW_MS);
    const burstRows = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(supplyReportsTable)
      .where(
        and(
          eq(supplyReportsTable.ipHash, params.ipHash),
          gte(supplyReportsTable.updatedAt, windowStart),
        ),
      );

    const recentCount = burstRows[0]?.count ?? 0;
    if (recentCount >= MAX_REPORTS_PER_15_MIN) {
      throw new RateLimitError();
    }

    const reportDateWat = formatWatDate(now);
    const roundedHours = Math.round(params.hoursSupplied * 2) / 2;
    const hoursDecimal = roundedHours.toFixed(1);

    const existing = await db
      .select({ id: supplyReportsTable.id })
      .from(supplyReportsTable)
      .where(
        and(
          eq(supplyReportsTable.feederId, params.feederId),
          eq(supplyReportsTable.reportDateWat, reportDateWat),
          eq(supplyReportsTable.reporterHash, params.reporterHash),
        ),
      )
      .limit(1);

    await db
      .insert(supplyReportsTable)
      .values({
        feederId: params.feederId,
        reportDateWat,
        hoursSupplied: hoursDecimal,
        reporterHash: params.reporterHash,
        ipHash: params.ipHash,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [
          supplyReportsTable.feederId,
          supplyReportsTable.reportDateWat,
          supplyReportsTable.reporterHash,
        ],
        set: {
          hoursSupplied: hoursDecimal,
          ipHash: params.ipHash,
          updatedAt: now,
        },
      });

    const detail = await this.getFeederDetail(params.feederId, now);
    if (!detail) {
      throw new FeederNotFoundError(params.feederId);
    }

    return {
      detail,
      reportRecorded: {
        reportDateWat,
        hoursSupplied: roundedHours,
        updated: existing.length > 0,
      },
    };
  }
}

const MEMORY_REPO_GLOBAL_KEY = Symbol.for('bandwatch.inMemorySupplyTrackerRepo');

type GlobalWithRepo = typeof globalThis & {
  [MEMORY_REPO_GLOBAL_KEY]?: InMemorySupplyTrackerRepository;
};

let neonRepoInstance: NeonSupplyTrackerRepository | null = null;

export function getPersistenceMode(): 'neon' | 'memory' {
  return process.env.DATABASE_URL?.trim() ? 'neon' : 'memory';
}

export function getInMemorySupplyTrackerRepository(): InMemorySupplyTrackerRepository {
  const g = globalThis as GlobalWithRepo;
  if (!g[MEMORY_REPO_GLOBAL_KEY]) {
    g[MEMORY_REPO_GLOBAL_KEY] = new InMemorySupplyTrackerRepository();
  }
  return g[MEMORY_REPO_GLOBAL_KEY];
}

export function getSupplyTrackerRepository(): SupplyTrackerRepository {
  if (getPersistenceMode() === 'neon') {
    if (!neonRepoInstance) {
      neonRepoInstance = new NeonSupplyTrackerRepository();
    }
    return neonRepoInstance;
  }
  return getInMemorySupplyTrackerRepository();
}

export { VERIFIED_FEEDER_SEED_ROWS };
