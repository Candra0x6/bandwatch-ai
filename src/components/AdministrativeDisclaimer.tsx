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
        'bg-surface-slate border border-border-hairline border-l-4 border-l-border-strong rounded-[10px] p-3.5 text-xs leading-relaxed text-ink-secondary',
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <Scale
          className="mt-0.5 h-4 w-4 shrink-0 text-border-strong"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <p>{ADMINISTRATIVE_DISCLAIMER}</p>
      </div>
    </aside>
  );
}
