import { AppsSection } from '@/components/sections/AppsSection';
import { getApps } from '@/lib/content';
import { generateMetadata } from '@/lib/seo';

export const metadata = generateMetadata({
  title: 'Apps',
  description: getApps().subtitle,
  path: '/apps',
});

export default function AppsPage() {
  return (
    <div className='pt-8'>
      <AppsSection headingAs='h1' />
    </div>
  );
}
