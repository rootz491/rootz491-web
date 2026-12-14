import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  TRAVEL_POST_LIMIT,
  formatTravelDate,
  parseTravelFeed,
} from '../src/lib/travelFeed.ts';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

const item = (id, day, extra = {}) => ({
  id: `https://travel.rootz491.com/post/${id}`,
  url: `https://travel.rootz491.com/post/${id}`,
  title: `Post ${id}`,
  date_published: `${day}T00:00:00Z`,
  image: `https://travel.rootz491.com/i/p${id}/og`,
  ...extra,
});

describe('parseTravelFeed', () => {
  it('returns the newest posts first, capped at the limit', () => {
    const feed = {
      items: [item(1, '2026-10-01'), item(2, '2026-12-01'), item(3, '2026-11-01'), item(4, '2026-09-01')],
    };
    const posts = parseTravelFeed(feed);
    assert.equal(posts.length, TRAVEL_POST_LIMIT);
    assert.deepEqual(posts.map(p => p.date), ['2026-12-01', '2026-11-01', '2026-10-01']);
    assert.equal(posts[0].image, 'https://travel.rootz491.com/i/p2/og');
  });

  it('drops posts without a photo, off-host or non-https links, and duplicates', () => {
    const feed = {
      items: [
        item(1, '2026-12-01', { image: undefined }),
        item(2, '2026-12-01', { url: 'https://evil.example/post/2' }),
        item(3, '2026-12-01', { image: 'http://travel.rootz491.com/i/p3/og' }),
        item(4, '2026-12-01', { url: 'javascript:alert(1)' }),
        item(5, '2026-12-01'),
        item(5, '2026-12-01'),
      ],
    };
    assert.deepEqual(parseTravelFeed(feed).map(p => p.url), ['https://travel.rootz491.com/post/5']);
  });

  it('drops posts with a bad date or empty title', () => {
    const feed = { items: [item(1, 'not-a-date'), item(2, '2026-12-01', { title: '   ' })] };
    assert.deepEqual(parseTravelFeed(feed), []);
  });

  it('survives junk input', () => {
    for (const junk of [null, undefined, 'x', 42, {}, { items: 'nope' }, { items: [null, 1, 'a'] }]) {
      assert.deepEqual(parseTravelFeed(junk), []);
    }
  });
});

describe('formatTravelDate', () => {
  it('formats in UTC', () => {
    assert.equal(formatTravelDate('2026-12-14'), '14 Dec 2026');
  });
});

describe('homepage travel section', () => {
  it('is fetched on the server and allowed through next/image', () => {
    assert.match(read('src/app/page.tsx'), /getTravelPosts/);
    assert.match(read('next.config.js'), /hostname: 'travel\.rootz491\.com'/);
  });
});
