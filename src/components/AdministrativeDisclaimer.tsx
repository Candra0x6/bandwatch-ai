import { Scale } from 'lucide-react';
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
        'arche-mono border border-dashed border-arche-line border-l-4 border-l-arche-ink bg-arche-surface p-4 text-xs leading-relaxed text-app-muted',
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <Scale
          className="mt-0.5 h-4 w-4 shrink-0 text-arche-accent"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <p>{ADMINISTRATIVE_DISCLAIMER}</p>
      </div>
    </aside>
  );
}
