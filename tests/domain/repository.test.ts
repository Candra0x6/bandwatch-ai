import { describe, expect, it } from 'vitest';
import {
  FeederNotFoundError,
  InMemorySupplyTrackerRepository,
  RateLimitError,
  getPersistenceMode,
} from '@/db/repository';

describe('InMemorySupplyTrackerRepository corroboration, upsert, isolation, and rate limit', () => {
  const fixedNow = new Date('2026-12-18T14:00:00.000Z');
  const allenFeederId = 'ie-ikeja-allen';

  it('defaults to memory mode when DATABASE_URL is unset and keeps baselines isolated from corroboration', async () => {
    const previousUrl = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    expect(getPersistenceMode()).toBe('memory');
    if (previousUrl !== undefined) {
      process.env.DATABASE_URL = previousUrl;
    }

    const repo = new InMemorySupplyTrackerRepository();
    const detail = await repo.getFeederDetail(allenFeederId, fixedNow);

    expect(detail).not.toBeNull();
    expect(detail?.baselineSeries.dataLabel).toBe('Sample Baseline Data');
    expect(detail?.baselineSeries.avgHours).toBe(12.5);
    expect(detail?.baselineSeries.consecutiveShortfallDays).toBe(7);

    expect(detail?.liveCommunity.reportCount).toBe(0);
    expect(detail?.liveCommunity.distinctReporters).toBe(0);
    expect(detail?.liveCommunity.shortfallReporters).toBe(0);
    expect(detail?.liveCommunity.isCorroborated).toBe(false);
    expect(detail?.liveCommunity.provenance).toBe('sample_baseline');
  });

  it('preserves 12.5h decimal precision, enforces >= 3 distinct shortfall reporters, and upserts same-day duplicates', async () => {
    const repo = new InMemorySupplyTrackerRepository();

    const r1 = await repo.recordReport({
      feederId: allenFeederId,
      hoursSupplied: 12.5,
      reporterHash: 'reporter-1',
      ipHash: 'ip-1',
      now: fixedNow,
    });
    expect(r1.reportRecorded.hoursSupplied).toBe(12.5);
    expect(r1.reportRecorded.updated).toBe(false);
    expect(r1.detail.liveCommunity.avgHours).toBe(12.5);
    expect(r1.detail.liveCommunity.distinctReporters).toBe(1);
    expect(r1.detail.liveCommunity.isCorroborated).toBe(false);
    expect(r1.detail.liveCommunity.provenance).toBe('live_uncorroborated');

    const r1Dup = await repo.recordReport({
      feederId: allenFeederId,
      hoursSupplied: 13.0,
      reporterHash: 'reporter-1',
      ipHash: 'ip-1',
      now: new Date(fixedNow.getTime() + 60_000),
    });
    expect(r1Dup.reportRecorded.updated).toBe(true);
    expect(r1Dup.detail.liveCommunity.reportCount).toBe(1);
    expect(r1Dup.detail.liveCommunity.distinctReporters).toBe(1);
    expect(r1Dup.detail.liveCommunity.avgHours).toBe(13);
    expect(r1Dup.detail.liveCommunity.isCorroborated).toBe(false);

    const r2 = await repo.recordReport({
      feederId: allenFeederId,
      hoursSupplied: 12.0,
      reporterHash: 'reporter-2',
      ipHash: 'ip-2',
      now: fixedNow,
    });
    expect(r2.detail.liveCommunity.distinctReporters).toBe(2);
    expect(r2.detail.liveCommunity.shortfallReporters).toBe(2);
    expect(r2.detail.liveCommunity.isCorroborated).toBe(false);
    expect(r2.detail.liveCommunity.provenance).toBe('live_uncorroborated');

    const compliantReporter = await repo.recordReport({
      feederId: allenFeederId,
      hoursSupplied: 21.0,
      reporterHash: 'reporter-compliant',
      ipHash: 'ip-compliant',
      now: fixedNow,
    });
    expect(compliantReporter.detail.liveCommunity.distinctReporters).toBe(3);
    expect(compliantReporter.detail.liveCommunity.shortfallReporters).toBe(2);
    expect(compliantReporter.detail.liveCommunity.isCorroborated).toBe(false);

    const r3 = await repo.recordReport({
      feederId: allenFeederId,
      hoursSupplied: 11.5,
      reporterHash: 'reporter-3',
      ipHash: 'ip-3',
      now: fixedNow,
    });
    expect(r3.detail.liveCommunity.distinctReporters).toBe(4);
    expect(r3.detail.liveCommunity.shortfallReporters).toBe(3);
    expect(r3.detail.liveCommunity.isCorroborated).toBe(true);
    expect(r3.detail.liveCommunity.provenance).toBe('community_corroborated');
  });

  it('rejects > 10 submissions from the same IP hash within 15 minutes and throws FeederNotFoundError for unknown feeders', async () => {
    const repo = new InMemorySupplyTrackerRepository();

    await expect(
      repo.recordReport({
        feederId: 'non-existent-feeder',
        hoursSupplied: 12.5,
        reporterHash: 'rep-x',
        ipHash: 'ip-x',
        now: fixedNow,
      }),
    ).rejects.toBeInstanceOf(FeederNotFoundError);

    for (let i = 0; i < 10; i += 1) {
      await repo.recordReport({
        feederId: allenFeederId,
        hoursSupplied: 12.5,
        reporterHash: `burst-reporter-${i}`,
        ipHash: 'burst-ip',
        now: new Date(fixedNow.getTime() + i * 1000),
      });
    }

    await expect(
      repo.recordReport({
        feederId: allenFeederId,
        hoursSupplied: 12.5,
        reporterHash: 'burst-reporter-10',
        ipHash: 'burst-ip',
        now: new Date(fixedNow.getTime() + 11_000),
      }),
    ).rejects.toBeInstanceOf(RateLimitError);
  });

  it('computes report_date_wat strictly in Africa/Lagos (UTC+1) across midnight boundary', async () => {
    const repo = new InMemorySupplyTrackerRepository();
    const utcLateNight = new Date('2026-12-18T23:30:00.000Z');
    const recorded = await repo.recordReport({
      feederId: allenFeederId,
      hoursSupplied: 14.5,
      reporterHash: 'wat-reporter',
      ipHash: 'wat-ip',
      now: utcLateNight,
    });

    expect(recorded.reportRecorded.reportDateWat).toBe('2026-12-19');
    expect(recorded.reportRecorded.hoursSupplied).toBe(14.5);
  });
});
