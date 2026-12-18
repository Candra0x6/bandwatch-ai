'use client';

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  FileText,
  Loader2,
  Search,
  ShieldCheck,
  TrendingDown,
} from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  FeederListResponseSchema,
  SupplyReportResponseSchema,
  type DiscoCode,
  type FeederListItem,
  type FeederSupplyDetail,
} from '@/contracts';
import {
  VERIFIED_FEEDERS,
  computeBaselineSeriesStats,
  evaluateBandASupply,
  formatNaira,
  getDefaultTariffExVat,
  getFeederSeedById,
} from '@/lib/domain';
import { cn } from '@/lib/client/cn';
import { AdministrativeDisclaimer } from './AdministrativeDisclaimer';
import { SupplyBenchmarkChart } from './SupplyBenchmarkChart';

const DISCO_FILTER_OPTIONS: readonly { value: DiscoCode | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All DisCos' },
  { value: 'AEDC', label: 'AEDC' },
  { value: 'IE', label: 'Ikeja Electric' },
  { value: 'EKEDC', label: 'Eko Electric' },
] as const;

const HOUR_PRESETS = [0, 6, 12, 16, 20, 24] as const;

function buildLocalFallbackDetail(feederId: string): FeederSupplyDetail {
  const seed = getFeederSeedById(feederId) ?? getFeederSeedById('ie-ikeja-allen');
  if (!seed) {
    throw new Error('Verified feeder seed table is unexpectedly empty.');
  }
  const baselineStats = computeBaselineSeriesStats(seed.baselineDays, seed.promisedHours);
  const remedy =
    seed.band === 'A'
      ? evaluateBandASupply(
          baselineStats.avgHours,
          baselineStats.consecutiveShortfallDays,
          seed.band,
          seed.disco,
          seed.publishedCapKwh ?? 300,
        )
      : null;

  return {
    feeder: {
      id: seed.id,
      disco: seed.disco,
      businessUnit: seed.businessUnit,
      name: seed.name,
      state: seed.state,
      band: seed.band,
      promisedHours: seed.promisedHours,
      publishedCapKwh: seed.publishedCapKwh,
      capScheduleLabel: seed.capScheduleLabel,
    },
    baselineSeries: {
      dataLabel: 'Sample Baseline Data',
      days: [...seed.baselineDays],
      avgHours: baselineStats.avgHours,
      consecutiveShortfallDays: baselineStats.consecutiveShortfallDays,
    },
    liveCommunity: {
      windowDays: 7,
      reportCount: 0,
      distinctReporters: 0,
      shortfallReporters: 0,
      avgHours: null,
      isCorroborated: false,
      provenance: 'sample_baseline',
      dailySeries: [],
    },
    remedy,
  };
}

export interface FeederSupplyTrackerProps {
  readonly initialFeederId: string | null;
  readonly onIncludeSupplyInComplaint: (detail: FeederSupplyDetail) => void;
}

