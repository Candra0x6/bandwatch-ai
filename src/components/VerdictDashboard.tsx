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
import {
  ArcheBadge,
  ArcheEyebrow,
  ArcheSquare,
  HourBlockMeter,
  SplitComparisonBar,
} from './ArchePrimitives';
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

  const fairValue = Math.max(0, verdict.moneySummary.regulatedOrFairValueNaira);
  const varianceValue = Math.max(0, verdict.moneySummary.varianceNaira);

  return (
    <div className="space-y-5 pb-28 md:pb-6">
      {sampleCaseId && samplePersonaLabel ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5 border border-dashed border-arche-accent bg-app-wash px-4 py-2.5">
          <div className="arche-mono flex items-center gap-2 text-xs font-semibold text-arche-accent uppercase">
            <span>Demo: {samplePersonaLabel}</span>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onEditFigures}
              className="arche-mono inline-flex min-h-[44px] items-center gap-1.5 border border-dashed border-arche-accent bg-arche-surface px-3 text-xs font-semibold tracking-[0.04em] text-arche-accent uppercase transition-colors hover:bg-arche-bg"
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
          <ArcheEyebrow text="02 · AUDIT VERDICT" />
          <button
            type="button"
            onClick={onEditFigures}
            className="arche-mono inline-flex min-h-[44px] items-center gap-1.5 border border-dashed border-arche-line bg-arche-surface px-3.5 text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase transition-colors hover:bg-app-wash"
          >
            <Edit3 className="h-3.5 w-3.5 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
            <span>Edit Figures / Tariff</span>
          </button>
        </div>
      )}

      <section
        aria-label="Audit verdict banner"
        className={cn(
          'relative space-y-2.5 border-l-4 p-4 sm:p-6',
          isRed && 'border-l-app-alert bg-app-alert-bg text-app-alert-ink',
          isAmber && 'border-l-app-expired bg-app-expired-bg text-app-expired-ink',
          isGreen && 'border-l-app-ok bg-app-ok-bg text-app-ok-ink',
        )}
      >
        <ArcheSquare tone={verdictTone} className="pointer-events-none" />

        <div className="relative flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'arche-mono inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-white uppercase',
              isRed && 'bg-app-alert',
              isAmber && 'bg-app-expired',
              isGreen && 'bg-app-ok',
            )}
          >
            <VerdictIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{stampText}</span>
          </span>
          <ArcheBadge tone={verdictTone} className="bg-arche-surface">
            {verdict.verdictBadgeLabel}
          </ArcheBadge>
        </div>

        <h2 className="relative font-serif text-[1.625rem] leading-[1.08] font-normal tracking-[-0.02em] text-arche-ink sm:text-[2.125rem]">
          {verdict.verdictHeadline}
        </h2>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-7">
          <section
            aria-labelledby="money-summary-heading"
            className="relative space-y-4 bg-arche-surface p-4 sm:p-6"
          >
            <ArcheSquare className="pointer-events-none" />

            <div className="relative flex flex-wrap items-center justify-between gap-2">
              <h3
                id="money-summary-heading"
                className="font-serif text-[1.5rem] leading-[1.1] font-normal text-arche-ink"
              >
                Money Breakdown
              </h3>
              <ArcheBadge tone={verdict.tariffSource === 'manual_override' ? 'expired' : 'accent'}>
                {verdict.tariffSource === 'manual_override'
                  ? 'Manual Tariff Override'
                  : 'Verified MYTO Baseline'}
              </ArcheBadge>
            </div>

            <div className="relative grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="border border-dashed border-arche-line bg-arche-bg p-3.5">
                <p className="arche-mono text-[10px] font-medium tracking-[0.05em] text-app-faint uppercase">
                  {verdict.moneySummary.billedOrPaidLabel}
                </p>
                <p className="bw-num mt-1 text-xl font-semibold text-arche-ink sm:text-2xl">
                  {formatNaira(verdict.moneySummary.billedOrPaidNaira)}
                </p>
              </div>

              <div className="border border-dashed border-arche-accent bg-app-wash p-3.5">
                <p className="arche-mono text-[10px] font-medium tracking-[0.05em] text-arche-accent uppercase">
                  {verdict.moneySummary.regulatedOrFairLabel}
                </p>
                <p className="bw-num mt-1 text-xl font-semibold text-arche-accent sm:text-2xl">
                  {formatNaira(verdict.moneySummary.regulatedOrFairValueNaira)}
                </p>
              </div>

              <div
                className={cn(
                  'border p-3.5',
                  isRed && 'border-app-alert-border bg-app-alert-bg',
                  isAmber && 'border-app-expired-border bg-app-expired-bg',
                  isGreen && 'border-app-ok-border bg-app-ok-bg',
                )}
              >
                <p className="arche-mono text-[10px] font-medium tracking-[0.05em] text-app-muted uppercase">
                  {verdict.moneySummary.varianceLabel}
                </p>
                <p
                  className={cn(
                    'bw-num mt-1 text-2xl font-semibold sm:text-[1.625rem]',
                    isRed && 'text-app-alert',
                    isAmber && 'text-app-expired-ink',
                    isGreen && 'text-app-ok',
                  )}
                >
                  {formatNaira(verdict.moneySummary.varianceNaira)}
                </p>
              </div>
            </div>

            {fairValue + varianceValue > 0 ? (
              <div className="relative space-y-1.5">
                <SplitComparisonBar
                  segments={[
                    { value: fairValue, tone: 'accent' },
                    {
                      value: varianceValue,
                      tone: isRed ? 'alert' : isAmber ? 'hatch' : 'ok',
                    },
                  ]}
                  className="h-4"
                />
                <div className="arche-mono flex items-center justify-between text-[11px] text-app-faint uppercase">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 bg-arche-accent" aria-hidden="true" />
                    <span>Fair Value</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={cn(
                        'h-2 w-2',
                        isRed && 'bg-app-alert',
                        isAmber && 'bg-app-expired',
                        isGreen && 'bg-app-ok',
                      )}
                      aria-hidden="true"
                    />
                    <span>{verdict.moneySummary.varianceLabel}</span>
                  </span>
                </div>
              </div>
            ) : null}
          </section>

          <VoiceExplainerPlayer
            key={`${sampleCaseId ?? 'live'}|${overridesApplied ? '1' : '0'}|${verdict.verdictHeadline}|${verdict.moneySummary.varianceNaira}`}
            verdict={verdict}
            sampleCaseId={sampleCaseId}
            overridesApplied={overridesApplied}
          />

          <section
            aria-labelledby="forensic-ledger-heading"
            className="relative bg-arche-surface p-4 sm:p-6"
          >
            <ArcheSquare className="pointer-events-none" />

            <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-arche-line pb-3">
              <h3
                id="forensic-ledger-heading"
                className="font-serif text-[1.5rem] leading-[1.1] font-normal text-arche-ink"
              >
                Naira Ledger
              </h3>
              <ArcheBadge tone="neutral" className="bw-num">
                {formatNaira(verdict.appliedTariffExVat)}/kWh ex-VAT ·{' '}
                {formatNaira(verdict.appliedTariffInclVat)}/kWh incl. VAT
              </ArcheBadge>
            </div>

            <div className="relative mt-3 overflow-x-auto">
              <table className="arche-mono w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-dashed border-arche-line text-[10px] font-medium tracking-[0.06em] text-app-faint uppercase">
                    <th scope="col" className="py-2 pr-3">
                      Line Item
                    </th>
                    <th scope="col" className="py-2 pl-3 text-right">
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
                      <td className="py-2.5 pr-3 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={cn(row.isTotal ? 'font-semibold text-arche-ink' : 'text-arche-ink')}>
                            {row.label}
                          </span>
                          {row.isFlagged ? (
                            <span
                              className={cn(
                                'arche-mono px-1.5 py-0.5 text-[10px] font-semibold text-white uppercase',
                                isRed ? 'bg-app-alert' : 'bg-app-expired',
                              )}
                            >
                              Flag
                            </span>
                          ) : null}
                        </div>
                        {row.formula ? (
                          <p className="bw-num mt-0.5 text-[11px] text-app-faint">{row.formula}</p>
                        ) : null}
                      </td>
                      <td
                        className={cn(
                          'bw-num py-2.5 pl-3 text-right align-top whitespace-nowrap text-sm',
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

        <aside className="space-y-4 lg:sticky lg:top-20 lg:col-span-5">
          <section className="relative space-y-2.5 bg-arche-surface p-4 sm:p-5">
            <ArcheSquare className="pointer-events-none" />
            <ArcheEyebrow text="QUICK ACTIONS" />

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
                  : 'Check 20-Hour Band A Supply Tracker'}
              </span>
            </button>
          </section>

          {verdict.bandARemedy ? (
            <section className="relative space-y-3 bg-arche-surface p-4 sm:p-5">
              <ArcheSquare tone="alert" className="pointer-events-none" />
              <div className="relative flex items-center justify-between gap-2">
                <span className="arche-mono inline-flex items-center gap-1.5 text-xs font-semibold text-app-alert-ink uppercase">
                  <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Band A 20h Remedy</span>
                </span>
                <span className="bw-num text-sm font-semibold text-app-alert">
                  {verdict.bandARemedy.avgLoggedHours.toFixed(1)}h / 20h
                </span>
              </div>
              <HourBlockMeter
                hours={verdict.bandARemedy.avgLoggedHours}
                threshold={20}
                tone="alert"
                className="relative"
              />
              <div className="relative flex items-center justify-between border border-dashed border-arche-line bg-arche-bg px-3 py-2">
                <span className="arche-mono text-[11px] text-app-faint uppercase">Est. 20% Credit</span>
                <span className="bw-num text-base font-semibold text-arche-accent">
                  {formatNaira(verdict.bandARemedy.estimatedCreditNaira)}
                </span>
              </div>
            </section>
          ) : null}

          {verdict.prepaidAnalysis && verdict.prepaidAnalysis.flags.length > 0 ? (
            <section className="relative space-y-3 border-l-4 border-l-app-expired bg-app-expired-bg p-4 sm:p-5">
              <ArcheSquare tone="expired" className="pointer-events-none" />
              <div className="relative flex items-center gap-2 text-app-expired-ink">
                <ShieldAlert className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="arche-mono text-xs font-semibold tracking-[0.05em] uppercase">
                  Prepaid Deduction Flags
                </h3>
              </div>
              <dl className="arche-mono relative grid grid-cols-2 gap-2 text-xs">
                <div className="border border-dashed border-app-expired-border bg-arche-surface p-2.5">
                  <dt className="text-[10px] text-app-faint uppercase">Expected</dt>
                  <dd className="bw-num mt-0.5 text-base font-semibold text-arche-ink">
                    {verdict.prepaidAnalysis.expectedUnitsWithoutDeductionKwh.toFixed(2)} kWh
                  </dd>
                </div>
                <div className="border border-dashed border-app-expired-border bg-arche-surface p-2.5">
                  <dt className="text-[10px] text-app-faint uppercase">Lost Units</dt>
                  <dd className="bw-num mt-0.5 text-base font-semibold text-app-expired-ink">
                    -{verdict.prepaidAnalysis.lostUnitsKwh.toFixed(2)} kWh (
                    {verdict.prepaidAnalysis.deductionPercent.toFixed(1)}%)
                  </dd>
                </div>
              </dl>
              <ul className="arche-mono relative space-y-1 text-xs text-app-expired-ink">
                {verdict.prepaidAnalysis.flags.map((flag, idx) => (
                  <li key={`${flag.slice(0, 24)}-${idx}`}>{flag}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {verdict.applianceCheck ? (
            <section className="relative space-y-2.5 bg-arche-surface p-4 sm:p-5">
              <ArcheSquare className="pointer-events-none" />
              <div className="relative flex items-center justify-between gap-2">
                <span className="arche-mono inline-flex items-center gap-1.5 text-xs font-semibold text-arche-ink uppercase">
                  <Zap className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                  <span>Appliance Load</span>
                </span>
                <ArcheBadge tone="accent" className="bw-num">
                  {verdict.applianceCheck.estimatedMonthlyKwhMin}–
                  {verdict.applianceCheck.estimatedMonthlyKwhMax} kWh/mo
                </ArcheBadge>
              </div>
              <div className="relative flex items-center justify-between border border-dashed border-arche-line bg-arche-bg px-3 py-2">
                <span className="arche-mono text-[11px] text-app-faint uppercase">Max Fair Cost</span>
                <span className="bw-num text-sm font-semibold text-arche-ink">
                  {formatNaira(verdict.applianceCheck.estimatedMonthlyCostMaxNaira)}
                </span>
              </div>
            </section>
          ) : null}

          <section className="relative space-y-2.5 bg-arche-surface p-4">
            <ArcheSquare className="pointer-events-none" />
            <div className="relative flex items-center gap-1.5 text-arche-ink">
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
              <h3 className="arche-mono text-[11px] font-semibold tracking-[0.05em] uppercase">
                NERC Citations
              </h3>
            </div>
            <div className="relative flex flex-wrap gap-1.5">
              {verdict.regulatoryCitations.map((citation) => (
                <span
                  key={citation}
                  className="arche-mono border border-dashed border-arche-line bg-arche-bg px-2 py-1 text-[11px] text-app-muted"
                >
                  {citation}
                </span>
              ))}
            </div>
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
