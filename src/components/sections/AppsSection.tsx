'use client';

import { AppCard } from '@/components/apps/AppCard';
import {
  APP_STATUS_REVALIDATE_SECONDS,
  healthSummaryText,
  summarizeHealth,
  type AppHealth,
} from '@/lib/appStatus';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';
import { SectionHeading, SectionLink } from '@/components/ui/primitives';
import { getAppCategories, getApps } from '@/lib/content';
import { cardHeadingFor } from '@/lib/headings';

const PREVIEW_COUNT = 4;

export function AppsSection({
  preview = false,
  headingAs = 'h2',
  health,
}: {
  preview?: boolean;
  headingAs?: 'h1' | 'h2';
  /** Live status by app slug, from getAppHealth on the server. */
  health?: Record<string, AppHealth>;
}) {
  const apps = getApps();
  const CardHeading = cardHeadingFor(headingAs);

  if (preview) {
    const featured = apps.items
      .filter(a => a.category !== 'Client work')
      .slice(0, PREVIEW_COUNT);

    return (
      <section className='border-t border-border section-spacing'>
        <div className='container px-6'>
          <Reveal>
            <div className='mb-10 flex items-end justify-between gap-4'>
              <SectionHeading as={headingAs} title={apps.title} subtitle={apps.subtitle} />
              <SectionLink href='/apps' label='See all apps' />
            </div>
          </Reveal>
          <Stagger className='grid gap-6 md:grid-cols-2 lg:grid-cols-4'>
            {featured.map(app => (
              <StaggerItem key={app.slug} className='h-full'>
                <AppCard
                  app={app}
                  as={CardHeading}
                  health={health?.[app.slug]}
                  bannerSizes='(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 300px'
                />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    );
  }

  const categories = getAppCategories();

  return (
    <section className='section-spacing'>
      <div className='container px-6'>
        <Reveal>
          <SectionHeading
            as={headingAs}
            title={apps.title}
            subtitle={apps.subtitle}
            className={health ? 'mb-6' : 'mb-12'}
          />
          {health && <HealthSummary slugs={apps.items.map(a => a.slug)} health={health} />}
        </Reveal>
        <div className='space-y-14'>
          {categories.map(category => (
            <div key={category} className='space-y-6'>
              <Reveal>
                <h2 className='text-xs font-medium uppercase tracking-wider text-cream-muted'>
                  {category}
                </h2>
              </Reveal>
              <Stagger className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
                {apps.items
                  .filter(a => a.category === category)
                  .map(app => (
                    <StaggerItem key={app.slug} className='h-full'>
                      <AppCard app={app} as='h3' health={health?.[app.slug]} />
                    </StaggerItem>
                  ))}
              </Stagger>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HealthSummary({
  slugs,
  health,
}: {
  slugs: string[];
  health: Record<string, AppHealth>;
}) {
  const summary = summarizeHealth(slugs, health);
  const allUp = summary.up === summary.total;
  const minutes = Math.round(APP_STATUS_REVALIDATE_SECONDS / 60);

  return (
    <p className='mb-12 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-border bg-surface px-4 py-2 text-sm text-cream-muted'>
      <span
        aria-hidden='true'
        className={allUp ? 'size-2 rounded-full bg-emerald-400' : 'size-2 rounded-full bg-cream-muted'}
      />
      <span className='text-cream'>{healthSummaryText(summary)}</span>
      <span>· checked every {minutes} minutes</span>
    </p>
  );
}
