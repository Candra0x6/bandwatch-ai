'use client';

import {
  Activity,
  Calculator,
  Camera,
  FileDown,
  FileSearch,
  Volume2,
} from 'lucide-react';
import { ArcheEyebrow, ArcheSquare, HourBlockMeter } from './ArchePrimitives';

export interface LandingHeroProps {
  readonly onAuditMyBill: () => void;
  readonly onJumpToSamples: () => void;
  readonly onOpenSupplyTracker: () => void;
}

const FLOW_TILES = [
  { step: '01', label: 'SNAP BILL', icon: Camera },
  { step: '02', label: 'NERC MATH', icon: Calculator },
  { step: '03', label: '5-LANG VOICE', icon: Volume2 },
  { step: '04', label: 'PDF PACK', icon: FileDown },
] as const;

export function LandingHero({
  onAuditMyBill,
  onJumpToSamples,
  onOpenSupplyTracker,
}: LandingHeroProps) {
  return (
    <section className="relative bg-arche-surface p-5 sm:p-7 lg:p-9">
      <ArcheSquare className="pointer-events-none" />

      <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
        <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
          <div className="space-y-4">
            <ArcheEyebrow text="NIGERIA ELECTRICITY AUDIT · ALL 11 DISCOS" />

            <h1 className="font-serif text-[2.25rem] leading-[1.03] font-normal tracking-[-0.03em] text-arche-ink text-balance sm:text-[3.125rem] lg:text-[3.625rem]">
              Overcharged on power or getting less than 20 hours on Band A? Audit your bill in 60 seconds.
            </h1>
          </div>

          <div className="space-y-5">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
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

            <div
              aria-hidden="true"
              className="grid grid-cols-2 gap-2 border-t border-dashed border-arche-line pt-4 sm:grid-cols-4"
            >
              {FLOW_TILES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex items-center gap-2 border border-dashed border-arche-line bg-arche-bg px-2.5 py-2"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} />
                    <div className="min-w-0">
                      <p className="bw-num text-[10px] text-app-faint">{item.step}</p>
                      <p className="arche-mono truncate text-[11px] font-semibold text-arche-ink">
                        {item.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <aside
          aria-label="Verified NERC baseline benchmarks"
          className="relative flex flex-col justify-between gap-5 bg-arche-accent p-5 text-white sm:p-6 lg:col-span-5"
        >
          <ArcheSquare tone="white" className="pointer-events-none" />

          <div className="relative space-y-3">
            <div className="flex items-center justify-between gap-2">
              <ArcheEyebrow text="BAND A FLOOR" tone="white" />
              <span className="bw-num text-sm font-semibold text-white">20.0h / 24h</span>
            </div>
            <HourBlockMeter hours={20} threshold={20} tone="white" />
          </div>

          <dl className="relative grid grid-cols-2 gap-2.5">
            <div className="border border-dashed border-white/35 bg-white/8 p-3">
              <dt className="arche-mono text-[10px] tracking-[0.06em] text-white/75 uppercase">
                BAND A / kWh
              </dt>
              <dd className="bw-num mt-1 text-xl font-semibold text-white sm:text-2xl">
                ₦209.50
              </dd>
            </div>
            <div className="border border-dashed border-white/35 bg-white/8 p-3">
              <dt className="arche-mono text-[10px] tracking-[0.06em] text-white/75 uppercase">
                POWER VAT
              </dt>
              <dd className="bw-num mt-1 text-xl font-semibold text-white sm:text-2xl">
                7.5%
              </dd>
            </div>
            <div className="border border-dashed border-white/35 bg-white/8 p-3">
              <dt className="arche-mono text-[10px] tracking-[0.06em] text-white/75 uppercase">
                CCU SLA
              </dt>
              <dd className="bw-num mt-1 text-xl font-semibold text-white sm:text-2xl">
                15d
              </dd>
            </div>
            <div className="border border-dashed border-white/35 bg-white/8 p-3">
              <dt className="arche-mono text-[10px] tracking-[0.06em] text-white/75 uppercase">
                SERCs + NERC
              </dt>
              <dd className="bw-num mt-1 text-xl font-semibold text-white sm:text-2xl">
                17 + 19
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
