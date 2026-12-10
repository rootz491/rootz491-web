import { SocialIcon } from '@/components/icons/SocialIcon';
import { NewsletterCTA } from '@/components/newsletter/NewsletterCTA';
import { getApps, getContact, getSite } from '@/lib/content';
import Link from 'next/link';

const linkClass =
  'inline-flex py-0.5 text-sm text-cream-muted transition-colors hover:text-cream';

export function Footer() {
  const site = getSite();
  const contact = getContact();
  const apps = getApps().items.filter(app => app.category !== 'Client work');
  const year = new Date().getFullYear();

  return (
    <footer className='border-t border-border bg-surface'>
      <div className='container px-6 py-12'>
        <div className='grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]'>
          <div className='space-y-4'>
            <div className='space-y-2'>
              <p className='text-lg font-black text-cream'>{site.brand.name}</p>
              <p className='text-sm text-cream-muted'>{site.brand.tagline}</p>
            </div>
            <div className='flex gap-3'>
              {contact.social
                .filter(s => s.url)
                .map(social => (
                  <a
                    key={social.platform}
                    href={social.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label={social.label}
                    className='flex h-11 w-11 items-center justify-center rounded-full border border-border text-cream-muted transition-all hover:border-cream/30 hover:text-cream hover:scale-110 motion-reduce:hover:scale-100'
                  >
                    <SocialIcon platform={social.platform} className='h-4 w-4' />
                  </a>
                ))}
            </div>
          </div>

          <nav aria-label='Footer navigation'>
            <p className='mb-3 text-sm font-semibold text-cream'>Site</p>
            <ul className='flex flex-col'>
              {site.nav.links.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label='Footer apps'>
            <p className='mb-3 text-sm font-semibold text-cream'>Apps</p>
            <ul className='flex flex-col'>
              {apps.map(app => (
                <li key={app.slug}>
                  <a
                    href={app.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    className={linkClass}
                  >
                    {app.name}
                  </a>
                </li>
              ))}
              <li>
                <Link href='/apps' className={linkClass}>
                  All apps
                </Link>
              </li>
            </ul>
          </nav>

          <NewsletterCTA variant='compact' />
        </div>

        <p className='mt-10 border-t border-border pt-6 text-sm text-cream-muted'>
          © {year} {site.brand.name}. {site.footer.note}
        </p>
      </div>
    </footer>
  );
}
