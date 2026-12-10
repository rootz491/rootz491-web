import { getAllProjectSlugs, getProjectBySlug } from '@/lib/content';
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og';

export const alt = 'Project by Karan Sharma';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return getAllProjectSlugs().map(slug => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  return renderOgImage({
    title: project?.title ?? 'Project',
    subtitle: project?.summary,
    chips: project?.stack.slice(0, 6),
  });
}
