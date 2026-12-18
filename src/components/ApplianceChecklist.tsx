'use client';

import { ChevronDown, ChevronUp, Minus, Plus, Zap } from 'lucide-react';
import { useState } from 'react';
import type { ApplianceEntry, ApplianceId } from '@/contracts';
import { APPLIANCE_CATALOG, estimateApplianceLoad } from '@/lib/domain';
import { cn } from '@/lib/client/cn';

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
    <div className="rounded-[12px] border border-border-hairline bg-canvas">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Zap className="h-4 w-4 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink-primary">
              Unmetered Appliance Load Cross-Check (Optional)
            </p>
            <p className="text-xs text-ink-secondary">
              {estimate.totalItems > 0
                ? `Selected ${estimate.totalItems} item(s) · ~${estimate.estimatedMonthlyKwhMin}–${estimate.estimatedMonthlyKwhMax} kWh/month`
                : 'Compare your actual home or shop appliances against an estimated bill'}
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="h-5 w-5 shrink-0 text-ink-secondary" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <ChevronDown className="h-5 w-5 shrink-0 text-ink-secondary" strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>

      {isOpen ? (
        <div className="border-t border-border-hairline p-4 space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {APPLIANCE_CATALOG.map((spec) => {
              const count = quantityMap.get(spec.id) ?? 0;
              return (
                <div
                  key={spec.id}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-[10px] border bg-surface p-3',
                    count > 0 ? 'border-civic-600 bg-civic-100/35' : 'border-border-hairline',
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink-primary">{spec.label}</p>
                    <p className="bw-num text-xs text-ink-muted">
                      ~{spec.typicalWattage}W · {spec.monthlyKwhMin}–{spec.monthlyKwhMax} kWh/mo
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(spec.id, -1)}
                      disabled={count === 0}
                      aria-label={`Remove one ${spec.label}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-border-control bg-surface text-ink-primary transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <span
                      aria-live="polite"
                      className="bw-num w-7 text-center text-sm font-semibold text-ink-primary"
                    >
                      {count}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(spec.id, 1)}
                      aria-label={`Add one ${spec.label}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-civic-600 bg-civic-100 text-civic-700 transition-colors hover:bg-civic-200"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-border-hairline bg-surface-subtle px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-ink-secondary">
              Estimated realistic monthly load:
            </span>
            <span className="bw-num text-sm font-semibold text-civic-700">
              {estimate.totalItems > 0
                ? `~${estimate.estimatedMonthlyKwhMin}–${estimate.estimatedMonthlyKwhMax} kWh / month`
                : '0 kWh (no appliances selected)'}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
