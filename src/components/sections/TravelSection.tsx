'use client';

import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';
import { SectionHeading } from '@/components/ui/primitives';
import { TRAVEL_URL, formatTravelDate, type TravelPost } from '@/lib/travelFeed';
import Image from 'next/image';

export function TravelSection({ posts }: { posts: TravelPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section className='border-t border-border section-spacing'>
      <div className='container px-6'>
        <Reveal>
          <div className='mb-10 flex items-end justify-between gap-4'>
            <SectionHeading
              title='From the road'
              subtitle='The latest days from my travel archive.'
            />
            <a
              href={TRAVEL_URL}
              target='_blank'
              rel='noopener noreferrer'
              className='group inline-flex min-h-6 shrink-0 items-center gap-2 text-sm font-medium text-cream-muted transition-colors hover:text-cream'
            >
              Travel archive
              <span aria-hidden='true'>↗</span>
              <span className='sr-only'>(opens in a new tab)</span>
            </a>
          </div>
        </Reveal>

        <Stagger className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {posts.map(post => (
            <StaggerItem key={post.url} className='h-full'>
              <a
                href={post.url}
                target='_blank'
                rel='noopener noreferrer'
                className='group block h-full overflow-hidden rounded-2xl border border-border bg-surface transition-[border-color] duration-300 [@media(hover:hover)_and_(pointer:fine)]:hover:border-cream/20'
              >
                <div className='relative aspect-[3/2] overflow-hidden bg-surface-elevated'>
                  {post.image && (
                    <Image
                      src={post.image}
                      alt=''
                      fill
                      sizes='(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
                      className='object-cover transition-transform duration-500 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]'
                    />
                  )}
                </div>
                <div className='space-y-1 p-5'>
                  <time dateTime={post.date} className='text-xs text-cream-muted'>
                    {formatTravelDate(post.date)}
                  </time>
                  <h3 className='text-base font-medium text-cream line-clamp-2'>{post.title}</h3>
                  <span className='sr-only'>(opens in a new tab)</span>
                </div>
              </a>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
