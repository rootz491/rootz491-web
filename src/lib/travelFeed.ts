/**
 * Latest posts from travel.rootz491.com, read from its JSON Feed.
 * Pure helpers only; the fetch lives in travelFeed.server.ts.
 */

export type TravelPost = {
  title: string;
  url: string;
  /** YYYY-MM-DD, the day the photos were taken. */
  date: string;
  image: string | null;
};

export const TRAVEL_URL = 'https://travel.rootz491.com/';
export const TRAVEL_HOST = 'travel.rootz491.com';
export const TRAVEL_FEED_URL = 'https://travel.rootz491.com/feed.json';
export const TRAVEL_POST_LIMIT = 3;
export const TRAVEL_REVALIDATE_SECONDS = 60 * 60;

function travelUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== 'https:' || url.hostname !== TRAVEL_HOST) return null;
    if (url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

function isoDay(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (!match) return null;
  return Number.isNaN(new Date(`${match[1]}T00:00:00Z`).getTime()) ? null : match[1];
}

function cleanTitle(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, 120);
}

/**
 * Newest first, posts with a photo only (the section is a photo strip), at
 * most `limit`. Anything malformed or off-host is dropped.
 */
export function parseTravelFeed(body: unknown, limit = TRAVEL_POST_LIMIT): TravelPost[] {
  if (!body || typeof body !== 'object') return [];
  const items = (body as { items?: unknown }).items;
  if (!Array.isArray(items)) return [];

  const posts: TravelPost[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Record<string, unknown>;
    const url = travelUrl(raw.url);
    const image = travelUrl(raw.image);
    const date = isoDay(raw.date_published);
    const title = cleanTitle(raw.title);
    if (!url || !image || !date || !title || seen.has(url)) continue;
    seen.add(url);
    posts.push({ title, url, date, image });
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date)).slice(0, Math.max(0, limit));
}

/** "14 Dec 2026", always in UTC so server and browser agree. */
export function formatTravelDate(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return day;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
