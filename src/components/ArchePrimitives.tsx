import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/client/cn';

export type ArcheTone = 'accent' | 'white' | 'alert' | 'expired' | 'ok';

const SQUARE_CORNERS = [
  '-left-[2px] -top-[2px]',
  '-right-[2px] -top-[2px]',
  '-left-[2px] -bottom-[2px]',
  '-right-[2px] -bottom-[2px]',
] as const;

export interface ArcheSquareProps {
  readonly tone?: ArcheTone;
  readonly className?: string;
}

export function ArcheSquare({ tone = 'accent', className }: ArcheSquareProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('arche-sq', className)}
      data-tone={tone === 'accent' ? undefined : tone}
    >
      {SQUARE_CORNERS.map((corner) => (
        <span key={corner} className={cn('arche-x', corner)} />
      ))}
    </span>
  );
}

export function ArcheCross({ tone = 'accent', className }: ArcheSquareProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('arche-x relative! shrink-0', className)}
      data-tone={tone === 'accent' ? undefined : tone}
    />
  );
}

export interface ArcheEyebrowProps {
  readonly text: string;
  readonly tone?: ArcheTone;
  readonly className?: string;
}

export function ArcheEyebrow({ text, tone = 'accent', className }: ArcheEyebrowProps) {
  return (
    <p
      className={cn(
        'arche-mono inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.06em] uppercase sm:text-xs',
        tone === 'white' && 'text-white/90',
        tone === 'alert' && 'text-app-alert-ink',
        tone === 'expired' && 'text-app-expired-ink',
        tone === 'ok' && 'text-app-ok-ink',
        tone === 'accent' && 'text-arche-accent',
        className,
      )}
    >
      <ArcheCross tone={tone} />
      <span>{text}</span>
    </p>
  );
}

export type ArcheBadgeTone =
  | 'neutral'
  | 'accent'
  | 'solid'
  | 'alert'
  | 'expired'
  | 'ok'
  | 'live'
  | 'white';

const BADGE_TONES: Record<ArcheBadgeTone, string> = {
  neutral: 'border-dashed border-arche-line bg-arche-bg text-arche-ink-70',
  accent: 'border-arche-accent bg-app-wash text-arche-accent',
  solid: 'border-arche-accent bg-arche-accent text-white',
  alert: 'border-app-alert bg-app-alert-bg text-app-alert-ink',
  expired: 'border-app-expired bg-app-expired-bg text-app-expired-ink',
  ok: 'border-app-ok bg-app-ok-bg text-app-ok-ink',
  live: 'border-arche-accent bg-app-wash text-arche-accent',
  white: 'border-white/50 bg-white/10 text-white',
};

export interface ArcheBadgeProps {
  readonly tone?: ArcheBadgeTone;
  readonly children: ReactNode;
  readonly className?: string;
}

export function ArcheBadge({ tone = 'neutral', children, className }: ArcheBadgeProps) {
  return (
    <span
      className={cn(
        'arche-mono inline-flex shrink-0 items-center gap-1.5 border px-2 py-1 text-[11px] leading-none font-medium tracking-[0.05em] uppercase',
        BADGE_TONES[tone],
        className,
      )}
    >
      {tone === 'live' ? (
        <span aria-hidden="true" className="app-live h-1.5 w-1.5 rounded-full bg-arche-accent" />
      ) : null}
      {children}
    </span>
  );
}

export interface HourBlockMeterProps {
  readonly hours: number;
  readonly threshold?: number;
  readonly tone?: 'accent' | 'white' | 'alert' | 'ok';
  readonly className?: string;
}

const HOUR_SLOTS = Array.from({ length: 24 }, (_, idx) => idx);

