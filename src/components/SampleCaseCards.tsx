'use client';

import {
  ArrowUpRight,
  Landmark,
  OctagonAlert,
  Scale,
  TriangleAlert,
} from 'lucide-react';
import type { SampleCaseId } from '@/contracts';
import { formatNaira, type SampleCaseDefinition } from '@/lib/domain';
import { cn } from '@/lib/client/cn';
import {
  ArcheBadge,
  ArcheEyebrow,
  ArcheSquare,
  HourBlockMeter,
  SplitComparisonBar,
} from './ArchePrimitives';

export interface SampleCaseCardsProps {
  readonly samples: readonly SampleCaseDefinition[];
  readonly onSelectSample: (sampleId: SampleCaseId) => void;
}

export function SampleCaseCards({ samples, onSelectSample }: SampleCaseCardsProps) {
  return (
    <section id="sample-cases" aria-labelledby="sample-cases-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1.5">
          <ArcheEyebrow text="1-TAP LIVE DEMO" />
          <h2
            id="sample-cases-heading"
            className="font-serif text-[1.75rem] leading-[1.05] font-normal tracking-[-0.02em] text-arche-ink sm:text-[2.25rem]"
          >
            Inspect a Live Audit
          </h2>
        </div>
        <ArcheBadge tone="neutral">3 PERSONAS · 5-LANG AUDIO</ArcheBadge>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {samples.map((sample) => {
          const isRed = sample.verdict.verdictSeverity === 'red';
          const isStateRegulator = sample.verdict.jurisdictionStage2.level === 'state_regulator';
          const stage2Badge = isStateRegulator
            ? sample.verdict.jurisdictionStage2.acronym ?? 'State Regulator'
            : sample.verdict.jurisdictionStage2.authorityName;

          const fairAmount = sample.verdict.moneySummary.regulatedOrFairValueNaira;
          const varianceAmount = sample.verdict.moneySummary.varianceNaira;

          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample.id)}
              className={cn(
                'arche-hover group relative flex min-h-[210px] w-full flex-col justify-between border-l-4 bg-arche-surface p-5 text-left transition-colors hover:bg-app-wash/45',
                isRed ? 'border-l-app-alert' : 'border-l-app-expired',
              )}
            >
              <ArcheSquare
                tone={isRed ? 'alert' : 'expired'}
                className="pointer-events-none"
              />

              <div className="relative space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <ArcheBadge tone={isRed ? 'alert' : 'expired'}>
                    {isRed ? (
                      <OctagonAlert className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <TriangleAlert className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    <span>{sample.shortTitle}</span>
                  </ArcheBadge>

                  <ArcheBadge tone="neutral">
                    {sample.input.disco} · Band {sample.input.serviceBand}
                  </ArcheBadge>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-[1.75rem] leading-[1.05] font-normal tracking-[-0.02em] text-arche-ink">
                    {sample.personaName}
                  </h3>
                  <span className="arche-mono shrink-0 text-[11px] text-app-faint uppercase">
                    {sample.input.state}
                  </span>
                </div>

                {sample.id === 'tunde' && sample.verdict.bandARemedy ? (
                  <div className="space-y-2 border border-dashed border-arche-line bg-arche-bg p-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="bw-num text-2xl font-semibold text-app-alert">
                        {sample.verdict.bandARemedy.avgLoggedHours.toFixed(1)}h
                        <span className="text-xs font-normal text-app-faint"> / 20h</span>
                      </span>
                      <span className="bw-num text-xs font-semibold text-arche-accent">
                        +{formatNaira(sample.verdict.bandARemedy.estimatedCreditNaira)}
                      </span>
                    </div>
                    <HourBlockMeter
                      hours={sample.verdict.bandARemedy.avgLoggedHours}
                      threshold={20}
                      tone="alert"
                    />
                  </div>
                ) : (
                  <div className="space-y-2 border border-dashed border-arche-line bg-arche-bg p-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={cn(
                          'bw-num text-2xl font-semibold',
                          isRed ? 'text-app-alert' : 'text-app-expired-ink',
                        )}
                      >
                        {formatNaira(varianceAmount)}
                      </span>
                      <span className="bw-num text-xs text-app-faint">
                        {formatNaira(fairAmount)} / {formatNaira(sample.verdict.moneySummary.billedOrPaidNaira)}
                      </span>
                    </div>
                    <SplitComparisonBar
                      segments={[
                        { value: fairAmount, tone: 'accent' },
                        { value: varianceAmount, tone: isRed ? 'alert' : 'hatch' },
                      ]}
                    />
                  </div>
                )}
              </div>

              <div className="relative mt-4 flex items-center justify-between gap-2 border-t border-dashed border-arche-line pt-3">
                <ArcheBadge tone={isStateRegulator ? 'accent' : 'neutral'}>
                  {isStateRegulator ? (
                    <Landmark className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Scale className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <span>{stage2Badge}</span>
                </ArcheBadge>

                <span className="arche-mono inline-flex items-center gap-1 text-xs font-semibold tracking-[0.04em] text-arche-accent uppercase">
                  <span>Open</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
