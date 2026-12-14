/**
 * Live status for the apps on /apps. Pure helpers only, so tests can import
 * this file directly; the network probe lives in appStatus.server.ts.
 */

export type AppHealthState = 'up' | 'down' | 'unknown';

export type AppHealth = {
  state: AppHealthState;
  /** ISO time of the check, from the response Date header when there is one. */
  checkedAt: string;
};

export type ProbeResult =
  | { kind: 'response'; status: number; cfMitigated?: string | null; date?: string | null }
  | { kind: 'error' };

/** How often the Apps page re-checks every app. Keep equal to the page's `revalidate`. */
export const APP_STATUS_REVALIDATE_SECONDS = 300;
export const APP_STATUS_TIMEOUT_MS = 5000;

export const APP_HEALTH_LABEL: Record<AppHealthState, string> = {
  up: 'Responding',
  down: 'Not responding',
  unknown: 'Status unknown',
};

/**
 * Anything under 500 means the Worker answered (a 403 from Cloudflare Access is
 * still a working app). A Cloudflare bot challenge says nothing about the app,
 * so it is "unknown", never "down".
 */
export function classifyProbe(result: ProbeResult): AppHealthState {
  if (result.kind === 'error') return 'down';
  if (result.cfMitigated && result.cfMitigated.toLowerCase() === 'challenge') return 'unknown';
  if (!Number.isInteger(result.status) || result.status < 100) return 'unknown';
  return result.status < 500 ? 'up' : 'down';
}

/**
 * If no probe got any response at all, the check itself is broken (no
 * network at build time, for example), so nothing is reported as down.
 */
export function classifyProbes(results: readonly ProbeResult[]): AppHealthState[] {
  if (results.length > 0 && results.every(r => r.kind === 'error')) {
    return results.map(() => 'unknown');
  }
  return results.map(classifyProbe);
}

export function checkedAtFrom(date: string | null | undefined, now: Date): string {
  if (date) {
    const parsed = new Date(date);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return now.toISOString();
}

export function summarizeHealth(
  slugs: readonly string[],
  health: Readonly<Record<string, AppHealth>>
): { up: number; down: number; unknown: number; total: number } {
  const counts = { up: 0, down: 0, unknown: 0, total: slugs.length };
  for (const slug of slugs) counts[health[slug]?.state ?? 'unknown'] += 1;
  return counts;
}

/** One line for the top of /apps, e.g. "7 of 8 apps responding". */
export function healthSummaryText(summary: ReturnType<typeof summarizeHealth>): string {
  const checked = summary.up + summary.down;
  if (checked === 0) return 'Live status unavailable right now';
  if (summary.down === 0 && summary.unknown === 0) return `All ${summary.total} apps responding`;
  return `${summary.up} of ${summary.total} apps responding`;
}
