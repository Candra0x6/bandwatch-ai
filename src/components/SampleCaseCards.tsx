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
    <section
      id="sample-cases"
      aria-labelledby="sample-cases-heading"
      className="space-y-4"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.06em] text-civic-700 uppercase">
            INSTANT SAMPLE MODE · ZERO UPLOAD REQUIRED
          </p>
          <h2
            id="sample-cases-heading"
            className="mt-1 font-display text-[1.375rem] leading-[1.2] font-bold tracking-[-0.02em] text-ink-primary sm:text-[1.75rem]"
          >
            Inspect a real Nigerian billing audit in 1 tap
          </h2>
        </div>
        <p className="text-sm text-ink-secondary">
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
                'group flex min-h-[220px] w-full flex-col justify-between rounded-[14px] border border-border-hairline border-l-4 bg-surface p-5 text-left shadow-card transition-colors hover:bg-surface-subtle/50',
                isRed ? 'border-l-verdict-red-border' : 'border-l-verdict-amber-border',
              )}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-[0.05em] uppercase',
                      isRed
                        ? 'bg-verdict-red-bg text-verdict-red-ink'
                        : 'bg-verdict-amber-bg text-verdict-amber-ink',
                    )}
                  >
                    {isRed ? (
                      <OctagonAlert className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <TriangleAlert className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    <span>{sample.shortTitle}</span>
                  </span>

                  <span className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink-secondary">
                    {sample.input.disco} · {sample.input.state}
                  </span>
                </div>

                <div>
                  <h3 className="font-sans text-base font-semibold tracking-[-0.01em] text-ink-primary">
                    {sample.personaName}
                  </h3>
                  <p className="text-sm text-ink-secondary">{sample.personaRole}</p>
                </div>

                <div className="rounded-[10px] border border-border-hairline bg-canvas p-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      {sample.input.documentType === 'ESTIMATED_BILL' ? (
                        <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <Receipt className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      )}
                      <span>{getDocumentChipLabel(sample)}</span>
                    </span>
                    <span className="bw-num font-semibold text-ink-secondary">
                      Band {sample.input.serviceBand}
                    </span>
                  </div>

                  {sample.id === 'tunde' && sample.verdict.bandARemedy ? (
                    <div className="mt-2 space-y-1">
                      <p className="bw-num text-lg font-semibold text-verdict-red-solid">
                        {sample.verdict.bandARemedy.avgLoggedHours.toFixed(1)}h / 20h daily
                      </p>
                      <p className="text-xs text-ink-secondary">
                        Billed{' '}
                        <span className="bw-num font-medium text-ink-primary">
                          {formatNaira(sample.verdict.appliedTariffExVat)}/kWh
                        </span>{' '}
                        · Est. credit{' '}
                        <span className="bw-num font-semibold text-civic-700">
                          {formatNaira(sample.verdict.bandARemedy.estimatedCreditNaira)}
                        </span>
                      </p>
                    </div>
                  ) : (
                    <div className="mt-2 space-y-1">
                      <p
                        className={cn(
                          'bw-num text-lg font-semibold',
                          isRed ? 'text-verdict-red-solid' : 'text-verdict-amber-solid',
                        )}
                      >
                        {formatNaira(sample.verdict.moneySummary.varianceNaira)}{' '}
                        <span className="font-sans text-xs font-semibold">
                          {sample.id === 'amina' ? 'over NERC cap' : 'deducted'}
                        </span>
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {sample.verdict.moneySummary.billedOrPaidLabel}:{' '}
                        <span className="bw-num font-medium text-ink-primary">
                          {formatNaira(sample.verdict.moneySummary.billedOrPaidNaira)}
                        </span>{' '}
                        vs{' '}
                        <span className="bw-num font-medium text-civic-700">
                          {formatNaira(sample.verdict.moneySummary.regulatedOrFairValueNaira)}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-hairline pt-3">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-[0.04em]',
                    isStateRegulator
                      ? 'bg-state-bg text-state-ink'
                      : 'bg-civic-100 text-civic-700',
                  )}
                >
                  {isStateRegulator ? (
                    <Landmark className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Scale className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <span>{stage2Badge}</span>
                </span>

                <span className="inline-flex items-center gap-1 text-sm font-semibold text-civic-600 group-hover:text-civic-700">
                  <span>Inspect full audit &amp; audio</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
