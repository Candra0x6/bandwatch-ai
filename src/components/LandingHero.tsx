'use client';

import {
  Activity,
  Camera,
  CheckCircle2,
  FileSearch,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { ArcheEyebrow, ArcheSquare } from './ArchePrimitives';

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
    <section className="relative bg-arche-surface p-5 sm:p-8 lg:p-10">
      <ArcheSquare className="pointer-events-none" />

      <div className="relative flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-stretch lg:gap-8">
        <div className="flex flex-col justify-between space-y-6 lg:col-span-8">
          <div className="space-y-5">
            <ArcheEyebrow text="NIGERIA ELECTRICITY AUDIT · AEDC · IE · EKEDC + ALL 11 DISCOS" />

            <h1 className="font-serif text-[2.375rem] leading-[1.03] font-normal tracking-[-0.03em] text-arche-ink text-balance sm:text-[3.375rem] lg:text-[4.125rem]">
              Overcharged on power or getting less than 20 hours on Band A? Audit your bill in 60 seconds.
            </h1>

            <p className="arche-mono max-w-2xl text-sm leading-relaxed text-arche-ink-70 sm:text-base">
              Snap your estimated bill or prepaid token receipt. See exact Naira overcharges, hear it
              in 5 Nigerian languages, and download a ready-to-send DisCo or regulator complaint.
            </p>
          </div>

          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onAuditMyBill}
                className="arche-btn-primary arche-mono inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 bg-arche-ink px-6 text-sm font-semibold tracking-[0.04em] text-white uppercase sm:w-auto"
              >
                <Camera className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Audit My Bill</span>
              </button>

              <button
                type="button"
                onClick={onJumpToSamples}
                className="arche-hover arche-mono relative inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 bg-arche-bg px-6 text-sm font-semibold tracking-[0.04em] text-arche-ink uppercase transition-colors hover:bg-app-wash sm:w-auto"
              >
                <ArcheSquare className="pointer-events-none" />
                <FileSearch className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                <span>Try a Sample Case</span>
              </button>

              <button
                type="button"
                onClick={onOpenSupplyTracker}
                className="arche-mono inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-dashed border-arche-line px-4 text-xs font-medium tracking-[0.04em] text-arche-accent uppercase transition-colors hover:bg-app-wash sm:w-auto"
              >
                <Activity className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Check 20h Band A Feeder Supply</span>
              </button>
            </div>

            <ul className="arche-mono flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-dashed border-arche-line pt-4 text-xs text-app-muted">
              <li className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                <span>No account needed</span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                <span>Photos never stored</span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                <span>Deterministic NERC math</span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Volume2 className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                <span>Pidgin, Yorùbá, Hausa, Igbo &amp; English audio</span>
              </li>
            </ul>
          </div>
        </div>

        <aside
          aria-label="Verified NERC baseline benchmarks"
          className="relative flex flex-col justify-between bg-arche-accent p-5 text-white sm:p-6 lg:col-span-4"
        >
          <ArcheSquare tone="white" className="pointer-events-none" />

          <div className="relative space-y-4">
            <ArcheEyebrow text="VERIFIED REGULATORY BENCHMARKS" tone="white" />

            <dl className="arche-mono divide-y divide-dashed divide-white/30 text-xs sm:text-[13px]">
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-white/80">Band A Baseline (Ex-VAT)</dt>
                <dd className="bw-num font-semibold text-white">₦209.50/kWh</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-white/80">Band A Minimum Supply</dt>
                <dd className="bw-num font-semibold text-white">20.0h / day</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-white/80">Statutory Power VAT</dt>
                <dd className="bw-num font-semibold text-white">7.5%</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-white/80">DisCo CCU Resolution</dt>
                <dd className="bw-num font-semibold text-white">15 work days</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 pt-3">
                <dt className="text-white/80">Escalation Coverage</dt>
                <dd className="bw-num font-semibold text-white">17 SERCs + NERC</dd>
              </div>
            </dl>
          </div>

          <p className="arche-mono relative mt-6 border-t border-dashed border-white/30 pt-3 text-[11px] tracking-[0.04em] text-white/75 uppercase">
            ORDER NO. NERC/307/2022 · MYTO &amp; CPR 2023
          </p>
        </aside>
      </div>
    </section>
  );
}
