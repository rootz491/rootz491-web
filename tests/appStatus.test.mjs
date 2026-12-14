import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  APP_STATUS_REVALIDATE_SECONDS,
  checkedAtFrom,
  classifyProbe,
  classifyProbes,
  healthSummaryText,
  summarizeHealth,
} from '../src/lib/appStatus.ts';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

describe('classifyProbe', () => {
  it('treats 2xx, 3xx and 4xx as up', () => {
    for (const status of [200, 204, 301, 302, 401, 403, 404]) {
      assert.equal(classifyProbe({ kind: 'response', status }), 'up', String(status));
    }
  });

  it('treats 5xx and network errors as down', () => {
    assert.equal(classifyProbe({ kind: 'response', status: 500 }), 'down');
    assert.equal(classifyProbe({ kind: 'response', status: 522 }), 'down');
    assert.equal(classifyProbe({ kind: 'error' }), 'down');
  });

  it('never reports a Cloudflare challenge as down', () => {
    assert.equal(classifyProbe({ kind: 'response', status: 403, cfMitigated: 'challenge' }), 'unknown');
    assert.equal(classifyProbe({ kind: 'response', status: 503, cfMitigated: 'Challenge' }), 'unknown');
  });

  it('treats a nonsense status as unknown', () => {
    assert.equal(classifyProbe({ kind: 'response', status: 0 }), 'unknown');
  });
});

describe('classifyProbes', () => {
  it('reports unknown, not down, when every probe failed to connect', () => {
    assert.deepEqual(classifyProbes([{ kind: 'error' }, { kind: 'error' }]), ['unknown', 'unknown']);
  });
  it('reports a single failure as down when others answered', () => {
    assert.deepEqual(classifyProbes([{ kind: 'error' }, { kind: 'response', status: 200 }]), ['down', 'up']);
  });
});

describe('checkedAtFrom', () => {
  const now = new Date('2026-12-14T10:00:00Z');
  it('prefers a valid Date header', () => {
    assert.equal(checkedAtFrom('Mon, 14 Dec 2026 09:55:00 GMT', now), '2026-12-14T09:55:00.000Z');
  });
  it('falls back to now', () => {
    assert.equal(checkedAtFrom('garbage', now), now.toISOString());
    assert.equal(checkedAtFrom(null, now), now.toISOString());
  });
});

describe('health summary', () => {
  const at = '2026-12-14T10:00:00.000Z';
  it('says all up when every app answered', () => {
    const s = summarizeHealth(['a', 'b'], { a: { state: 'up', checkedAt: at }, b: { state: 'up', checkedAt: at } });
    assert.equal(healthSummaryText(s), 'All 2 apps responding');
  });
  it('counts missing apps as unknown', () => {
    const s = summarizeHealth(['a', 'b', 'c'], { a: { state: 'up', checkedAt: at }, b: { state: 'down', checkedAt: at } });
    assert.deepEqual(s, { up: 1, down: 1, unknown: 1, total: 3 });
    assert.equal(healthSummaryText(s), '1 of 3 apps responding');
  });
  it('admits when nothing could be checked', () => {
    const s = summarizeHealth(['a'], {});
    assert.equal(healthSummaryText(s), 'Live status unavailable right now');
  });
});

describe('/apps page', () => {
  it('revalidates on the same interval the probe caches for', () => {
    const page = read('src/app/apps/page.tsx');
    const match = page.match(/export const revalidate = (\d+);/);
    assert.ok(match, 'apps page must export a literal revalidate');
    assert.equal(Number(match[1]), APP_STATUS_REVALIDATE_SECONDS);
  });

  it('probes from the server, not the browser', () => {
    const server = read('src/lib/appStatus.server.ts');
    assert.doesNotMatch(server, /^['"]use client['"]/m);
    assert.match(read('src/app/apps/page.tsx'), /getAppHealth/);
  });
});
