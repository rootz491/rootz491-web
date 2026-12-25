import { AppHealthDot } from '@/components/apps/AppHealthDot';
import type { AppHealth } from '@/lib/appStatus';
import { toolHost } from '@/lib/tools';
import type { App } from '@/lib/content/types';
import Image from 'next/image';
import Link from 'next/link';

const linkClass =
  'inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors';

export function AppCard({
  app,
  as: Heading = 'h3',
  health,
  bannerSizes = '(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 400px',
}: {
  app: App;
  as?: 'h2' | 'h3';
  health?: AppHealth;
  /** `sizes` for the banner; override when the card sits in a narrower grid. */
  bannerSizes?: string;
}) {
  const host = toolHost(app.url);

  return (
    <article className='flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-[border-color] duration-300 hover:border-cream/20'>
      {/* Same destination as the Visit link below, so it is hidden from keyboard and screen readers. */}
      <a
        href={app.url}
        target='_blank'
        rel='noopener noreferrer'
        tabIndex={-1}
        aria-hidden='true'
        className='relative block aspect-video shrink-0 overflow-hidden border-b border-border bg-surface-elevated'
      >
        <Image
          src={app.banner}
          alt=''
          fill
          sizes={bannerSizes}
          className='object-cover transition-transform duration-300 ease-out pointer-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:pointer-hover:scale-100'
        />
      </a>

      <div className='flex flex-1 flex-col gap-4 p-6'>
        <div className='space-y-1'>
          <div className='flex items-start justify-between gap-3'>
            <Heading className='text-h3 text-cream'>{app.name}</Heading>
            <span
              className={
                app.status === 'live'
                  ? 'shrink-0 rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-cream'
                  : 'shrink-0 rounded-full border border-dashed border-border px-2.5 py-0.5 text-xs font-medium text-cream-muted'
              }
            >
              {app.status === 'live' ? 'Live' : 'Beta'}
            </span>
          </div>
          <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
            <p className='font-mono text-xs text-cream-muted'>{host}</p>
            {health && <AppHealthDot health={health} />}
          </div>
        </div>

        <p className='text-sm font-medium text-cream'>{app.tagline}</p>
        <p className='text-sm leading-relaxed text-cream-muted'>{app.description}</p>

        {app.platform.length > 0 && (
          <ul aria-label='Platform' className='flex flex-wrap gap-2'>
            {app.platform.map(p => (
              <li
                key={p}
                className='rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 text-xs font-medium text-cream'
              >
                {p}
              </li>
            ))}
          </ul>
        )}

        <p className='text-xs text-cream-muted'>{app.stack.join(' · ')}</p>

        <div className='mt-auto -mx-3 flex flex-wrap items-center gap-1 pt-2'>
          <a
            href={app.url}
            target='_blank'
            rel='noopener noreferrer'
            aria-label={`Visit ${app.name} (opens in a new tab)`}
            className={`${linkClass} text-cream hover:bg-surface-elevated`}
          >
            Visit <span aria-hidden='true'>↗</span>
          </a>
          {app.githubUrl && (
            <a
              href={app.githubUrl}
              target='_blank'
              rel='noopener noreferrer'
              aria-label={`${app.name} source on GitHub (opens in a new tab)`}
              className={`${linkClass} text-cream-muted hover:text-cream`}
            >
              Source
            </a>
          )}
          {app.caseStudyHref && (
            <Link
              href={app.caseStudyHref}
              className={`${linkClass} text-cream-muted hover:text-cream`}
            >
              Case study
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
