import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og';
import { getSite } from '@/lib/content';

export const alt = 'Karan Sharma (rootz491) — Backend-focused full-stack engineer';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  const { brand } = getSite();
  return renderOgImage({
    title: brand.name,
    subtitle: brand.tagline,
    chips: ['Backend', 'Next.js', 'TypeScript', 'Cloudflare Workers'],
  });
}
