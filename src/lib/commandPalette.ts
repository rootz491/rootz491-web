export type PaletteGroup = 'Pages' | 'Projects' | 'Apps' | 'Tools' | 'Actions';

export type PaletteAction = 'copy-email' | 'download' | 'link';

export type PaletteItem = {
  id: string;
  group: PaletteGroup;
  title: string;
  subtitle?: string;
  keywords?: string;
  href?: string;
  external?: boolean;
  download?: boolean;
  action?: PaletteAction;
  value?: string;
};

export type PaletteSource = {
  nav: { label: string; href: string }[];
  resume: { label: string; href: string };
  projects: {
    slug: string;
    title: string;
    summary?: string;
    stack?: string[];
  }[];
  apps: {
    slug: string;
    name: string;
    url: string;
    tagline?: string;
    category?: string;
    stack?: string[];
  }[];
  tools: {
    slug: string;
    name: string;
    url?: string;
    description?: string;
    category?: string;
  }[];
  email: string;
  newsletterHref: string;
};

export const GROUP_ORDER: PaletteGroup[] = [
  'Pages',
  'Projects',
  'Apps',
  'Tools',
  'Actions',
];

export const GROUP_LIMITS: Record<PaletteGroup, number> = {
  Pages: 8,
  Projects: 6,
  Apps: 6,
  Tools: 8,
  Actions: 4,
};

export const EMPTY_QUERY_GROUPS: PaletteGroup[] = ['Pages', 'Actions', 'Apps'];
const EMPTY_LIMITS: Partial<Record<PaletteGroup, number>> = {
  Pages: 8,
  Actions: 4,
  Apps: 4,
};

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href.trim()) || href.trim().startsWith('//');
}

export function buildPaletteItems(src: PaletteSource): PaletteItem[] {
  const items: PaletteItem[] = [];

  for (const link of src.nav) {
    items.push({
      id: `page:${link.href}`,
      group: 'Pages',
      title: link.label,
      subtitle: link.href,
      href: link.href,
      external: isExternal(link.href),
    });
  }

  for (const p of src.projects) {
    items.push({
      id: `project:${p.slug}`,
      group: 'Projects',
      title: p.title,
      subtitle: p.summary,
      keywords: (p.stack ?? []).join(' '),
      href: `/projects/${p.slug}`,
    });
  }

  for (const a of src.apps) {
    items.push({
      id: `app:${a.slug}`,
      group: 'Apps',
      title: a.name,
      subtitle: a.tagline,
      keywords: [a.category, ...(a.stack ?? [])].filter(Boolean).join(' '),
      href: a.url,
      external: true,
    });
  }

  for (const t of src.tools) {
    if (!t.url) continue;
    items.push({
      id: `tool:${t.slug}`,
      group: 'Tools',
      title: t.name,
      subtitle: t.description,
      keywords: t.category ?? '',
      href: t.url,
      external: isExternal(t.url),
    });
  }

  items.push({
    id: 'action:resume',
    group: 'Actions',
    title: 'Download resume',
    subtitle: src.resume.href,
    keywords: `${src.resume.label} cv pdf`,
    href: src.resume.href,
    action: 'download',
    download: true,
  });
  if (src.email) {
    items.push({
      id: 'action:email',
      group: 'Actions',
      title: 'Copy email',
      subtitle: src.email,
      keywords: 'contact mail address clipboard',
      action: 'copy-email',
      value: src.email,
    });
  }
  if (src.newsletterHref) {
    items.push({
      id: 'action:letters',
      group: 'Actions',
      title: 'Subscribe to Letters',
      subtitle: 'Occasional letters about what I am building',
      keywords: 'newsletter subscribe email updates',
      href: src.newsletterHref,
      external: isExternal(src.newsletterHref),
      action: 'link',
    });
  }

  return items;
}

function norm(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function isSubsequence(needle: string, hay: string): boolean {
  let i = 0;
  for (let j = 0; j < hay.length && i < needle.length; j++) {
    if (hay[j] === needle[i]) i++;
  }
  return i === needle.length;
}

// Returns a score (higher is better) or 0 for no match. Every query token must
// match; titles outrank keywords, which outrank subtitles.
export function scoreItem(item: PaletteItem, query: string): number {
  const tokens = norm(query).split(' ').filter(Boolean);
  if (tokens.length === 0) return 1;
  const title = norm(item.title);
  const keywords = norm(item.keywords ?? '');
  const subtitle = norm(item.subtitle ?? '');
  const titleWords = title.split(' ');
  let total = 0;
  for (const t of tokens) {
    let s = 0;
    if (title === t) s = 100;
    else if (title.startsWith(t)) s = 80;
    else if (titleWords.some(w => w.startsWith(t))) s = 60;
    else if (title.includes(t)) s = 45;
    else if (keywords.includes(t)) s = 30;
    else if (subtitle.includes(t)) s = 20;
    else if (t.length >= 3 && isSubsequence(t, title.replace(/ /g, ''))) s = 10;
    if (s === 0) return 0;
    total += s;
  }
  return total;
}

export type PaletteSection = { group: PaletteGroup; items: PaletteItem[] };

export function filterPaletteItems(
  items: PaletteItem[],
  query: string
): PaletteSection[] {
  const empty = norm(query) === '';
  const sections: PaletteSection[] = [];
  for (const group of GROUP_ORDER) {
    if (empty && !EMPTY_QUERY_GROUPS.includes(group)) continue;
    const limit = empty ? (EMPTY_LIMITS[group] ?? 4) : GROUP_LIMITS[group];
    const scored = items
      .filter(i => i.group === group)
      .map((item, index) => ({ item, index, score: scoreItem(item, query) }))
      .filter(x => x.score > 0);
    if (!empty) scored.sort((a, b) => b.score - a.score || a.index - b.index);
    const picked = scored.slice(0, limit).map(x => x.item);
    if (picked.length) sections.push({ group, items: picked });
  }
  // Show Pages, Actions, Apps in the documented order for the empty state.
  return sections;
}

export function flattenSections(sections: PaletteSection[]): PaletteItem[] {
  return sections.flatMap(s => s.items);
}

export function isMacPlatform(platform: string | undefined | null): boolean {
  return /mac|iphone|ipad|ipod/i.test(platform ?? '');
}

export function shortcutLabel(platform: string | undefined | null): string {
  return isMacPlatform(platform) ? '⌘K' : 'Ctrl K';
}

export function isEditableTarget(t: EventTarget | null): boolean {
  const el = t as Element | null;
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return (el as HTMLElement).isContentEditable === true;
}

export function isOpenShortcut(e: {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  target: EventTarget | null;
}): boolean {
  const key = e.key.toLowerCase();
  if ((e.metaKey || e.ctrlKey) && !e.altKey && key === 'k') return true;
  if (
    key === '/' &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.altKey &&
    !isEditableTarget(e.target)
  )
    return true;
  return false;
}
