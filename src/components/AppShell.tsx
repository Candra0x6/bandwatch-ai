'use client';

import { Activity, Camera, Check, FileText, Lock, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/client/cn';
import { ArcheBadge } from './ArchePrimitives';

export type WorkspaceStep = 'landing' | 'bill' | 'verdict' | 'supply' | 'escalate';

interface StepItem {
  readonly id: Exclude<WorkspaceStep, 'landing'>;
  readonly number: number;
  readonly label: string;
  readonly shortLabel: string;
  readonly fullTitle: string;
}

const FLOW_STEPS: readonly StepItem[] = [
  { id: 'bill', number: 1, label: 'Scan Bill', shortLabel: 'Bill', fullTitle: 'Scan & Review Bill' },
  { id: 'verdict', number: 2, label: 'Verdict', shortLabel: 'Verdict', fullTitle: 'Audit Verdict' },
  { id: 'supply', number: 3, label: '20h Supply', shortLabel: '20h', fullTitle: '20h Band A Supply' },
  { id: 'escalate', number: 4, label: 'Escalate', shortLabel: 'File', fullTitle: 'Official Complaint' },
] as const;

export interface AppShellProps {
  readonly activeStep: WorkspaceStep;
  readonly hasVerdict: boolean;
  readonly onResetHome: () => void;
  readonly onNavigateStep: (step: Exclude<WorkspaceStep, 'landing'>) => void;
  readonly children: ReactNode;
}

function StepIcon({ id }: { readonly id: StepItem['id'] }) {
  switch (id) {
    case 'bill':
      return <Camera className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
    case 'verdict':
      return <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
    case 'supply':
      return <Activity className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
    case 'escalate':
      return <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
  }
}

function BandWatchEmblem() {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center bg-arche-ink text-white"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="h-4 w-4">
        <rect x="1.5" y="9.5" width="3" height="5" className="fill-white/55" />
        <rect x="6.5" y="6" width="3" height="8.5" className="fill-white/80" />
        <rect x="11.5" y="2.5" width="3" height="12" className="fill-white" />
        <line
          x1="1"
          y1="5"
          x2="15"
          y2="5"
          strokeWidth="1.25"
          strokeDasharray="2 1.5"
          className="stroke-arche-accent"
        />
      </svg>
    </span>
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

  return (
    <div className="min-h-dvh flex flex-col bg-arche-bg text-arche-ink overflow-x-clip">
      <header className="sticky top-0 z-40 w-full bg-arche-bg/92 backdrop-blur-[6px]">
        <div className="arche-rails mx-auto flex min-h-[64px] w-full max-w-[1440px] items-center justify-between gap-3 border-b border-dashed border-arche-line px-4 py-2 sm:px-6 lg:px-[30px]">
          <button
            type="button"
            onClick={onResetHome}
            className="inline-flex min-h-[44px] items-center gap-2.5 pr-2 text-left transition-colors hover:text-arche-accent"
            aria-label="BandWatch AI — Return to home"
          >
            <BandWatchEmblem />
            <span className="arche-logo text-[18px] text-arche-ink uppercase sm:text-[21px]">
              BANDWATCH <span className="text-arche-accent">AI</span>
            </span>
          </button>

          <nav aria-label="Audit progress" className="hidden items-center gap-1 md:flex">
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
                    'arche-mono inline-flex min-h-[44px] items-center gap-2 border px-3 text-xs font-medium tracking-[0.04em] uppercase transition-colors',
                    isCurrent && 'border-arche-accent bg-arche-accent text-white',
                    !isCurrent &&
                      !isDisabled &&
                      'border-transparent text-arche-ink-70 hover:border-dashed hover:border-arche-line hover:bg-app-wash hover:text-arche-ink',
                    isDisabled && 'cursor-not-allowed border-transparent text-app-faint opacity-40',
                  )}
                >
                  <span
                    className={cn(
                      'bw-num inline-flex h-5 w-5 items-center justify-center border text-[10px] font-semibold',
                      isCurrent && 'border-white/50 bg-white/15 text-white',
                      isCompleted && !isCurrent && 'border-arche-accent bg-app-wash text-arche-accent',
                      !isCurrent && !isCompleted && 'border-arche-line text-app-muted',
                    )}
                  >
                    {isCompleted && !isCurrent ? (
                      <Check className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                    ) : (
                      `0${step.number}`
                    )}
                  </span>
                  <StepIcon id={step.id} />
                  <span>{step.label}</span>
                </button>
              );
            })}
          </nav>

          <ArcheBadge tone="accent" className="py-1.5">
            <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>No Login</span>
          </ArcheBadge>
        </div>

        <nav
          aria-label="Quick navigation"
          className="arche-rails mx-auto max-w-[1440px] border-b border-dashed border-arche-line bg-arche-surface px-3 py-1.5 md:hidden"
        >
          <div className="grid grid-cols-4 gap-1.5">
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
                    'arche-mono inline-flex min-h-[44px] flex-col items-center justify-center gap-0.5 border px-1 text-[10px] font-semibold tracking-[0.04em] uppercase transition-colors',
                    isCurrent && 'border-arche-accent bg-arche-accent text-white',
                    !isCurrent &&
                      !isDisabled &&
                      'border-dashed border-arche-line bg-arche-bg text-arche-ink hover:bg-app-wash',
                    isDisabled &&
                      'cursor-not-allowed border-dashed border-app-hair bg-arche-bg text-app-faint opacity-40',
                  )}
                >
                  <StepIcon id={step.id} />
                  <span className="truncate">{step.shortLabel}</span>
                </button>
              );
            })}
          </div>
          {activeStepIndex >= 0 ? (
            <div className="mt-1.5 grid grid-cols-4 gap-1.5" aria-hidden="true">
              {FLOW_STEPS.map((step, index) => (
                <div
                  key={step.id}
                  className={cn(
                    'h-[2px]',
                    index <= activeStepIndex ? 'bg-arche-accent' : 'bg-arche-line/35',
                  )}
                />
              ))}
            </div>
          ) : null}
        </nav>
      </header>

      <main
        id="main-content"
        className="arche-rails mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 md:py-8 lg:px-[30px]"
      >
        {children}
      </main>

      <footer className="arche-rails mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-[30px]">
        <div className="arche-mono flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-dashed border-arche-line py-4 text-[11px] tracking-[0.05em] text-app-faint uppercase">
          <span>BANDWATCH AI · NERC MYTO</span>
          <span>17 SERCs + NERC · ZERO STORAGE</span>
        </div>
      </footer>
    </div>
  );
}
