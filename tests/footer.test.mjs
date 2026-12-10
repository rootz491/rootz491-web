import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => readFileSync(path.join(root, rel), 'utf8');
const json = rel => JSON.parse(read(rel));

describe('Footer', () => {
  it('does not hardcode a year', () => {
    const source = read('src/components/layout/Footer.tsx');
    const site = json('content/site.json');
    assert.doesNotMatch(site.footer.note, /\b(19|20)\d{2}\b/);
    assert.doesNotMatch(source, /©\s*(19|20)\d{2}/);
    assert.match(source, /new Date\(\)\.getFullYear\(\)/);
  });

  it('excludes Client work apps and links to all apps', () => {
    const source = read('src/components/layout/Footer.tsx');
    assert.match(source, /app\.category !== 'Client work'/);
    assert.match(source, /href='\/apps'/);
    assert.ok(json('content/apps.json').items.length > 0);
  });
});

describe('Newsletter CTA', () => {
  it('links to the letters site', () => {
    const { newsletter } = json('content/site.json');
    assert.equal(newsletter.href, 'https://letters.rootz491.com/');
    assert.equal(newsletter.heading, 'Letters from rootz');
  });

  it('is a plain link used in the footer and on the blog page', () => {
    assert.doesNotMatch(read('src/components/newsletter/NewsletterCTA.tsx'), /<form/);
    assert.match(read('src/components/layout/Footer.tsx'), /NewsletterCTA variant='compact'/);
    assert.match(read('src/app/blog/page.tsx'), /<NewsletterCTA/);
  });
});
