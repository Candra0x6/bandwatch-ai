import { ChevronDown, Scale } from 'lucide-react';
import { ADMINISTRATIVE_DISCLAIMER } from '@/lib/domain';
import { cn } from '@/lib/client/cn';

export interface AdministrativeDisclaimerProps {
  readonly className?: string;
}

export function AdministrativeDisclaimer({ className }: AdministrativeDisclaimerProps) {
  return (
    <aside
      aria-label="Administrative Support Notice"
      className={cn(
        'arche-mono border border-dashed border-arche-line border-l-4 border-l-arche-ink bg-arche-surface text-xs text-app-muted',
        className,
      )}
    >
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 select-none">
          <span className="flex min-w-0 items-center gap-2">
            <Scale
              className="h-3.5 w-3.5 shrink-0 text-arche-accent"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="truncate font-semibold text-arche-ink">
              Administrative Support Notice:
            </span>
            <span className="hidden truncate text-app-faint sm:inline">
              NERC calculation worksheet · Not legal representation
            </span>
          </span>
          <ChevronDown
            className="h-4 w-4 shrink-0 text-app-faint transition-transform group-open:rotate-180"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </summary>
        <p className="border-t border-dashed border-arche-line px-3.5 py-2.5 leading-relaxed text-app-muted">
          {ADMINISTRATIVE_DISCLAIMER}
        </p>
      </details>
    </aside>
  );
}
