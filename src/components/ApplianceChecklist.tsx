'use client';

import { ChevronDown, ChevronUp, Minus, Plus, Zap } from 'lucide-react';
import { useState } from 'react';
import type { ApplianceEntry, ApplianceId } from '@/contracts';
import { APPLIANCE_CATALOG, estimateApplianceLoad } from '@/lib/domain';
import { cn } from '@/lib/client/cn';
import { ArcheBadge, SplitComparisonBar } from './ArchePrimitives';

export interface ApplianceChecklistProps {
  readonly appliances: readonly ApplianceEntry[];
  readonly defaultExpanded: boolean;
  readonly onChange: (next: ApplianceEntry[]) => void;
}

export function ApplianceChecklist({
  appliances,
  defaultExpanded,
  onChange,
}: ApplianceChecklistProps) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultExpanded);

  const quantityMap = new Map<ApplianceId, number>(
    appliances.map((item) => [item.applianceId, item.quantity]),
  );

  const estimate = estimateApplianceLoad(appliances);
  const loadGaugeFill = Math.min(500, estimate.estimatedMonthlyKwhMax);

  const updateQuantity = (applianceId: ApplianceId, delta: number) => {
    const current = quantityMap.get(applianceId) ?? 0;
    const nextQty = Math.max(0, Math.min(50, current + delta));
    const updatedMap = new Map(quantityMap);
    if (nextQty === 0) {
      updatedMap.delete(applianceId);
    } else {
      updatedMap.set(applianceId, nextQty);
    }
    const nextList: ApplianceEntry[] = Array.from(updatedMap.entries()).map(
      ([id, quantity]) => ({
        applianceId: id,
        quantity,
      }),
    );
    onChange(nextList);
  };

  return (
    <div className="border border-dashed border-arche-line bg-arche-bg">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-app-wash/60"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <Zap className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
          <span className="arche-mono truncate text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase">
            Appliance Load Cross-Check
          </span>
          {estimate.totalItems > 0 ? (
            <ArcheBadge tone="accent" className="bw-num">
              {estimate.estimatedMonthlyKwhMin}–{estimate.estimatedMonthlyKwhMax} kWh
            </ArcheBadge>
          ) : null}
        </div>
        {isOpen ? (
          <ChevronUp className="h-5 w-5 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <ChevronDown className="h-5 w-5 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>

      {isOpen ? (
        <div className="space-y-3 border-t border-dashed border-arche-line p-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {APPLIANCE_CATALOG.map((spec) => {
              const count = quantityMap.get(spec.id) ?? 0;
              return (
                <div
                  key={spec.id}
                  className={cn(
                    'flex items-center justify-between gap-2 border p-2.5',
                    count > 0
                      ? 'border-arche-accent bg-app-wash'
                      : 'border-dashed border-arche-line bg-arche-surface',
                  )}
                >
                  <div className="min-w-0">
                    <p className="arche-mono truncate text-xs font-semibold text-arche-ink">
                      {spec.label}
                    </p>
                    <p className="bw-num text-[11px] text-app-faint">
                      {spec.typicalWattage}W · {spec.monthlyKwhMin}–{spec.monthlyKwhMax} kWh
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(spec.id, -1)}
                      disabled={count === 0}
                      aria-label={`Remove one ${spec.label}`}
                      className="inline-flex h-11 w-11 items-center justify-center border border-dashed border-arche-line bg-arche-bg text-arche-ink transition-colors hover:bg-app-wash disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Minus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <span
                      aria-live="polite"
                      className="bw-num w-6 text-center text-sm font-semibold text-arche-ink"
                    >
                      {count}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(spec.id, 1)}
                      aria-label={`Add one ${spec.label}`}
                      className="arche-btn-primary inline-flex h-11 w-11 items-center justify-center bg-arche-ink text-white"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5 border border-dashed border-arche-line bg-arche-surface p-3">
            <div className="arche-mono flex items-center justify-between gap-2 text-xs">
              <span className="text-app-faint uppercase">Est. Load</span>
              <span className="bw-num font-semibold text-arche-accent">
                {estimate.totalItems > 0
                  ? `${estimate.estimatedMonthlyKwhMin}–${estimate.estimatedMonthlyKwhMax} kWh / mo`
                  : '0 kWh'}
              </span>
            </div>
            <SplitComparisonBar
              segments={[
                { value: loadGaugeFill, tone: 'accent' },
                { value: Math.max(0, 500 - loadGaugeFill), tone: 'muted' },
              ]}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
