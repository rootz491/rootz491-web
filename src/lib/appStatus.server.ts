import {
  APP_STATUS_REVALIDATE_SECONDS,
  APP_STATUS_TIMEOUT_MS,
  checkedAtFrom,
  classifyProbes,
  type AppHealth,
  type ProbeResult,
} from './appStatus';

async function probe(url: string): Promise<ProbeResult> {
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      headers: { accept: 'text/html,application/xhtml+xml', 'user-agent': 'rootz491.com status check' },
      signal: AbortSignal.timeout(APP_STATUS_TIMEOUT_MS),
      next: { revalidate: APP_STATUS_REVALIDATE_SECONDS },
    });
    // Read the body so the connection is released; only the status matters.
    await response.text().catch(() => '');
    return {
      kind: 'response',
      status: response.status,
      cfMitigated: response.headers.get('cf-mitigated'),
      date: response.headers.get('date'),
    };
  } catch {
    return { kind: 'error' };
  }
}

/**
 * Checks every app in parallel on the server (build + ISR), so visitors never
 * make cross-origin requests and the CSP stays as it is.
 */
export async function getAppHealth(
  apps: readonly { slug: string; url: string }[]
): Promise<Record<string, AppHealth>> {
  const results = await Promise.all(apps.map(app => probe(app.url)));
  const states = classifyProbes(results);
  const now = new Date();
  return Object.fromEntries(
    apps.map((app, i) => {
      const result = results[i];
      const health: AppHealth = {
        state: states[i],
        checkedAt: checkedAtFrom(result.kind === 'response' ? result.date : null, now),
      };
      return [app.slug, health];
    })
  );
}
