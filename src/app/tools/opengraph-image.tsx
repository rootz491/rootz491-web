import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og';
import { getTools } from '@/lib/content';

export const alt = 'Tools by Karan Sharma';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  const t = getTools();
  return renderOgImage({ title: t.title, subtitle: t.subtitle, chips: t.items.slice(0, 4).map(i => i.name) });
}