export function HourBlockMeter({
  hours,
  threshold = 20,
  tone = 'accent',
  className,
}: HourBlockMeterProps) {
  const clamped = Math.max(0, Math.min(24, hours));
  const filledBlocks = Math.round(clamped);
  const thresholdPercent = (Math.max(0, Math.min(24, threshold)) / 24) * 100;

  return (
    <div aria-hidden="true" className={cn('relative pt-1 pb-1', className)}>
      <div className="flex h-4 w-full items-stretch gap-[2px]">
        {HOUR_SLOTS.map((slot) => {
          const isFilled = slot < filledBlocks;
          return (
            <span
              key={slot}
              className={cn(
                'flex-1',
                isFilled && tone === 'white' && 'bg-white',
                isFilled && tone === 'accent' && 'bg-arche-accent',
                isFilled && tone === 'alert' && 'bg-app-alert',
                isFilled && tone === 'ok' && 'bg-app-ok',
                !isFilled && tone === 'white' && 'border border-dashed border-white/35 bg-white/10',
                !isFilled &&
                  tone !== 'white' &&
                  'border border-dashed border-arche-line/60 bg-arche-bg',
              )}
            />
          );
        })}
      </div>
      <span
        style={{ left: `${thresholdPercent}%` }}
        className={cn(
          'pointer-events-none absolute top-0 bottom-0 w-[2px] -translate-x-1/2',
          tone === 'white' ? 'bg-white' : 'bg-arche-ink',
        )}
      />
    </div>
  );
}

export interface SplitBarSegment {
  readonly value: number;
  readonly tone: 'accent' | 'alert' | 'expired' | 'ok' | 'muted' | 'hatch';
  readonly label?: string;
}

export interface SplitComparisonBarProps {
  readonly segments: readonly SplitBarSegment[];
  readonly className?: string;
}

const SEGMENT_TONES: Record<SplitBarSegment['tone'], string> = {
  accent: 'bg-arche-accent',
  alert: 'bg-app-alert',
  expired: 'bg-app-expired',
  ok: 'bg-app-ok',
  muted: 'bg-app-hair',
  hatch: 'app-hatch border-l border-app-expired',
};

export function SplitComparisonBar({ segments, className }: SplitComparisonBarProps) {
  const total = segments.reduce((sum, seg) => sum + Math.max(0, seg.value), 0);
  if (total <= 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex h-3.5 w-full overflow-hidden border border-dashed border-arche-line bg-arche-bg',
        className,
      )}
    >
      {segments.map((seg, idx) => {
        const pct = (Math.max(0, seg.value) / total) * 100;
        if (pct <= 0) {
          return null;
        }
        return (
          <span
            key={`${seg.tone}-${idx}`}
            style={{ width: `${pct}%` }}
            className={cn('h-full', SEGMENT_TONES[seg.tone])}
          />
        );
      })}
    </div>
  );
}

export interface ArchePanelProps extends Omit<ComponentProps<'section'>, 'title'> {
  readonly eyebrow?: string;
  readonly title?: ReactNode;
  readonly titleId?: string;
  readonly description?: ReactNode;
  readonly aside?: ReactNode;
  readonly surface?: 'bg' | 'surface' | 'accent';
  readonly frameTone?: ArcheTone;
}

export function ArchePanel({
  eyebrow,
  title,
  titleId,
  description,
  aside,
  surface = 'surface',
  frameTone,
  className,
  children,
  ...rest
}: ArchePanelProps) {
  const isAccent = surface === 'accent';
  const resolvedTone: ArcheTone = frameTone ?? (isAccent ? 'white' : 'accent');

  return (
    <section
      className={cn(
        'relative flex min-w-0 flex-col p-4 sm:p-6',
        surface === 'bg' && 'bg-arche-bg text-arche-ink',
        surface === 'surface' && 'bg-arche-surface text-arche-ink',
        isAccent && 'bg-arche-accent text-white',
        className,
      )}
      {...rest}
    >
      <ArcheSquare tone={resolvedTone} className="pointer-events-none" />
      {eyebrow || title || description || aside ? (
        <header className="relative mb-4 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0 space-y-1.5">
            {eyebrow ? <ArcheEyebrow text={eyebrow} tone={resolvedTone} /> : null}
            {title ? (
              <h2
                id={titleId}
                className={cn(
                  'font-serif text-[1.625rem] leading-[1.08] font-normal tracking-[-0.02em] text-balance sm:text-[2rem]',
                  isAccent ? 'text-white' : 'text-arche-ink',
                )}
              >
                {title}
              </h2>
            ) : null}
            {description ? (
              <p
                className={cn(
                  'arche-mono max-w-[64ch] text-xs leading-relaxed',
                  isAccent ? 'text-white/85' : 'text-app-muted',
                )}
              >
                {description}
              </p>
            ) : null}
          </div>
          {aside ? <div className="relative shrink-0">{aside}</div> : null}
        </header>
      ) : null}
      <div className="relative flex min-w-0 flex-1 flex-col">{children}</div>
    </section>
  );
}
