import { Button } from '@/components/ui/primitives';
import { getSite } from '@/lib/content';
import { cn } from '@/lib/utils';

export function NewsletterCTA({
  variant = 'card',
  className,
}: {
  variant?: 'card' | 'compact';
  className?: string;
}) {
  const { newsletter } = getSite();

  if (variant === 'compact') {
    return (
      <div className={cn('space-y-3', className)}>
        <p className='text-sm font-semibold text-cream'>{newsletter.heading}</p>
        <p className='text-sm text-cream-muted'>{newsletter.pitch}</p>
        <Button href={newsletter.href} className='px-5 py-2'>
          {newsletter.cta}
        </Button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 md:flex-row md:items-center md:justify-between md:p-8',
        className
      )}
    >
      <div className='space-y-2'>
        <h2 className='text-xl font-semibold text-cream'>{newsletter.heading}</h2>
        <p className='max-w-xl text-base text-cream-muted'>{newsletter.pitch}</p>
      </div>
      <Button href={newsletter.href} className='shrink-0 self-start md:self-auto'>
        {newsletter.cta}
      </Button>
    </div>
  );
}
