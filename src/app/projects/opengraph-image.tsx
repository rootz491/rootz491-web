import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og';
import { getProjects } from '@/lib/content';

export const alt = 'Projects by Karan Sharma';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  const p = getProjects();
  return renderOgImage({
    title: p.title,
    subtitle: p.subtitle,
    chips: p.items.slice(0, 4).map(i => i.title),
  });
}
