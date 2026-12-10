import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og';
import { getAbout } from '@/lib/content';

export const alt = 'About Karan Sharma';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  const a = getAbout();
  return renderOgImage({ title: a.title, subtitle: a.intro, chips: a.location ? [a.location] : [] });
}