export function FeederSupplyTracker({
  initialFeederId,
  onIncludeSupplyInComplaint,
}: FeederSupplyTrackerProps) {
  const listboxId = useId();
  const resolvedInitialId =
    initialFeederId && VERIFIED_FEEDERS.some((f) => f.id === initialFeederId)
      ? initialFeederId
      : 'ie-ikeja-allen';

  const [discoFilter, setDiscoFilter] = useState<DiscoCode | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [feeders, setFeeders] = useState<readonly FeederListItem[]>(VERIFIED_FEEDERS);
  const [selectedFeederId, setSelectedFeederId] = useState<string>(resolvedInitialId);
  const [detail, setDetail] = useState<FeederSupplyDetail>(() =>
    buildLocalFallbackDetail(resolvedInitialId),
  );
  const [isLoadingDetail, setIsLoadingDetail] = useState<boolean>(false);

  const [isComboboxOpen, setIsComboboxOpen] = useState<boolean>(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(0);
  const comboboxRef = useRef<HTMLDivElement | null>(null);

  const [hoursInput, setHoursInput] = useState<number>(12.5);
  const [isSubmittingReport, setIsSubmittingReport] = useState<boolean>(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadFeeder() {
      try {
        const response = await fetch(`/api/feeders?feederId=${encodeURIComponent(selectedFeederId)}`);
        if (cancelled) {
          return;
        }
        if (!response.ok) {
          setDetail(buildLocalFallbackDetail(selectedFeederId));
          setIsLoadingDetail(false);
          return;
        }
        const rawJson: unknown = await response.json();
        if (cancelled) {
          return;
        }
        const parsed = FeederListResponseSchema.safeParse(rawJson);
        if (parsed.success) {
          setFeeders(parsed.data.data);
          setDetail(parsed.data.detail ?? buildLocalFallbackDetail(selectedFeederId));
        } else {
          setDetail(buildLocalFallbackDetail(selectedFeederId));
        }
      } catch {
        if (!cancelled) {
          setDetail(buildLocalFallbackDetail(selectedFeederId));
        }
      } finally {
        if (!cancelled) {
          setIsLoadingDetail(false);
        }
      }
    }

    void loadFeeder();

    return () => {
      cancelled = true;
    };
  }, [selectedFeederId]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (comboboxRef.current && !comboboxRef.current.contains(event.target as Node)) {
        setIsComboboxOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filteredFeeders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return feeders.filter((item) => {
      if (discoFilter !== 'ALL' && item.disco !== discoFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(q) ||
        item.businessUnit.toLowerCase().includes(q) ||
        item.state.toLowerCase().includes(q) ||
        item.disco.toLowerCase().includes(q)
      );
    });
  }, [discoFilter, feeders, searchQuery]);

  const handleSelectFeeder = (feeder: FeederListItem) => {
    setIsLoadingDetail(true);
    setSelectedFeederId(feeder.id);
    setSearchQuery('');
    setIsComboboxOpen(false);
    setStatusToast(null);
    setSubmitError(null);
  };

  const handleComboboxKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsComboboxOpen(true);
      setHighlightedIndex((prev) =>
        filteredFeeders.length === 0 ? 0 : (prev + 1) % filteredFeeders.length,
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIsComboboxOpen(true);
      setHighlightedIndex((prev) =>
        filteredFeeders.length === 0
          ? 0
          : (prev - 1 + filteredFeeders.length) % filteredFeeders.length,
      );
    } else if (event.key === 'Enter') {
      if (isComboboxOpen && filteredFeeders[highlightedIndex]) {
        event.preventDefault();
        handleSelectFeeder(filteredFeeders[highlightedIndex]);
      }
    } else if (event.key === 'Escape') {
      setIsComboboxOpen(false);
    }
  };

  const handleLogHours = async () => {
    setIsSubmittingReport(true);
    setSubmitError(null);
    setStatusToast(null);

    try {
      const response = await fetch(
        `/api/feeders/${encodeURIComponent(detail.feeder.id)}/reports`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hoursSupplied: hoursInput }),
        },
      );

      const rawJson: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const apiMessage =
          typeof rawJson === 'object' &&
          rawJson !== null &&
          'error' in rawJson &&
          typeof (rawJson as { error?: { message?: unknown } }).error?.message === 'string'
            ? (rawJson as { error: { message: string } }).error.message
            : 'Could not save your daily power report right now. Please try again shortly.';
        setSubmitError(apiMessage);
        return;
      }

      const parsed = SupplyReportResponseSchema.safeParse(rawJson);
      if (!parsed.success) {
        setSubmitError('Server returned an unexpected response while saving your supply log.');
        return;
      }

      const updated = parsed.data.data;
      setDetail(updated);
      const corroborationSummary = updated.liveCommunity.isCorroborated
        ? `Community-Corroborated unlocked (${updated.liveCommunity.shortfallReporters} independent reporters).`
        : `${updated.liveCommunity.shortfallReporters} of 3 independent shortfall reports toward Community-Corroborated status.`;
      setStatusToast(
        `Logged ${hoursInput.toFixed(1)}h for ${updated.feeder.name}. ${corroborationSummary}`,
      );
    } catch {
      setSubmitError('Network error while logging power hours. Please check your connection.');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const activeAvgHours =
    detail.liveCommunity.avgHours !== null
      ? detail.liveCommunity.avgHours
      : detail.baselineSeries.avgHours;
  const promisedHours = detail.feeder.promisedHours;
  const dailyShortfall = Math.max(0, promisedHours - activeAvgHours);
  const provenance = detail.liveCommunity.provenance;
  const sliderPercent = (hoursInput / 24) * 100;

  const bandARateExVat = getDefaultTariffExVat(detail.feeder.disco, 'A', 'NON_MD');
  const targetBand = detail.remedy?.recommendedTargetBand ?? 'C';
  const targetRateExVat = getDefaultTariffExVat(detail.feeder.disco, targetBand, 'NON_MD');

  return (
    <div className="space-y-5 pb-28 md:pb-6">
      <div className="space-y-1">
        <p className="text-xs font-bold tracking-[0.06em] text-civic-700 uppercase">
          STEP 3 · 20-HOUR PROMISE VS. FEEDER REALITY (NERC BAND A TRACKER)
        </p>
        <h2 className="font-display text-[1.375rem] leading-[1.2] font-bold tracking-[-0.02em] text-ink-primary sm:text-[1.75rem]">
          Check your feeder&apos;s daily power delivery &amp; log today&apos;s hours
        </h2>
        <p className="text-sm text-ink-secondary">
          Band A customers pay ₦209.50/kWh (+ VAT) for a minimum of 20 hours/day. Track actual
          hours, corroborate feeder shortfalls with neighbors, and unlock NERC downgrade or 20%
          compensation credit remedies.
        </p>
      </div>

      <section
        aria-label="Feeder selector"
        className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by DisCo">
          {DISCO_FILTER_OPTIONS.map((option) => {
            const active = discoFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setDiscoFilter(option.value);
                  setHighlightedIndex(0);
                  setIsComboboxOpen(true);
                }}
                aria-pressed={active}
                className={cn(
                  'min-h-[44px] rounded-full px-4 text-sm font-semibold transition-colors',
                  active
                    ? 'bg-civic-600 text-white'
                    : 'border border-border-hairline bg-surface-subtle text-ink-primary hover:bg-civic-100',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div ref={comboboxRef} className="relative space-y-1.5">
          <label htmlFor="feeder-combobox" className="block text-sm font-semibold text-ink-primary">
            Search 30 Verified NERC Feeders (AEDC, Ikeja Electric, Eko Electric)
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              id="feeder-combobox"
              type="text"
              role="combobox"
              aria-expanded={isComboboxOpen}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={
                isComboboxOpen && filteredFeeders[highlightedIndex]
                  ? `feeder-opt-${filteredFeeders[highlightedIndex].id}`
                  : undefined
              }
              autoComplete="off"
              placeholder={`Current: ${detail.feeder.name} (${detail.feeder.businessUnit}) — type to search…`}
              value={searchQuery}
              onFocus={() => setIsComboboxOpen(true)}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setHighlightedIndex(0);
                setIsComboboxOpen(true);
              }}
              onKeyDown={handleComboboxKeyDown}
              className="min-h-[48px] w-full rounded-[10px] border border-border-control bg-surface pl-10 pr-4 text-base text-ink-primary"
            />
          </div>

          {isComboboxOpen ? (
            <ul
              id={listboxId}
              role="listbox"
              aria-label="Verified NERC feeders"
              className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-[12px] border border-border-control bg-surface p-1.5 shadow-elevated"
            >
              {filteredFeeders.length === 0 ? (
                <li className="px-3 py-3 text-sm text-ink-muted">
                  No verified feeders match &ldquo;{searchQuery}&rdquo;. Try searching Wuse, Allen,
                  Lugbe, Gwarinpa, or Lekki.
                </li>
              ) : (
                filteredFeeders.map((feeder, idx) => {
                  const isSelected = feeder.id === detail.feeder.id;
                  const isHighlighted = idx === highlightedIndex;
                  return (
                    <li
                      key={feeder.id}
                      id={`feeder-opt-${feeder.id}`}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectFeeder(feeder)}
                        className={cn(
                          'flex min-h-[48px] w-full items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-left text-sm transition-colors',
                          isHighlighted && 'bg-civic-100',
                          isSelected && 'font-semibold text-civic-700',
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink-primary">{feeder.name}</p>
                          <p className="truncate text-xs text-ink-secondary">
                            {feeder.disco} · {feeder.businessUnit} · {feeder.state}
                          </p>
                        </div>
                        <span className="bw-num shrink-0 rounded-full border border-border-hairline bg-canvas px-2.5 py-0.5 text-xs font-semibold text-ink-primary">
                          Band {feeder.band} ({feeder.promisedHours}h)
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          ) : null}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-7">
          <section
            aria-labelledby="supply-scorecard-heading"
            className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card sm:p-6 space-y-4"
          >
            <div className="flex flex-col gap-3 border-b border-border-hairline pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3
                    id="supply-scorecard-heading"
                    className="font-display text-lg font-bold text-ink-primary"
                  >
                    {detail.feeder.name}
                  </h3>
                  <p className="text-xs text-ink-secondary">
                    {detail.feeder.disco} · {detail.feeder.businessUnit} · {detail.feeder.state} ·
                    Band {detail.feeder.band}
                  </p>
                </div>
                {isLoadingDetail ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>Refreshing…</span>
                  </span>
                ) : null}
              </div>

              {detail.liveCommunity.isCorroborated && provenance === 'community_corroborated' ? (
                <div className="rounded-[10px] bg-verdict-green-solid px-3.5 py-2.5 text-white">
                  <div className="flex items-center gap-2 text-xs font-bold tracking-[0.05em] uppercase">
                    <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>
                      Community-Corroborated ({detail.liveCommunity.shortfallReporters} independent
                      reports)
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-verdict-green-bg">
                    3 or more distinct BandWatch consumers logged shortfall hours on this feeder
                    over the last 7 days.
                  </p>
                </div>
              ) : provenance === 'live_uncorroborated' ? (
                <div className="rounded-[10px] border border-verdict-amber-border bg-verdict-amber-bg px-3.5 py-2.5 text-verdict-amber-ink">
                  <div className="flex items-center gap-2 text-xs font-bold tracking-[0.05em] uppercase">
                    <Clock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>
                      Live Reports ({detail.liveCommunity.distinctReporters} of 3 logged)
                    </span>
                  </div>
                  <p className="mt-1 text-xs">
                    Needs 3 independent shortfall reports on this feeder within 7 days to unlock
                    Community-Corroborated status.
                  </p>
                </div>
              ) : (
                <div className="rounded-[10px] border border-dashed border-baseline-border bg-baseline-bg px-3.5 py-2.5 text-baseline-ink">
                  <div className="flex items-center gap-2 text-xs font-bold tracking-[0.05em] uppercase">
                    <Database className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>Sample Baseline Data</span>
                  </div>
                  <p className="mt-1 text-xs">
                    Pre-loaded historical/baseline reference for demonstration. Log today&apos;s
                    power hours on the right to start live community corroboration.
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-[10px] border border-border-hairline bg-canvas p-3.5">
                <p className="text-xs font-semibold text-ink-secondary">
                  Promised (Band {detail.feeder.band})
                </p>
                <p className="bw-num mt-1 text-2xl font-semibold text-ink-primary">
                  {promisedHours.toFixed(1)}h / day
                </p>
              </div>

              <div className="rounded-[10px] border border-border-hairline bg-canvas p-3.5">
                <p className="text-xs font-semibold text-ink-secondary">
                  {detail.liveCommunity.avgHours !== null
                    ? 'Live Feeder Avg'
                    : 'Baseline Feeder Avg'}
                </p>
                <p
                  className={cn(
                    'bw-num mt-1 text-2xl font-semibold',
                    activeAvgHours < promisedHours
                      ? 'text-verdict-red-solid'
                      : 'text-verdict-green-solid',
                  )}
                >
                  {activeAvgHours.toFixed(1)}h / day
                </p>
              </div>

              <div className="rounded-[10px] border border-border-hairline bg-canvas p-3.5">
                <p className="text-xs font-semibold text-ink-secondary">Daily Shortfall</p>
                <p
                  className={cn(
                    'bw-num mt-1 text-2xl font-semibold',
                    dailyShortfall > 0 ? 'text-verdict-red-solid' : 'text-verdict-green-solid',
                  )}
                >
                  {dailyShortfall > 0 ? `-${dailyShortfall.toFixed(1)}h / day` : '0.0h'}
                </p>
              </div>
            </div>

            <SupplyBenchmarkChart detail={detail} />
          </section>

          {detail.remedy && detail.remedy.dailyShortfallHours > 0 ? (
            <section
              aria-labelledby="remedies-heading"
              className="space-y-3"
            >
              <h3
                id="remedies-heading"
                className="font-display text-lg font-bold text-ink-primary"
              >
                Band A Shortfall Remedy Eligibility
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card space-y-2.5">
                  <div className="flex items-center gap-2 text-civic-700">
                    <TrendingDown className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <h4 className="font-sans text-base font-semibold text-ink-primary">
                      Band Downgrade Eligibility
                    </h4>
                  </div>
                  <p className="text-sm text-ink-secondary">
                    Sustained delivery below 20h/day qualifies this feeder for downgrade from{' '}
                    <span className="font-semibold text-ink-primary">Band A</span> to{' '}
                    <span className="font-semibold text-ink-primary">Band {targetBand}</span>.
                  </p>
                  <p className="bw-num rounded-[8px] border border-naira-border bg-naira-bg px-3 py-2 text-sm font-semibold text-naira-ink">
                    {formatNaira(bandARateExVat)}/kWh → {formatNaira(targetRateExVat)}/kWh ex-VAT
                  </p>
                  <p className="text-xs text-ink-muted">
                    Verify against active NERC or State Regulatory Order at submission.
                  </p>
                </div>

                <div className="rounded-[14px] border border-verdict-red-border/60 bg-surface p-4 shadow-card space-y-2.5">
                  <div className="flex items-center gap-2 text-verdict-red-ink">
                    <AlertTriangle className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <h4 className="font-sans text-base font-semibold text-ink-primary">
                      20% Shortfall Compensation Credit
                    </h4>
                  </div>
                  <p className="text-sm text-ink-secondary">
                    Modeled on <span className="font-semibold text-ink-primary">Directive No. NERC/2026/002</span>{' '}
                    for Band A delivery under 18h/day:
                  </p>
                  <p className="bw-num rounded-[8px] border border-verdict-red-border bg-verdict-red-bg px-3 py-2 text-base font-semibold text-verdict-red-solid">
                    Est. {formatNaira(detail.remedy.estimatedCreditNaira)} (
                    {detail.remedy.estimatedCreditKwh.toFixed(1)} kWh)
                  </p>
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {detail.remedy.antiDebtOffsetNotice}
                  </p>
                </div>
              </div>
            </section>
          ) : null}

          <AdministrativeDisclaimer />
        </div>

        <aside className="space-y-5 lg:col-span-5 lg:sticky lg:top-20">
          <section
            aria-labelledby="log-power-heading"
            className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card sm:p-6 space-y-5"
          >
            <div>
              <p className="text-xs font-bold tracking-[0.06em] text-civic-700 uppercase">
                LIVE DAILY POWER LOGGER · NO LOGIN
              </p>
              <h3
                id="log-power-heading"
                className="mt-1 font-display text-lg font-bold text-ink-primary"
              >
                How many hours of light did you get in the last 24 hours?
              </h3>
            </div>

            <div className="flex flex-col items-center rounded-[12px] border border-border-hairline bg-canvas p-4 text-center">
              <p className="bw-num text-3xl font-semibold text-ink-primary">
                {hoursInput.toFixed(1)} hours
              </p>
              <span
                className={cn(
                  'mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase',
                  hoursInput < promisedHours
                    ? 'bg-verdict-red-bg text-verdict-red-ink'
                    : 'bg-verdict-green-bg text-verdict-green-ink',
                )}
              >
                {hoursInput < promisedHours
                  ? `Below ${promisedHours}h Band ${detail.feeder.band} threshold`
                  : `Meets ${promisedHours}h Band ${detail.feeder.band} minimum`}
              </span>
            </div>

            <div className="space-y-2">
              <label htmlFor="daily-hours-slider" className="sr-only">
                Hours of electricity supplied in the last 24 hours
              </label>
              <div className="relative py-3">
                <div className="pointer-events-none absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 overflow-hidden rounded-full bg-border-hairline">
                  <div
                    style={{ width: `${sliderPercent}%` }}
                    className="h-full rounded-full bg-civic-600"
                  />
                </div>
                <input
                  id="daily-hours-slider"
                  type="range"
                  min={0}
                  max={24}
                  step={0.5}
                  value={hoursInput}
                  onChange={(event) => setHoursInput(Number(event.target.value))}
                  aria-valuemin={0}
                  aria-valuemax={24}
                  aria-valuenow={hoursInput}
                  aria-valuetext={`${hoursInput.toFixed(1)} hours of power in the last 24 hours`}
                  className="bw-slider relative z-10 w-full"
                />
              </div>

              <div className="bw-num flex items-center justify-between text-xs text-ink-muted">
                <span>0h</span>
                <span>6h</span>
                <span>12h</span>
                <span>18h</span>
                <span className="font-bold text-ink-primary">20h</span>
                <span>24h</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-ink-secondary">Quick-tap presets:</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {HOUR_PRESETS.map((preset) => {
                  const selected = hoursInput === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setHoursInput(preset)}
                      aria-pressed={selected}
                      className={cn(
                        'bw-num min-h-[44px] min-w-[44px] rounded-[8px] border text-sm font-semibold transition-colors',
                        selected
                          ? 'border-civic-600 bg-civic-600 text-white'
                          : 'border-border-control bg-surface text-ink-primary hover:bg-surface-subtle',
                      )}
                    >
                      {preset}h
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleLogHours()}
              disabled={isSubmittingReport}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-civic-600 px-5 text-base font-semibold text-white transition-colors hover:bg-civic-700 disabled:opacity-65"
            >
              {isSubmittingReport ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin motion-reduce:animate-none"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Logging Power Hours…</span>
                </>
              ) : (
                <span>Log Today&apos;s Power Hours</span>
              )}
            </button>

            {statusToast ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-2.5 rounded-[10px] border border-verdict-green-border bg-verdict-green-bg p-3 text-sm text-verdict-green-ink"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{statusToast}</span>
              </div>
            ) : null}

            {submitError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[10px] border border-verdict-red-border bg-verdict-red-bg p-3 text-sm text-verdict-red-ink"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            ) : null}

            <div className="border-t border-border-hairline pt-4">
              <button
                type="button"
                onClick={() => onIncludeSupplyInComplaint(detail)}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[10px] border border-civic-600 bg-civic-100 px-4 text-sm font-semibold text-civic-700 transition-colors hover:bg-civic-200"
              >
                <FileText className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Include Supply Proof in Complaint Letter</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </section>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-hairline bg-surface/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-elevated backdrop-blur-xs md:hidden">
        <button
          type="button"
          onClick={() => onIncludeSupplyInComplaint(detail)}
          className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-civic-600 px-5 text-base font-semibold text-white transition-colors hover:bg-civic-700"
        >
          <FileText className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Include Supply Proof in Complaint</span>
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
