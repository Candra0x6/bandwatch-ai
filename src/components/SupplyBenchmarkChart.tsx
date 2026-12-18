'use client';

import type { FeederSupplyDetail } from '@/contracts';
import { cn } from '@/lib/client/cn';

export interface SupplyBenchmarkChartProps {
  readonly detail: FeederSupplyDetail;
}

interface ChartBarItem {
  readonly key: string;
  readonly label: string;
  readonly hours: number;
  readonly isBaseline: boolean;
  readonly reporters: number | null;
}

export function SupplyBenchmarkChart({ detail }: SupplyBenchmarkChartProps) {
  const promisedHours = detail.feeder.promisedHours;
  const hasLiveDaily = detail.liveCommunity.dailySeries.length > 0;

  const bars: readonly ChartBarItem[] = hasLiveDaily
    ? detail.liveCommunity.dailySeries.slice(-7).map((point) => ({
        key: point.reportDateWat,
        label: point.reportDateWat.slice(5),
        hours: point.avgHours,
        isBaseline: false,
        reporters: point.distinctReporters,
      }))
    : detail.baselineSeries.days.map((point) => ({
        key: `base-${point.dayOffset}`,
        label: point.label,
        hours: point.hours,
        isBaseline: true,
        reporters: null,
      }));

  const thresholdPercent = (promisedHours / 24) * 100;
  const compensationLinePercent = (18 / 24) * 100;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink-primary">
          {hasLiveDaily
            ? '7-Day Live Community Supply History (Hours/Day)'
            : '7-Day Sample Baseline Supply Reference (Hours/Day)'}
        </span>
        <div className="flex flex-wrap items-center gap-3 text-ink-secondary">
          {hasLiveDaily ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-verdict-green-solid" aria-hidden="true" />
                <span>&gt;= {promisedHours}h</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-verdict-amber-solid" aria-hidden="true" />
                <span>18–19.9h</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-verdict-red-solid" aria-hidden="true" />
                <span>&lt; 18h</span>
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="bw-baseline-hatch h-2.5 w-4 rounded-xs border border-baseline-border"
                aria-hidden="true"
              />
              <span>Sample Baseline Data</span>
            </span>
          )}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="relative rounded-[12px] border border-border-hairline bg-canvas px-3 pt-8 pb-3 sm:px-4"
      >
        <div className="relative h-52 w-full">
          <div
            style={{ bottom: `${thresholdPercent}%` }}
            className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-ink-primary"
          >
            <span className="bw-num absolute -top-6 right-0 rounded-full bg-ink-primary px-2.5 py-0.5 text-[11px] font-bold text-white">
              {promisedHours}h Band {detail.feeder.band} Minimum
            </span>
          </div>

          {detail.feeder.band === 'A' ? (
            <div
              style={{ bottom: `${compensationLinePercent}%` }}
              className="pointer-events-none absolute inset-x-0 border-t border-dotted border-verdict-amber-border/80"
            >
              <span className="bw-num absolute -top-4 left-0 text-[10px] font-semibold text-verdict-amber-ink">
                18h 20% credit threshold
              </span>
            </div>
          ) : null}

          <div className="flex h-full items-end justify-between gap-2 pt-2">
            {bars.map((bar) => {
              const heightPercent = Math.max(4, Math.min(100, (bar.hours / 24) * 100));
              const barColorClass = bar.isBaseline
                ? 'bw-baseline-hatch border border-baseline-border'
                : bar.hours >= promisedHours
                  ? 'bg-verdict-green-solid'
                  : detail.feeder.band === 'A' && bar.hours >= 18
                    ? 'bg-verdict-amber-solid'
                    : 'bg-verdict-red-solid';

              return (
                <div
                  key={bar.key}
                  className="flex h-full min-w-[28px] flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span className="bw-num text-[11px] font-semibold text-ink-primary">
                    {bar.hours.toFixed(1)}h
                  </span>
                  <div className="flex w-full max-w-[44px] flex-1 items-end">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={cn('w-full rounded-t-[6px]', barColorClass)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 border-t border-border-hairline pt-2">
          {bars.map((bar) => (
            <span
              key={`lbl-${bar.key}`}
              className="bw-num flex-1 truncate text-center text-[11px] text-ink-muted"
            >
              {bar.label}
            </span>
          ))}
        </div>
      </div>

      <div className="sr-only">
        <table>
          <caption>
            Daily power supply hours for {detail.feeder.name} ({detail.feeder.disco}, Band{' '}
            {detail.feeder.band}) compared against the {promisedHours}-hour daily threshold.
          </caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Data Type</th>
              <th scope="col">Hours Supplied</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {bars.map((bar) => (
              <tr key={`sr-${bar.key}`}>
                <td>{bar.label}</td>
                <td>{bar.isBaseline ? 'Sample Baseline Data' : 'Live Community Report'}</td>
                <td>{bar.hours.toFixed(1)} hours</td>
                <td>
                  {bar.hours >= promisedHours
                    ? `Meets ${promisedHours}h minimum`
                    : `${(promisedHours - bar.hours).toFixed(1)}h below minimum`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
