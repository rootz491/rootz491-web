import { APP_HEALTH_LABEL, type AppHealth } from '@/lib/appStatus';
import { cn } from '@/lib/utils';

const DOT: Record<AppHealth['state'], string> = {
  up: 'bg-emerald-400',
  down: 'bg-red-400',
  unknown: 'bg-cream-muted',
};

/** A small status dot with its label; the time of the check is in the title. */
export function AppHealthDot({ health, className }: { health: AppHealth; className?: string }) {
  const label = APP_HEALTH_LABEL[health.state];
  const checked = new Date(health.checkedAt);
  const title = Number.isNaN(checked.getTime())
    ? label
    : `${label} · checked ${checked.toISOString().slice(11, 16)} UTC`;

  return (
    <p
      className={cn('inline-flex items-center gap-1.5 text-xs text-cream-muted', className)}
      title={title}
      data-health={health.state}
    >
      <span aria-hidden='true' className={cn('size-1.5 rounded-full', DOT[health.state])} />
      {label}
    </p>
  );
}
