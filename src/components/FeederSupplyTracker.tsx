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
import { ArcheBadge, ArcheEyebrow, ArcheSquare, HourBlockMeter } from './ArchePrimitives';
import { SupplyBenchmarkChart } from './SupplyBenchmarkChart';

const DISCO_FILTER_OPTIONS: readonly { value: DiscoCode | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'AEDC', label: 'AEDC' },
  { value: 'IE', label: 'Ikeja' },
  { value: 'EKEDC', label: 'Eko' },
] as const;

const HOUR_PRESETS = [0, 6, 12, 16, 20, 24] as const;
const CORROBORATION_SLOTS = [1, 2, 3] as const;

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
            : 'Could not save report. Retry shortly.';
        setSubmitError(apiMessage);
        return;
      }

      const parsed = SupplyReportResponseSchema.safeParse(rawJson);
      if (!parsed.success) {
        setSubmitError('Unexpected server response.');
        return;
      }

      const updated = parsed.data.data;
      setDetail(updated);
      setStatusToast(
        updated.liveCommunity.isCorroborated
          ? `Logged ${hoursInput.toFixed(1)}h · Community-Corroborated (${updated.liveCommunity.shortfallReporters}/3)`
          : `Logged ${hoursInput.toFixed(1)}h · ${updated.liveCommunity.shortfallReporters}/3 reporters`,
      );
    } catch {
      setSubmitError('Network error while logging hours.');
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
  const reporterCount = detail.liveCommunity.shortfallReporters;

  const bandARateExVat = getDefaultTariffExVat(detail.feeder.disco, 'A', 'NON_MD');
  const targetBand = detail.remedy?.recommendedTargetBand ?? 'C';
  const targetRateExVat = getDefaultTariffExVat(detail.feeder.disco, targetBand, 'NON_MD');

  return (
    <div className="space-y-5 pb-28 md:pb-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1">
          <ArcheEyebrow text="03 · 20H BAND A TRACKER" />
          <h2 className="font-serif text-[1.75rem] leading-[1.06] font-normal tracking-[-0.02em] text-arche-ink sm:text-[2.375rem]">
            Feeder Supply Reality
          </h2>
        </div>
        <ArcheBadge tone="accent">30 VERIFIED FEEDERS</ArcheBadge>
      </div>

      <section
        aria-label="Feeder selector"
        className="relative flex flex-col gap-3 bg-arche-surface p-4 sm:flex-row sm:items-center sm:p-5"
      >
        <ArcheSquare className="pointer-events-none" />

        <div
          className="relative flex shrink-0 flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by DisCo"
        >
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
                  'arche-mono min-h-[44px] border px-3 text-xs font-semibold tracking-[0.04em] uppercase transition-colors',
                  active
                    ? 'border-arche-ink bg-arche-ink text-white'
                    : 'border-dashed border-arche-line bg-arche-bg text-arche-ink hover:bg-app-wash',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div ref={comboboxRef} className="relative flex-1">
          <label htmlFor="feeder-combobox" className="sr-only">
            Search verified NERC feeders
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-arche-accent"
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
              placeholder={`Search feeder (${detail.feeder.name})…`}
              value={searchQuery}
              onFocus={() => setIsComboboxOpen(true)}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setHighlightedIndex(0);
                setIsComboboxOpen(true);
              }}
              onKeyDown={handleComboboxKeyDown}
              className="wl-field min-h-[48px] w-full pl-9 pr-4 text-base"
            />
          </div>

          {isComboboxOpen ? (
            <ul
              id={listboxId}
              role="listbox"
              aria-label="Verified NERC feeders"
              className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto border border-arche-accent bg-arche-surface p-1.5"
            >
              {filteredFeeders.length === 0 ? (
                <li className="arche-mono px-3 py-3 text-xs text-app-muted">
                  No matches for &ldquo;{searchQuery}&rdquo;.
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
                          'arche-mono flex min-h-[48px] w-full items-center justify-between gap-2 border-b border-dashed border-app-hair px-3 py-2 text-left text-xs transition-colors last:border-b-0',
                          isHighlighted && 'bg-app-wash',
                          isSelected && 'font-semibold text-arche-accent',
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-arche-ink">{feeder.name}</p>
                          <p className="truncate text-[11px] text-app-faint">
                            {feeder.disco} · {feeder.businessUnit} · {feeder.state}
                          </p>
                        </div>
                        <ArcheBadge tone="neutral" className="bw-num">
                          Band {feeder.band}
                        </ArcheBadge>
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
            className="relative space-y-4 bg-arche-surface p-4 sm:p-6"
          >
            <ArcheSquare className="pointer-events-none" />

            <div className="relative flex flex-col gap-3 border-b border-dashed border-arche-line pb-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3
                    id="supply-scorecard-heading"
                    className="font-serif text-[1.5rem] leading-[1.08] font-normal text-arche-ink sm:text-[1.875rem]"
                  >
                    {detail.feeder.name}
                  </h3>
                  <p className="arche-mono mt-0.5 text-xs text-app-faint uppercase">
                    {detail.feeder.disco} · {detail.feeder.businessUnit} · {detail.feeder.state} · Band{' '}
                    {detail.feeder.band}
                  </p>
                </div>
                {isLoadingDetail ? (
                  <Loader2
                    className="h-4 w-4 animate-spin text-arche-accent motion-reduce:animate-none"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                ) : null}
              </div>

              <div
                className={cn(
                  'flex flex-wrap items-center justify-between gap-3 border px-3.5 py-2.5',
                  detail.liveCommunity.isCorroborated && provenance === 'community_corroborated'
                    ? 'border-app-ok bg-app-ok text-white'
                    : provenance === 'live_uncorroborated'
                      ? 'border-app-expired-border border-l-4 border-l-app-expired bg-app-expired-bg text-app-expired-ink'
                      : 'border-dashed border-app-baseline-border bg-app-baseline-bg text-app-baseline-ink',
                )}
              >
                <div className="arche-mono flex items-center gap-2 text-xs font-semibold tracking-[0.04em] uppercase">
                  {detail.liveCommunity.isCorroborated && provenance === 'community_corroborated' ? (
                    <>
                      <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>
                        Community-Corroborated ({detail.liveCommunity.shortfallReporters} independent
                        reports)
                      </span>
                    </>
                  ) : provenance === 'live_uncorroborated' ? (
                    <>
                      <Clock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>
                        Live Reports ({detail.liveCommunity.distinctReporters} of 3 logged)
                      </span>
                    </>
                  ) : (
                    <>
                      <Database className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>Sample Baseline Data</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1" aria-hidden="true">
                  {CORROBORATION_SLOTS.map((slot) => {
                    const active = reporterCount >= slot;
                    const isCorroborated =
                      detail.liveCommunity.isCorroborated && provenance === 'community_corroborated';
                    return (
                      <span
                        key={slot}
                        className={cn(
                          'bw-num inline-flex h-6 w-6 items-center justify-center border text-[10px] font-semibold',
                          isCorroborated
                            ? 'border-white bg-white text-app-ok'
                            : active
                              ? 'border-app-expired bg-app-expired text-white'
                              : 'border-current/35 bg-transparent opacity-55',
                        )}
                      >
                        {slot}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="relative space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="border border-dashed border-arche-line bg-arche-bg p-3">
                  <p className="arche-mono text-[10px] text-app-faint uppercase">Promised</p>
                  <p className="bw-num mt-1 text-xl font-semibold text-arche-ink sm:text-2xl">
                    {promisedHours.toFixed(1)}h
                  </p>
                </div>

                <div className="border border-dashed border-arche-line bg-arche-bg p-3">
                  <p className="arche-mono text-[10px] text-app-faint uppercase">
                    {detail.liveCommunity.avgHours !== null ? 'Live Avg' : 'Baseline'}
                  </p>
                  <p
                    className={cn(
                      'bw-num mt-1 text-xl font-semibold sm:text-2xl',
                      activeAvgHours < promisedHours ? 'text-app-alert' : 'text-app-ok',
                    )}
                  >
                    {activeAvgHours.toFixed(1)}h
                  </p>
                </div>

                <div className="border border-dashed border-arche-line bg-arche-bg p-3">
                  <p className="arche-mono text-[10px] text-app-faint uppercase">Shortfall</p>
                  <p
                    className={cn(
                      'bw-num mt-1 text-xl font-semibold sm:text-2xl',
                      dailyShortfall > 0 ? 'text-app-alert' : 'text-app-ok',
                    )}
                  >
                    {dailyShortfall > 0 ? `-${dailyShortfall.toFixed(1)}h` : '0.0h'}
                  </p>
                </div>
              </div>

              <HourBlockMeter
                hours={activeAvgHours}
                threshold={promisedHours}
                tone={activeAvgHours < promisedHours ? 'alert' : 'ok'}
              />
            </div>

            <div className="relative">
              <SupplyBenchmarkChart detail={detail} />
            </div>
          </section>

          {detail.remedy && detail.remedy.dailyShortfallHours > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="relative space-y-2 bg-arche-surface p-4">
                <ArcheSquare className="pointer-events-none" />
                <div className="relative flex items-center gap-2 text-arche-accent">
                  <TrendingDown className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="arche-mono text-xs font-semibold uppercase">
                    Band A → Band {targetBand}
                  </span>
                </div>
                <p className="bw-num relative border border-dashed border-arche-accent bg-app-wash px-3 py-2 text-sm font-semibold text-arche-accent">
                  {formatNaira(bandARateExVat)} → {formatNaira(targetRateExVat)}/kWh
                </p>
              </div>

              <div className="relative space-y-2 bg-arche-surface p-4">
                <ArcheSquare tone="alert" className="pointer-events-none" />
                <div className="relative flex items-center gap-2 text-app-alert-ink">
                  <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="arche-mono text-xs font-semibold uppercase">
                    20% Credit · NERC/2026/002
                  </span>
                </div>
                <p className="bw-num relative border border-app-alert-border bg-app-alert-bg px-3 py-2 text-sm font-semibold text-app-alert">
                  {formatNaira(detail.remedy.estimatedCreditNaira)} (
                  {detail.remedy.estimatedCreditKwh.toFixed(1)} kWh)
                </p>
              </div>
            </div>
          ) : null}

          <AdministrativeDisclaimer />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:col-span-5">
          <section
            aria-labelledby="log-power-heading"
            className="relative space-y-4 bg-arche-surface p-4 sm:p-6"
          >
            <ArcheSquare className="pointer-events-none" />

            <div className="relative flex items-center justify-between gap-2">
              <div className="space-y-1">
                <ArcheEyebrow text="LOG 24H POWER" />
                <h3
                  id="log-power-heading"
                  className="font-serif text-[1.5rem] leading-[1.08] font-normal text-arche-ink"
                >
                  Hours Today
                </h3>
              </div>
              <ArcheBadge tone={hoursInput < promisedHours ? 'alert' : 'ok'}>
                {hoursInput < promisedHours ? `< ${promisedHours}h` : `>= ${promisedHours}h`}
              </ArcheBadge>
            </div>

            <div className="relative space-y-2.5 border border-dashed border-arche-line bg-arche-bg p-4 text-center">
              <p className="bw-num text-4xl font-semibold text-arche-ink">
                {hoursInput.toFixed(1)}h
                <span className="text-base font-normal text-app-faint"> / 24h</span>
              </p>
              <HourBlockMeter
                hours={hoursInput}
                threshold={promisedHours}
                tone={hoursInput < promisedHours ? 'alert' : 'ok'}
              />
            </div>

            <div className="relative space-y-1.5">
              <label htmlFor="daily-hours-slider" className="sr-only">
                Hours of electricity supplied in the last 24 hours
              </label>
              <div className="relative py-3">
                <div className="pointer-events-none absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 overflow-hidden border border-dashed border-arche-line bg-arche-bg">
                  <div style={{ width: `${sliderPercent}%` }} className="h-full bg-arche-accent" />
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

              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {HOUR_PRESETS.map((preset) => {
                  const selected = hoursInput === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setHoursInput(preset)}
                      aria-pressed={selected}
                      className={cn(
                        'bw-num min-h-[44px] min-w-[44px] border text-xs font-semibold transition-colors',
                        selected
                          ? 'border-arche-accent bg-arche-accent text-white'
                          : 'border-dashed border-arche-line bg-arche-bg text-arche-ink hover:bg-app-wash',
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
              className="arche-btn-primary arche-mono relative inline-flex min-h-[52px] w-full items-center justify-center gap-2 bg-arche-ink px-5 text-sm font-semibold tracking-[0.04em] text-white uppercase disabled:opacity-55"
            >
              {isSubmittingReport ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin motion-reduce:animate-none"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Logging…</span>
                </>
              ) : (
                <span>Log Today&apos;s Power Hours</span>
              )}
            </button>

            {statusToast ? (
              <div
                role="status"
                aria-live="polite"
                className="arche-mono relative flex items-center gap-2 border border-app-ok-border border-l-4 border-l-app-ok bg-app-ok-bg p-3 text-xs text-app-ok-ink"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{statusToast}</span>
              </div>
            ) : null}

            {submitError ? (
              <div
                role="alert"
                className="arche-mono relative flex items-center gap-2 border border-app-alert-border border-l-4 border-l-app-alert bg-app-alert-bg p-3 text-xs text-app-alert-ink"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            ) : null}

            <div className="relative border-t border-dashed border-arche-line pt-3.5">
              <button
                type="button"
                onClick={() => onIncludeSupplyInComplaint(detail)}
                className="arche-hover arche-mono relative inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-arche-bg px-4 text-xs font-semibold tracking-[0.04em] text-arche-accent uppercase transition-colors hover:bg-app-wash"
              >
                <ArcheSquare className="pointer-events-none" />
                <FileText className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Include Supply Proof in Complaint Letter</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </section>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-dashed border-arche-line bg-arche-bg/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-[6px] md:hidden">
        <button
          type="button"
          onClick={() => onIncludeSupplyInComplaint(detail)}
          className="arche-btn-primary arche-mono inline-flex min-h-[52px] w-full items-center justify-center gap-2 bg-arche-ink px-5 text-sm font-semibold tracking-[0.04em] text-white uppercase"
        >
          <FileText className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Include Supply Proof in Complaint</span>
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
