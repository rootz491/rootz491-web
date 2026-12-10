'use client';

import { AppCard } from '@/components/apps/AppCard';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';
import { SectionHeading, SectionLink } from '@/components/ui/primitives';
import { getAppCategories, getApps } from '@/lib/content';
import { cardHeadingFor } from '@/lib/headings';

const PREVIEW_COUNT = 4;

export function AppsSection({
  preview = false,
  headingAs = 'h2',
}: {
  preview?: boolean;
  headingAs?: 'h1' | 'h2';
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
                <AppCard app={app} as={CardHeading} />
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
            className='mb-12'
          />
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
                      <AppCard app={app} as='h3' />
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
