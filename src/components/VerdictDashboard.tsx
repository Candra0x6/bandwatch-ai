'use client';

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  CircleCheck,
  Edit3,
  FileText,
  OctagonAlert,
  ShieldAlert,
  TriangleAlert,
  Zap,
} from 'lucide-react';
import type { AuditVerdictResult, SampleCaseId } from '@/contracts';
import { formatNaira } from '@/lib/domain';
import { cn } from '@/lib/client/cn';
import { AdministrativeDisclaimer } from './AdministrativeDisclaimer';
import { VoiceExplainerPlayer } from './VoiceExplainerPlayer';

export interface VerdictDashboardProps {
  readonly verdict: AuditVerdictResult;
  readonly sampleCaseId: SampleCaseId | null;
  readonly samplePersonaLabel: string | null;
  readonly overridesApplied: boolean;
  readonly serviceBand: string;
  readonly onEditFigures: () => void;
  readonly onAuditOwnBill: () => void;
  readonly onCheckBandASupply: () => void;
  readonly onBuildComplaint: () => void;
}

export function VerdictDashboard({
  verdict,
  sampleCaseId,
  samplePersonaLabel,
  overridesApplied,
  serviceBand,
  onEditFigures,
  onAuditOwnBill,
  onCheckBandASupply,
  onBuildComplaint,
}: VerdictDashboardProps) {
  const isRed = verdict.verdictSeverity === 'red';
  const isAmber = verdict.verdictSeverity === 'amber';
  const isGreen = verdict.verdictSeverity === 'green';

  const VerdictIcon = isRed ? OctagonAlert : isAmber ? TriangleAlert : CircleCheck;

  const stampText = isRed
    ? 'POTENTIAL OVERCHARGE / SHORTFALL DETECTED'
    : isAmber
      ? 'HIDDEN DEDUCTION OR REVIEW NEEDED'
      : 'BILL ALIGNS WITH REGULATED TARIFF & CAP';

  return (
    <div className="space-y-5 pb-28 md:pb-6">
      {sampleCaseId && samplePersonaLabel ? (
        <div className="flex flex-col gap-3 rounded-[12px] border border-civic-200 bg-civic-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-civic-700">
            <span className="font-bold">Sample Case: {samplePersonaLabel}</span>
            <span className="ml-1.5 text-ink-secondary">
              — Explore real NERC math, tweak figures, or audit your own bill anytime.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEditFigures}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-civic-600 bg-surface px-3 text-xs font-semibold text-civic-700 hover:bg-canvas"
            >
              <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Edit Figures</span>
            </button>
            <button
              type="button"
              onClick={onAuditOwnBill}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] bg-civic-600 px-3 text-xs font-semibold text-white hover:bg-civic-700"
            >
              <Camera className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Audit My Own Bill</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold tracking-[0.06em] text-civic-700 uppercase">
            STEP 2 · DETERMINISTIC AUDIT VERDICT
          </p>
          <button
            type="button"
            onClick={onEditFigures}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-border-control bg-surface px-3.5 text-xs font-semibold text-ink-primary hover:bg-surface-subtle"
          >
            <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Edit Bill Figures / Tariff Override</span>
          </button>
        </div>
      )}

      <section
        aria-label="Audit verdict banner"
        className={cn(
          'rounded-[14px] border border-l-4 p-4 sm:p-6 shadow-card space-y-3',
          isRed && 'border-verdict-red-border bg-verdict-red-bg text-verdict-red-ink',
          isAmber && 'border-verdict-amber-border bg-verdict-amber-bg text-verdict-amber-ink',
          isGreen && 'border-verdict-green-border bg-verdict-green-bg text-verdict-green-ink',
        )}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-[0.06em] text-white uppercase',
              isRed && 'bg-verdict-red-solid',
              isAmber && 'bg-verdict-amber-solid',
              isGreen && 'bg-verdict-green-solid',
            )}
          >
            <VerdictIcon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{stampText}</span>
          </span>
          <span className="rounded-full border border-current/25 bg-surface/80 px-2.5 py-1 text-xs font-semibold">
            {verdict.verdictBadgeLabel}
          </span>
        </div>

        <h2 className="font-display text-[1.25rem] leading-[1.25] font-bold tracking-[-0.015em] text-ink-primary sm:text-[1.5rem]">
          {verdict.verdictHeadline}
        </h2>
        <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
          {verdict.plainLanguageSummary}
        </p>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-7">
          <section
            aria-labelledby="money-summary-heading"
            className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-hairline">
              <h3
                id="money-summary-heading"
                className="font-display text-base font-bold text-ink-primary"
              >
                The Money Summary
              </h3>
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                  verdict.tariffSource === 'manual_override'
                    ? 'border border-naira-border bg-naira-bg text-naira-ink'
                    : 'border border-civic-200 bg-civic-100 text-civic-700',
                )}
              >
                {verdict.tariffSource === 'manual_override'
                  ? 'Manual Tariff Override'
                  : 'Verified MYTO Baseline'}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-[10px] border border-border-hairline bg-canvas p-3.5">
                <p className="text-xs font-semibold text-ink-secondary">
                  {verdict.moneySummary.billedOrPaidLabel}
                </p>
                <p className="bw-num mt-1.5 text-xl font-semibold text-ink-primary sm:text-2xl">
                  {formatNaira(verdict.moneySummary.billedOrPaidNaira)}
                </p>
              </div>

              <div className="rounded-[10px] border border-civic-200 bg-civic-100/45 p-3.5">
                <p className="text-xs font-semibold text-ink-secondary">
                  {verdict.moneySummary.regulatedOrFairLabel}
                </p>
                <p className="bw-num mt-1.5 text-xl font-semibold text-civic-700 sm:text-2xl">
                  {formatNaira(verdict.moneySummary.regulatedOrFairValueNaira)}
                </p>
              </div>

              <div
                className={cn(
                  'rounded-[10px] border p-3.5',
                  isRed && 'border-verdict-red-border bg-verdict-red-bg',
                  isAmber && 'border-verdict-amber-border bg-verdict-amber-bg',
                  isGreen && 'border-verdict-green-border bg-verdict-green-bg',
                )}
              >
                <p className="text-xs font-semibold text-ink-secondary">
                  {verdict.moneySummary.varianceLabel}
                </p>
                <p
                  className={cn(
                    'bw-num mt-1.5 text-2xl font-semibold sm:text-[1.75rem]',
                    isRed && 'text-verdict-red-solid',
                    isAmber && 'text-verdict-amber-solid',
                    isGreen && 'text-verdict-green-solid',
                  )}
                >
                  {formatNaira(verdict.moneySummary.varianceNaira)}
                </p>
              </div>
            </div>
          </section>

          <VoiceExplainerPlayer
            key={`${sampleCaseId ?? 'live'}|${overridesApplied ? '1' : '0'}|${verdict.verdictHeadline}|${verdict.moneySummary.varianceNaira}`}
            verdict={verdict}
            sampleCaseId={sampleCaseId}
            overridesApplied={overridesApplied}
          />

          <section
            aria-labelledby="forensic-ledger-heading"
            className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-hairline">
              <div>
                <h3
                  id="forensic-ledger-heading"
                  className="font-display text-lg font-bold text-ink-primary"
                >
                  Itemized Naira Calculation Ledger
                </h3>
                <p className="text-xs text-ink-secondary">
                  Deterministic formula audit — every kobo verified outside the AI model
                </p>
              </div>
              <span className="bw-num rounded-[8px] border border-border-hairline bg-canvas px-2.5 py-1 text-xs font-medium text-ink-secondary">
                {formatNaira(verdict.appliedTariffExVat)}/kWh ex-VAT ·{' '}
                {formatNaira(verdict.appliedTariffInclVat)}/kWh incl. VAT
              </span>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border-hairline text-xs font-bold tracking-[0.04em] text-ink-muted uppercase">
                    <th scope="col" className="py-2.5 pr-3">
                      Line Item &amp; Basis
                    </th>
                    <th scope="col" className="py-2.5 pl-3 text-right">
                      Amount (₦)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-border-hairline">
                  {verdict.mathBreakdown.map((row, index) => (
                    <tr
                      key={`${row.label}-${index}`}
                      className={cn(
                        row.isFlagged && isRed && 'bg-verdict-red-bg/70',
                        row.isFlagged && !isRed && 'bg-verdict-amber-bg/80',
                        row.isTotal && 'font-semibold',
                      )}
                    >
                      <td className="py-3 pr-3 align-top">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              row.isTotal ? 'font-bold text-ink-primary' : 'font-medium text-ink-primary',
                            )}
                          >
                            {row.label}
                          </span>
                          {row.isFlagged ? (
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold uppercase',
                                isRed
                                  ? 'bg-verdict-red-solid text-white'
                                  : 'bg-verdict-amber-solid text-white',
                              )}
                            >
                              Flagged
                            </span>
                          ) : null}
                        </div>
                        {row.formula ? (
                          <p className="bw-num mt-0.5 text-xs text-ink-muted">{row.formula}</p>
                        ) : null}
                        {row.unitDetail ? (
                          <p className="mt-0.5 text-xs text-ink-secondary">{row.unitDetail}</p>
                        ) : null}
                      </td>
                      <td
                        className={cn(
                          'bw-num py-3 pl-3 text-right align-top whitespace-nowrap text-[0.9375rem] sm:text-base',
                          row.isFlagged && isRed && 'font-bold text-verdict-red-solid',
                          row.isFlagged && !isRed && 'font-bold text-verdict-amber-solid',
                          !row.isFlagged && 'font-semibold text-ink-primary',
                        )}
                      >
                        {row.amountNaira !== null ? formatNaira(row.amountNaira) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:col-span-5 lg:sticky lg:top-20">
          {verdict.prepaidAnalysis && verdict.prepaidAnalysis.flags.length > 0 ? (
            <section className="rounded-[14px] border border-verdict-amber-border border-l-4 bg-verdict-amber-bg p-4 shadow-card space-y-2.5">
              <div className="flex items-center gap-2 text-verdict-amber-ink">
                <ShieldAlert className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="font-display text-base font-bold">Prepaid Token Forensic Flags</h3>
              </div>
              <ul className="space-y-2 text-sm text-verdict-amber-ink">
                {verdict.prepaidAnalysis.flags.map((flag, idx) => (
                  <li key={`${flag.slice(0, 24)}-${idx}`} className="leading-relaxed">
                    {flag}
                  </li>
                ))}
              </ul>
              <dl className="grid grid-cols-2 gap-2 border-t border-verdict-amber-border/30 pt-2.5 text-xs">
                <div>
                  <dt className="text-ink-secondary">Expected without deduction</dt>
                  <dd className="bw-num font-semibold text-ink-primary">
                    {verdict.prepaidAnalysis.expectedUnitsWithoutDeductionKwh.toFixed(2)} kWh
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-secondary">Units lost to deduction</dt>
                  <dd className="bw-num font-semibold text-verdict-amber-ink">
                    {verdict.prepaidAnalysis.lostUnitsKwh.toFixed(2)} kWh (
                    {verdict.prepaidAnalysis.deductionPercent.toFixed(1)}%)
                  </dd>
                </div>
              </dl>
            </section>
          ) : null}

          {verdict.applianceCheck ? (
            <section className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card space-y-2">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-ink-primary">
                  Appliance Load Cross-Check
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {verdict.applianceCheck.summary}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="bw-num rounded-full border border-border-hairline bg-canvas px-2.5 py-1 font-semibold text-ink-primary">
                  {verdict.applianceCheck.estimatedMonthlyKwhMin}–
                  {verdict.applianceCheck.estimatedMonthlyKwhMax} kWh/mo
                </span>
                <span className="bw-num rounded-full border border-naira-border bg-naira-bg px-2.5 py-1 font-semibold text-naira-ink">
                  Max load cost: {formatNaira(verdict.applianceCheck.estimatedMonthlyCostMaxNaira)}
                </span>
              </div>
            </section>
          ) : null}

          {verdict.bandARemedy ? (
            <section className="rounded-[14px] border border-verdict-red-border/60 bg-surface p-4 shadow-card space-y-3">
              <div className="flex items-center gap-2 text-verdict-red-ink">
                <AlertTriangle className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="font-display text-base font-bold">
                  Band A 20-Hour Remedy Snapshot
                </h3>
              </div>
              <dl className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-[8px] bg-canvas p-2.5 border border-border-hairline">
                  <dt className="text-ink-muted">Logged Avg Supply</dt>
                  <dd className="bw-num mt-0.5 text-base font-semibold text-verdict-red-solid">
                    {verdict.bandARemedy.avgLoggedHours.toFixed(1)}h / 20h
                  </dd>
                </div>
                <div className="rounded-[8px] bg-canvas p-2.5 border border-border-hairline">
                  <dt className="text-ink-muted">Est. 20% Token Credit</dt>
                  <dd className="bw-num mt-0.5 text-base font-semibold text-civic-700">
                    {formatNaira(verdict.bandARemedy.estimatedCreditNaira)}
                  </dd>
                </div>
              </dl>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {verdict.bandARemedy.antiDebtOffsetNotice}
              </p>
            </section>
          ) : null}

          <section className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card space-y-3">
            <h3 className="font-display text-base font-bold text-ink-primary">Next Steps</h3>

            <button
              type="button"
              onClick={onBuildComplaint}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-civic-600 px-5 text-base font-semibold text-white transition-colors hover:bg-civic-700"
            >
              <FileText className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Build Official Complaint Letter</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onCheckBandASupply}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[10px] border border-border-control bg-surface px-4 text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-subtle"
            >
              <Activity className="h-4 w-4 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
              <span>
                {serviceBand === 'A'
                  ? 'Check 20-Hour Band A Supply & Log Hours'
                  : 'Check 20-Hour Band A Feeder Supply Tracker'}
              </span>
            </button>
          </section>

          <section className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card space-y-2.5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
              <h3 className="font-display text-sm font-bold text-ink-primary">
                Regulatory Authorities Cited
              </h3>
            </div>
            <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary">
              {verdict.regulatoryCitations.map((citation) => (
                <li key={citation}>{citation}</li>
              ))}
            </ul>
          </section>

          <AdministrativeDisclaimer />
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-hairline bg-surface/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-elevated backdrop-blur-xs md:hidden">
        <button
          type="button"
          onClick={onBuildComplaint}
          className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-civic-600 px-5 text-base font-semibold text-white transition-colors hover:bg-civic-700"
        >
          <FileText className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Build Official Complaint Letter</span>
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
