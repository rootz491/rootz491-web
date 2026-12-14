import {
  TRAVEL_FEED_URL,
  TRAVEL_REVALIDATE_SECONDS,
  parseTravelFeed,
  type TravelPost,
} from './travelFeed';

/**
 * Fetched on the server (build + ISR). Any failure returns [] and the
 * homepage simply leaves the travel section out.
 */
export async function getTravelPosts(): Promise<TravelPost[]> {
  try {
    const response = await fetch(TRAVEL_FEED_URL, {
      headers: { accept: 'application/feed+json, application/json' },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: TRAVEL_REVALIDATE_SECONDS },
    });
    if (!response.ok) return [];
    return parseTravelFeed(await response.json());
  } catch {
    return [];
  }
}
