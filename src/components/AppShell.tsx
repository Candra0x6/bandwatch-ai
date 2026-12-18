'use client';

import { Check, Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/client/cn';

export type WorkspaceStep = 'landing' | 'bill' | 'verdict' | 'supply' | 'escalate';

interface StepItem {
  readonly id: Exclude<WorkspaceStep, 'landing'>;
  readonly number: number;
  readonly label: string;
  readonly fullTitle: string;
}

const FLOW_STEPS: readonly StepItem[] = [
  { id: 'bill', number: 1, label: 'Bill', fullTitle: 'Scan & Review Bill' },
  { id: 'verdict', number: 2, label: 'Verdict', fullTitle: 'Audit Verdict' },
  { id: 'supply', number: 3, label: '20h Supply', fullTitle: '20h Band A Supply' },
  { id: 'escalate', number: 4, label: 'Escalate', fullTitle: 'Official Complaint' },
] as const;

export interface AppShellProps {
  readonly activeStep: WorkspaceStep;
  readonly hasVerdict: boolean;
  readonly onResetHome: () => void;
  readonly onNavigateStep: (step: Exclude<WorkspaceStep, 'landing'>) => void;
  readonly children: ReactNode;
}

function BandWatchEmblem() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-6 w-6 shrink-0"
    >
      <rect
        x="1.5"
        y="1.5"
        width="21"
        height="21"
        rx="5"
        className="fill-civic-600"
      />
      <rect x="5.5" y="13.5" width="3" height="5" rx="1" className="fill-civic-100" />
      <rect x="10.5" y="9.5" width="3" height="9" rx="1" className="fill-civic-200" />
      <rect x="15.5" y="5.5" width="3" height="13" rx="1" className="fill-surface" />
      <line
        x1="4.5"
        y1="8"
        x2="19.5"
        y2="8"
        strokeWidth="1.25"
        strokeDasharray="2 1.5"
        className="stroke-naira-border"
      />
    </svg>
  );
}

export function AppShell({
  activeStep,
  hasVerdict,
  onResetHome,
  onNavigateStep,
  children,
}: AppShellProps) {
  const activeStepIndex = FLOW_STEPS.findIndex((step) => step.id === activeStep);
  const currentStepItem = activeStepIndex >= 0 ? FLOW_STEPS[activeStepIndex] : null;

  return (
    <div className="min-h-dvh flex flex-col bg-canvas text-ink-primary">
      <header className="sticky top-0 z-40 border-b border-border-hairline bg-canvas/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 md:h-16 md:px-8">
          <button
            type="button"
            onClick={onResetHome}
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[10px] pr-2 text-left transition-colors hover:text-civic-700"
            aria-label="BandWatch AI — Return to home"
          >
            <BandWatchEmblem />
            <span className="font-display text-base font-extrabold tracking-tight text-ink-primary sm:text-lg">
              BandWatch <span className="text-civic-600">AI</span>
            </span>
          </button>

          {activeStep !== 'landing' ? (
            <nav
              aria-label="Audit progress"
              className="hidden items-center gap-1.5 md:flex"
            >
              {FLOW_STEPS.map((step, index) => {
                const isCurrent = step.id === activeStep;
                const isCompleted = activeStepIndex > index;
                const isDisabled = (step.id === 'verdict' || step.id === 'escalate') && !hasVerdict;

                return (
                  <button
                    key={step.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => onNavigateStep(step.id)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={cn(
                      'inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors',
                      isCurrent && 'bg-civic-600 text-white',
                      !isCurrent &&
                        !isDisabled &&
                        'text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary',
                      isDisabled && 'cursor-not-allowed text-ink-muted opacity-55',
                    )}
                  >
                    <span
                      className={cn(
                        'bw-num inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold',
                        isCurrent && 'bg-civic-700 text-white',
                        isCompleted && !isCurrent && 'bg-civic-100 text-civic-700',
                        !isCurrent && !isCompleted && 'bg-surface-subtle text-ink-secondary',
                      )}
                    >
                      {isCompleted && !isCurrent ? (
                        <Check className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                      ) : (
                        step.number
                      )}
                    </span>
                    <span>{step.label}</span>
                  </button>
                );
              })}
            </nav>
          ) : null}

          <div className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-civic-200 bg-civic-100 px-3 py-1 text-xs font-semibold text-civic-700">
            <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="sm:hidden">No Login</span>
            <span className="hidden sm:inline">No Login · Private</span>
          </div>
        </div>

        {activeStep !== 'landing' && currentStepItem ? (
          <div className="border-t border-border-hairline bg-surface px-4 py-2 md:hidden">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="min-w-0 truncate font-semibold text-ink-primary">
                Step {currentStepItem.number} of 4 · {currentStepItem.label}
              </span>
              <div className="flex shrink-0 items-center gap-1.5">
                {FLOW_STEPS.map((step) => {
                  const isDisabled =
                    (step.id === 'verdict' || step.id === 'escalate') && !hasVerdict;
                  const isCurrent = step.id === activeStep;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => onNavigateStep(step.id)}
                      aria-label={`Go to step ${step.number}: ${step.fullTitle}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={cn(
                        'bw-num inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-xs font-semibold transition-colors',
                        isCurrent && 'bg-civic-600 text-white',
                        !isCurrent && !isDisabled && 'bg-surface-subtle text-ink-secondary',
                        isDisabled && 'bg-surface-subtle text-ink-muted opacity-45',
                      )}
                    >
                      {step.number}
                    </button>
                  );
                })}
              </div>
            </div>
            <div
              className="mt-2 grid grid-cols-4 gap-1.5"
              aria-hidden="true"
            >
              {FLOW_STEPS.map((step, index) => (
                <div
                  key={step.id}
                  className={cn(
                    'h-1 rounded-full',
                    index <= activeStepIndex ? 'bg-civic-600' : 'bg-border-hairline',
                  )}
                />
              ))}
            </div>
          </div>
        ) : null}
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-10"
      >
        {children}
      </main>
    </div>
  );
}
