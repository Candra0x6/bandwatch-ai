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
import { ArcheBadge, ArcheEyebrow, ArcheSquare } from './ArchePrimitives';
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
  const verdictTone = isRed ? 'alert' : isAmber ? 'expired' : 'ok';

  const stampText = isRed
    ? 'POTENTIAL OVERCHARGE / SHORTFALL DETECTED'
    : isAmber
      ? 'HIDDEN DEDUCTION OR REVIEW NEEDED'
      : 'BILL ALIGNS WITH REGULATED TARIFF & CAP';

  return (
    <div className="space-y-6 pb-28 md:pb-6">
      {sampleCaseId && samplePersonaLabel ? (
        <div className="flex flex-col gap-3 border border-dashed border-arche-accent bg-app-wash px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="arche-mono text-xs text-arche-ink sm:text-sm">
            <span className="font-semibold text-arche-accent uppercase">
              Sample Case: {samplePersonaLabel}
            </span>
            <span className="ml-1.5 text-app-muted">
              — Explore real NERC math, tweak figures, or audit your own bill anytime.
            </span>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onEditFigures}
              className="arche-mono inline-flex min-h-[44px] items-center gap-1.5 border border-dashed border-arche-accent bg-arche-surface px-3.5 text-xs font-semibold tracking-[0.04em] text-arche-accent uppercase transition-colors hover:bg-arche-bg"
            >
              <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Edit Figures</span>
            </button>
            <button
              type="button"
              onClick={onAuditOwnBill}
              className="arche-btn-primary arche-mono inline-flex min-h-[44px] items-center gap-1.5 bg-arche-ink px-3.5 text-xs font-semibold tracking-[0.04em] text-white uppercase"
            >
              <Camera className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Audit My Own Bill</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ArcheEyebrow text="STEP 2 · DETERMINISTIC AUDIT VERDICT" />
          <button
            type="button"
            onClick={onEditFigures}
            className="arche-mono inline-flex min-h-[44px] items-center gap-1.5 border border-dashed border-arche-line bg-arche-surface px-3.5 text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase transition-colors hover:bg-app-wash"
          >
            <Edit3 className="h-3.5 w-3.5 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
            <span>Edit Bill Figures / Tariff Override</span>
          </button>
        </div>
      )}

      <section
        aria-label="Audit verdict banner"
        className={cn(
          'relative space-y-3.5 border-l-4 p-5 sm:p-7',
          isRed && 'border-l-app-alert bg-app-alert-bg text-app-alert-ink',
          isAmber && 'border-l-app-expired bg-app-expired-bg text-app-expired-ink',
          isGreen && 'border-l-app-ok bg-app-ok-bg text-app-ok-ink',
        )}
      >
        <ArcheSquare tone={verdictTone} className="pointer-events-none" />

        <div className="relative flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              'arche-mono inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold tracking-[0.06em] text-white uppercase',
              isRed && 'bg-app-alert',
              isAmber && 'bg-app-expired',
              isGreen && 'bg-app-ok',
            )}
          >
            <VerdictIcon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{stampText}</span>
          </span>
          <ArcheBadge tone={verdictTone} className="bg-arche-surface">
            {verdict.verdictBadgeLabel}
          </ArcheBadge>
        </div>

        <h2 className="relative font-serif text-[1.75rem] leading-[1.08] font-normal tracking-[-0.02em] text-arche-ink sm:text-[2.25rem]">
          {verdict.verdictHeadline}
        </h2>
        <p className="arche-mono relative text-xs leading-relaxed text-arche-ink-70 sm:text-sm">
          {verdict.plainLanguageSummary}
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-7">
          <section
            aria-labelledby="money-summary-heading"
            className="relative bg-arche-surface p-5 sm:p-6"
          >
            <ArcheSquare className="pointer-events-none" />

            <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-arche-line pb-3.5">
              <div className="space-y-1">
                <ArcheEyebrow text="FINANCIAL SUMMARY" />
                <h3
                  id="money-summary-heading"
                  className="font-serif text-[1.625rem] leading-[1.1] font-normal text-arche-ink"
                >
                  The Money Summary
                </h3>
              </div>
              <ArcheBadge tone={verdict.tariffSource === 'manual_override' ? 'expired' : 'accent'}>
                {verdict.tariffSource === 'manual_override'
                  ? 'Manual Tariff Override'
                  : 'Verified MYTO Baseline'}
              </ArcheBadge>
            </div>

            <div className="relative mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="border border-dashed border-arche-line bg-arche-bg p-4">
                <p className="arche-mono text-[11px] font-medium tracking-[0.04em] text-app-muted uppercase">
                  {verdict.moneySummary.billedOrPaidLabel}
                </p>
                <p className="bw-num mt-2 text-xl font-semibold text-arche-ink sm:text-2xl">
                  {formatNaira(verdict.moneySummary.billedOrPaidNaira)}
                </p>
              </div>

              <div className="border border-dashed border-arche-accent bg-app-wash p-4">
                <p className="arche-mono text-[11px] font-medium tracking-[0.04em] text-app-muted uppercase">
                  {verdict.moneySummary.regulatedOrFairLabel}
                </p>
                <p className="bw-num mt-2 text-xl font-semibold text-arche-accent sm:text-2xl">
                  {formatNaira(verdict.moneySummary.regulatedOrFairValueNaira)}
                </p>
              </div>

              <div
                className={cn(
                  'border p-4',
                  isRed && 'border-app-alert-border bg-app-alert-bg',
                  isAmber && 'border-app-expired-border bg-app-expired-bg',
                  isGreen && 'border-app-ok-border bg-app-ok-bg',
                )}
              >
                <p className="arche-mono text-[11px] font-medium tracking-[0.04em] text-app-muted uppercase">
                  {verdict.moneySummary.varianceLabel}
                </p>
                <p
                  className={cn(
                    'bw-num mt-2 text-2xl font-semibold sm:text-[1.75rem]',
                    isRed && 'text-app-alert',
                    isAmber && 'text-app-expired-ink',
                    isGreen && 'text-app-ok',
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
            className="relative bg-arche-surface p-5 sm:p-6"
          >
            <ArcheSquare className="pointer-events-none" />

            <div className="relative flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-arche-line pb-4">
              <div className="space-y-1">
                <ArcheEyebrow text="FORENSIC BREAKDOWN" />
                <h3
                  id="forensic-ledger-heading"
                  className="font-serif text-[1.75rem] leading-[1.08] font-normal text-arche-ink"
                >
                  Itemized Naira Calculation Ledger
                </h3>
                <p className="arche-mono text-xs text-app-muted">
                  Deterministic formula audit — every kobo verified outside the AI model
                </p>
              </div>
              <ArcheBadge tone="neutral" className="bw-num py-1.5">
                {formatNaira(verdict.appliedTariffExVat)}/kWh ex-VAT ·{' '}
                {formatNaira(verdict.appliedTariffInclVat)}/kWh incl. VAT
              </ArcheBadge>
            </div>

            <div className="relative mt-4 overflow-x-auto">
              <table className="arche-mono w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-dashed border-arche-line text-[11px] font-medium tracking-[0.06em] text-app-faint uppercase">
                    <th scope="col" className="py-2.5 pr-3">
                      Line Item &amp; Basis
                    </th>
                    <th scope="col" className="py-2.5 pl-3 text-right">
                      Amount (₦)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-arche-line">
                  {verdict.mathBreakdown.map((row, index) => (
                    <tr
                      key={`${row.label}-${index}`}
                      className={cn(
                        row.isFlagged && isRed && 'bg-app-alert-bg',
                        row.isFlagged && !isRed && 'bg-app-expired-bg',
                        row.isTotal && 'font-semibold',
                      )}
                    >
                      <td className="py-3 pr-3 align-top">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              row.isTotal ? 'font-semibold text-arche-ink' : 'font-medium text-arche-ink',
                            )}
                          >
                            {row.label}
                          </span>
                          {row.isFlagged ? (
                            <span
                              className={cn(
                                'arche-mono inline-flex items-center px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-white uppercase',
                                isRed ? 'bg-app-alert' : 'bg-app-expired',
                              )}
                            >
                              Flagged
                            </span>
                          ) : null}
                        </div>
                        {row.formula ? (
                          <p className="bw-num mt-0.5 text-xs text-app-faint">{row.formula}</p>
                        ) : null}
                        {row.unitDetail ? (
                          <p className="mt-0.5 text-xs text-app-muted">{row.unitDetail}</p>
                        ) : null}
                      </td>
                      <td
                        className={cn(
                          'bw-num py-3 pl-3 text-right align-top whitespace-nowrap text-sm sm:text-base',
                          row.isFlagged && isRed && 'font-semibold text-app-alert',
                          row.isFlagged && !isRed && 'font-semibold text-app-expired-ink',
                          !row.isFlagged && 'font-semibold text-arche-ink',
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

        <aside className="space-y-5 lg:sticky lg:top-20 lg:col-span-5">
          {verdict.prepaidAnalysis && verdict.prepaidAnalysis.flags.length > 0 ? (
            <section className="relative space-y-3 border-l-4 border-l-app-expired bg-app-expired-bg p-5">
              <ArcheSquare tone="expired" className="pointer-events-none" />
              <div className="relative flex items-center gap-2 text-app-expired-ink">
                <ShieldAlert className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="font-serif text-xl font-normal text-arche-ink">
                  Prepaid Token Forensic Flags
                </h3>
              </div>
              <ul className="arche-mono relative space-y-2 text-xs leading-relaxed text-app-expired-ink sm:text-sm">
                {verdict.prepaidAnalysis.flags.map((flag, idx) => (
                  <li key={`${flag.slice(0, 24)}-${idx}`}>{flag}</li>
                ))}
              </ul>
              <dl className="arche-mono relative grid grid-cols-2 gap-3 border-t border-dashed border-app-expired-border pt-3 text-xs">
                <div>
                  <dt className="text-app-muted uppercase">Expected without deduction</dt>
                  <dd className="bw-num mt-0.5 font-semibold text-arche-ink">
                    {verdict.prepaidAnalysis.expectedUnitsWithoutDeductionKwh.toFixed(2)} kWh
                  </dd>
                </div>
                <div>
                  <dt className="text-app-muted uppercase">Units lost to deduction</dt>
                  <dd className="bw-num mt-0.5 font-semibold text-app-expired-ink">
                    {verdict.prepaidAnalysis.lostUnitsKwh.toFixed(2)} kWh (
                    {verdict.prepaidAnalysis.deductionPercent.toFixed(1)}%)
                  </dd>
                </div>
              </dl>
            </section>
          ) : null}

          {verdict.applianceCheck ? (
            <section className="relative space-y-2.5 bg-arche-surface p-5">
              <ArcheSquare className="pointer-events-none" />
              <div className="relative flex items-center gap-2">
                <Zap className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="font-serif text-xl font-normal text-arche-ink">
                  Appliance Load Cross-Check
                </h3>
              </div>
              <p className="arche-mono relative text-xs leading-relaxed text-app-muted sm:text-sm">
                {verdict.applianceCheck.summary}
              </p>
              <div className="relative flex flex-wrap items-center gap-2 pt-1">
                <ArcheBadge tone="neutral" className="bw-num">
                  {verdict.applianceCheck.estimatedMonthlyKwhMin}–
                  {verdict.applianceCheck.estimatedMonthlyKwhMax} kWh/mo
                </ArcheBadge>
                <ArcheBadge tone="accent" className="bw-num">
                  Max load cost: {formatNaira(verdict.applianceCheck.estimatedMonthlyCostMaxNaira)}
                </ArcheBadge>
              </div>
            </section>
          ) : null}

          {verdict.bandARemedy ? (
            <section className="relative space-y-3 bg-arche-surface p-5">
              <ArcheSquare tone="alert" className="pointer-events-none" />
              <div className="relative flex items-center gap-2 text-app-alert-ink">
                <AlertTriangle className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="font-serif text-xl font-normal text-arche-ink">
                  Band A 20-Hour Remedy Snapshot
                </h3>
              </div>
              <dl className="arche-mono relative grid grid-cols-2 gap-2.5 text-xs">
                <div className="border border-dashed border-app-alert-border bg-app-alert-bg p-3">
                  <dt className="text-app-muted uppercase">Logged Avg Supply</dt>
                  <dd className="bw-num mt-1 text-base font-semibold text-app-alert">
                    {verdict.bandARemedy.avgLoggedHours.toFixed(1)}h / 20h
                  </dd>
                </div>
                <div className="border border-dashed border-arche-line bg-arche-bg p-3">
                  <dt className="text-app-muted uppercase">Est. 20% Token Credit</dt>
                  <dd className="bw-num mt-1 text-base font-semibold text-arche-accent">
                    {formatNaira(verdict.bandARemedy.estimatedCreditNaira)}
                  </dd>
                </div>
              </dl>
              <p className="arche-mono relative text-xs leading-relaxed text-app-muted">
                {verdict.bandARemedy.antiDebtOffsetNotice}
              </p>
            </section>
          ) : null}

          <section className="relative space-y-3 bg-arche-surface p-5">
            <ArcheSquare className="pointer-events-none" />
            <div className="relative space-y-1">
              <ArcheEyebrow text="DISPUTE ACTION" />
              <h3 className="font-serif text-xl font-normal text-arche-ink">Next Steps</h3>
            </div>

            <button
              type="button"
              onClick={onBuildComplaint}
              className="arche-btn-primary arche-mono relative inline-flex min-h-[52px] w-full items-center justify-center gap-2 bg-arche-ink px-5 text-sm font-semibold tracking-[0.04em] text-white uppercase"
            >
              <FileText className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Build Official Complaint Letter</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onCheckBandASupply}
              className="arche-hover arche-mono relative inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-arche-bg px-4 text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase transition-colors hover:bg-app-wash"
            >
              <ArcheSquare className="pointer-events-none" />
              <Activity className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
              <span>
                {serviceBand === 'A'
                  ? 'Check 20-Hour Band A Supply & Log Hours'
                  : 'Check 20-Hour Band A Feeder Supply Tracker'}
              </span>
            </button>
          </section>

          <section className="relative space-y-2.5 bg-arche-surface p-5">
            <ArcheSquare className="pointer-events-none" />
            <div className="relative flex items-center gap-2">
              <BookOpen className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
              <h3 className="font-serif text-lg font-normal text-arche-ink">
                Regulatory Authorities Cited
              </h3>
            </div>
            <ul className="arche-mono relative list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-app-muted">
              {verdict.regulatoryCitations.map((citation) => (
                <li key={citation}>{citation}</li>
              ))}
            </ul>
          </section>

          <AdministrativeDisclaimer />
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-dashed border-arche-line bg-arche-bg/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-[6px] md:hidden">
        <button
          type="button"
          onClick={onBuildComplaint}
          className="arche-btn-primary arche-mono inline-flex min-h-[52px] w-full items-center justify-center gap-2 bg-arche-ink px-5 text-sm font-semibold tracking-[0.04em] text-white uppercase"
        >
          <FileText className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Build Official Complaint Letter</span>
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
