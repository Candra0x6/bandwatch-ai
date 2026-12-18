'use client';

import {
  ArrowRight,
  FileText,
  Landmark,
  OctagonAlert,
  Receipt,
  Scale,
  TriangleAlert,
} from 'lucide-react';
import type { SampleCaseId } from '@/contracts';
import { formatNaira, type SampleCaseDefinition } from '@/lib/domain';
import { cn } from '@/lib/client/cn';
import { ArcheBadge, ArcheEyebrow, ArcheSquare } from './ArchePrimitives';

export interface SampleCaseCardsProps {
  readonly samples: readonly SampleCaseDefinition[];
  readonly onSelectSample: (sampleId: SampleCaseId) => void;
}

function getDocumentChipLabel(sample: SampleCaseDefinition): string {
  switch (sample.input.documentType) {
    case 'ESTIMATED_BILL':
      return 'Estimated Paper Bill';
    case 'PREPAID_RECEIPT':
      return 'Prepaid Token Receipt';
    case 'PREPAID_SMS':
      return 'Prepaid SMS Slip';
    case 'POSTPAID_METERED':
      return 'Postpaid Metered Bill';
  }
}

export function SampleCaseCards({ samples, onSelectSample }: SampleCaseCardsProps) {
  return (
    <section id="sample-cases" aria-labelledby="sample-cases-heading" className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <ArcheEyebrow text="INSTANT SAMPLE MODE · ZERO UPLOAD REQUIRED" />
          <h2
            id="sample-cases-heading"
            className="font-serif text-[1.875rem] leading-[1.06] font-normal tracking-[-0.02em] text-arche-ink sm:text-[2.5rem]"
          >
            Inspect a real Nigerian billing audit in 1 tap
          </h2>
        </div>
        <p className="arche-mono text-xs text-app-muted sm:text-sm">
          Live deterministic math + pre-cached 5-language audio
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {samples.map((sample) => {
          const isRed = sample.verdict.verdictSeverity === 'red';
          const isStateRegulator = sample.verdict.jurisdictionStage2.level === 'state_regulator';
          const stage2Badge = isStateRegulator
            ? sample.verdict.jurisdictionStage2.acronym ?? 'State Regulator'
            : sample.verdict.jurisdictionStage2.authorityName;

          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample.id)}
              className={cn(
                'arche-hover group relative flex min-h-[240px] w-full flex-col justify-between border-l-4 bg-arche-surface p-5 text-left transition-colors hover:bg-app-wash/40',
                isRed ? 'border-l-app-alert' : 'border-l-app-expired',
              )}
            >
              <ArcheSquare
                tone={isRed ? 'alert' : 'expired'}
                className="pointer-events-none"
              />

              <div className="relative space-y-3.5">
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
                    {sample.input.disco} · {sample.input.state}
                  </ArcheBadge>
                </div>

                <div>
                  <h3 className="font-serif text-[1.75rem] leading-[1.08] font-normal tracking-[-0.02em] text-arche-ink">
                    {sample.personaName}
                  </h3>
                  <p className="arche-mono mt-1 text-xs text-app-muted">{sample.personaRole}</p>
                </div>

                <div className="border border-dashed border-arche-line bg-arche-bg p-3.5">
                  <div className="arche-mono flex items-center justify-between gap-2 text-[11px] text-app-muted uppercase">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      {sample.input.documentType === 'ESTIMATED_BILL' ? (
                        <FileText className="h-3.5 w-3.5 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <Receipt className="h-3.5 w-3.5 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                      )}
                      <span>{getDocumentChipLabel(sample)}</span>
                    </span>
                    <span className="bw-num font-semibold text-arche-ink">
                      Band {sample.input.serviceBand}
                    </span>
                  </div>

                  {sample.id === 'tunde' && sample.verdict.bandARemedy ? (
                    <div className="mt-2.5 space-y-1">
                      <p className="bw-num text-xl font-semibold text-app-alert">
                        {sample.verdict.bandARemedy.avgLoggedHours.toFixed(1)}h / 20h daily
                      </p>
                      <p className="arche-mono text-xs text-app-muted">
                        Billed{' '}
                        <span className="bw-num font-medium text-arche-ink">
                          {formatNaira(sample.verdict.appliedTariffExVat)}/kWh
                        </span>{' '}
                        · Est. credit{' '}
                        <span className="bw-num font-semibold text-arche-accent">
                          {formatNaira(sample.verdict.bandARemedy.estimatedCreditNaira)}
                        </span>
                      </p>
                    </div>
                  ) : (
                    <div className="mt-2.5 space-y-1">
                      <p
                        className={cn(
                          'bw-num text-xl font-semibold',
                          isRed ? 'text-app-alert' : 'text-app-expired-ink',
                        )}
                      >
                        {formatNaira(sample.verdict.moneySummary.varianceNaira)}{' '}
                        <span className="arche-mono text-xs font-medium uppercase">
                          {sample.id === 'amina' ? 'over NERC cap' : 'deducted'}
                        </span>
                      </p>
                      <p className="arche-mono text-xs text-app-muted">
                        {sample.verdict.moneySummary.billedOrPaidLabel}:{' '}
                        <span className="bw-num font-medium text-arche-ink">
                          {formatNaira(sample.verdict.moneySummary.billedOrPaidNaira)}
                        </span>{' '}
                        vs{' '}
                        <span className="bw-num font-medium text-arche-accent">
                          {formatNaira(sample.verdict.moneySummary.regulatedOrFairValueNaira)}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-arche-line pt-3">
                <ArcheBadge tone={isStateRegulator ? 'accent' : 'neutral'}>
                  {isStateRegulator ? (
                    <Landmark className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Scale className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <span>{stage2Badge}</span>
                </ArcheBadge>

                <span className="arche-mono inline-flex items-center gap-1 text-xs font-semibold tracking-[0.03em] text-arche-accent uppercase group-hover:underline">
                  <span>Inspect full audit &amp; audio</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
