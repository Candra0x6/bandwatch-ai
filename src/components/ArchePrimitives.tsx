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
        'arche-mono inline-flex items-center gap-2 text-xs font-medium tracking-[0.06em] uppercase',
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
        'relative flex min-w-0 flex-col p-5 sm:p-6',
        surface === 'bg' && 'bg-arche-bg text-arche-ink',
        surface === 'surface' && 'bg-arche-surface text-arche-ink',
        isAccent && 'bg-arche-accent text-white',
        className,
      )}
      {...rest}
    >
      <ArcheSquare tone={resolvedTone} className="pointer-events-none" />
      {eyebrow || title || description || aside ? (
        <header className="relative mb-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0 space-y-2">
            {eyebrow ? <ArcheEyebrow text={eyebrow} tone={resolvedTone} /> : null}
            {title ? (
              <h2
                id={titleId}
                className={cn(
                  'font-serif text-[1.75rem] leading-[1.08] font-normal tracking-[-0.02em] text-balance sm:text-[2.125rem]',
                  isAccent ? 'text-white' : 'text-arche-ink',
                )}
              >
                {title}
              </h2>
            ) : null}
            {description ? (
              <p
                className={cn(
                  'arche-mono max-w-[68ch] text-xs leading-relaxed sm:text-[13px]',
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
