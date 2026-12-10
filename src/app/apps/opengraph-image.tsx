import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og';
import { getApps } from '@/lib/content';

export const alt = 'Apps by Karan Sharma';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  const a = getApps();
  return renderOgImage({ title: a.title, subtitle: a.subtitle, chips: a.items.slice(0, 4).map(i => i.name) });
}
