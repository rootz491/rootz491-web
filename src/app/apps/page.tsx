import { AppsSection } from '@/components/sections/AppsSection';
import { getAppHealth } from '@/lib/appStatus.server';
import { getApps } from '@/lib/content';
import { generateMetadata } from '@/lib/seo';

export const metadata = generateMetadata({
  title: 'Apps',
  description: getApps().subtitle,
  path: '/apps',
});

// Next.js requires a literal here. Keep it equal to APP_STATUS_REVALIDATE_SECONDS.
export const revalidate = 300;

export default async function AppsPage() {
  const health = await getAppHealth(getApps().items);

  return (
    <div className='pt-8'>
      <AppsSection headingAs='h1' health={health} />
    </div>
  );
}
