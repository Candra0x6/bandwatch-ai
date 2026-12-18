'use client';

import {
  Activity,
  Camera,
  CheckCircle2,
  FileSearch,
  ShieldCheck,
  Volume2,
} from 'lucide-react';

export interface LandingHeroProps {
  readonly onAuditMyBill: () => void;
  readonly onJumpToSamples: () => void;
  readonly onOpenSupplyTracker: () => void;
}

export function LandingHero({
  onAuditMyBill,
  onJumpToSamples,
  onOpenSupplyTracker,
}: LandingHeroProps) {
  return (
    <section className="relative overflow-hidden rounded-[20px] border border-border-hairline bg-surface p-5 shadow-card sm:p-8 lg:p-10">
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8">
        <div className="space-y-5 lg:col-span-8">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-civic-200 bg-civic-100 px-3 py-1.5 text-xs font-bold tracking-[0.06em] text-civic-700 uppercase">
            <span>NIGERIA ELECTRICITY AUDIT · AEDC · IE · EKEDC + ALL 11 DISCOS</span>
          </div>

          <h1 className="font-display text-[1.875rem] leading-[1.12] font-extrabold tracking-[-0.025em] text-ink-primary text-balance sm:text-[2.25rem] lg:text-[2.75rem]">
            Overcharged on power or getting less than 20 hours on Band A? Audit your bill in 60 seconds.
          </h1>

          <p className="max-w-2xl text-base leading-[1.55] text-ink-secondary">
            Snap your estimated bill or prepaid token receipt. See exact Naira overcharges, hear it
            in 5 Nigerian languages, and download a ready-to-send DisCo or regulator complaint.
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={onAuditMyBill}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-[10px] bg-civic-600 px-6 text-base font-semibold text-white transition-colors hover:bg-civic-700 sm:w-auto"
            >
              <Camera className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Audit My Bill</span>
            </button>

            <button
              type="button"
              onClick={onJumpToSamples}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-[10px] border border-border-control bg-surface px-6 text-base font-semibold text-ink-primary transition-colors hover:bg-surface-subtle sm:w-auto"
            >
              <FileSearch className="h-5 w-5 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
              <span>Try a Sample Case</span>
            </button>

            <button
              type="button"
              onClick={onOpenSupplyTracker}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[10px] px-4 text-sm font-semibold text-civic-700 transition-colors hover:bg-civic-100 sm:w-auto"
            >
              <Activity className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Check 20h Band A Feeder Supply</span>
            </button>
          </div>

          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border-hairline pt-4 text-xs font-medium text-ink-muted">
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
              <span>No account needed</span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
              <span>Photos never stored</span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
              <span>Deterministic NERC math</span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Volume2 className="h-4 w-4 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
              <span>Pidgin, Yorùbá, Hausa, Igbo &amp; English audio</span>
            </li>
          </ul>
        </div>

        <aside
          aria-label="Verified NERC baseline benchmarks"
          className="rounded-[14px] border border-border-hairline bg-canvas p-4 sm:p-5 lg:col-span-4"
        >
          <p className="text-xs font-bold tracking-[0.06em] text-ink-muted uppercase">
            VERIFIED REGULATORY BENCHMARKS
          </p>
          <dl className="mt-3 divide-y divide-dashed divide-border-hairline text-sm">
            <div className="flex items-baseline justify-between gap-3 py-2.5">
              <dt className="text-ink-secondary">Band A Baseline (Ex-VAT)</dt>
              <dd className="bw-num font-semibold text-ink-primary">₦209.50/kWh</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 py-2.5">
              <dt className="text-ink-secondary">Band A Minimum Supply</dt>
              <dd className="bw-num font-semibold text-civic-700">20.0h / day</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 py-2.5">
              <dt className="text-ink-secondary">Statutory Power VAT</dt>
              <dd className="bw-num font-semibold text-ink-primary">7.5%</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 py-2.5">
              <dt className="text-ink-secondary">DisCo CCU Resolution</dt>
              <dd className="bw-num font-semibold text-ink-primary">15 work days</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 pt-2.5">
              <dt className="text-ink-secondary">Escalation Coverage</dt>
              <dd className="bw-num font-semibold text-state-ink">17 SERCs + NERC</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
