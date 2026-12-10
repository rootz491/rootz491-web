import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og';
import { getBlogs } from '@/lib/content';

export const alt = 'Writing by Karan Sharma';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  const b = getBlogs();
  return renderOgImage({ title: 'Blog', subtitle: b.subtitle, chips: b.platforms.slice(0, 4).map(p => p.name) });
}
