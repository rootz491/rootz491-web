import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og';
import { getHire } from '@/lib/content';

export const alt = 'Hire Karan Sharma';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  const h = getHire();
  return renderOgImage({ title: h.eyebrow, subtitle: h.headline, chips: ['Full-stack', 'Backend', 'DevOps', 'AI'] });
}
