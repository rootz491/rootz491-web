import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { AppsSchema } from '../src/lib/content/types.ts';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const apps = JSON.parse(read('content/apps.json'));

describe('apps.json', () => {
  it('validates against the Zod schema', () => {
    AppsSchema.parse(apps);
  });

  it('has unique slugs', () => {
    const slugs = apps.items.map(a => a.slug);
    assert.equal(new Set(slugs).size, slugs.length);
  });

  it('uses https URLs on *.rootz491.com subdomains', () => {
    for (const app of apps.items) {
      const url = new URL(app.url);
      assert.equal(url.protocol, 'https:', app.slug);
      assert.match(url.hostname, /^[a-z0-9-]+\.rootz491\.com$/, app.slug);
    }
  });

  it('points optional GitHub links at github.com and case studies at local routes', () => {
    for (const app of apps.items) {
      if (app.githubUrl) assert.equal(new URL(app.githubUrl).hostname, 'github.com', app.slug);
      if (app.caseStudyHref) assert.match(app.caseStudyHref, /^\/projects\/[a-z0-9-]+$/, app.slug);
    }
  });

  it('has its own banner file for every app', () => {
    for (const app of apps.items) {
      assert.ok(existsSync(new URL(`../public${app.banner}`, import.meta.url)), app.slug);
    }
    assert.equal(new Set(apps.items.map(a => a.banner)).size, apps.items.length);
  });

  it('covers the expected apps', () => {
    const slugs = new Set(apps.items.map(a => a.slug));
    for (const s of ['blog', 'letters', 'travel', 'tools', 'paste', 'request-bin', 'akira', 'artbyshul']) {
      assert.ok(slugs.has(s), s);
    }
  });
});

describe('apps routing', () => {
  it('adds Apps to the nav after Tools', () => {
    const links = JSON.parse(read('content/site.json')).nav.links;
    const tools = links.findIndex(l => l.href === '/tools');
    assert.deepEqual(links[tools + 1], { label: 'Apps', href: '/apps' });
  });

  it('lists /apps in the sitemap', () => {
    assert.match(read('src/app/sitemap.ts'), /\/apps/);
  });

  it('renders the section on the homepage after projects', () => {
    const page = read('src/app/page.tsx');
    assert.ok(page.indexOf('<ProjectsSection') < page.indexOf('<AppsSection'));
  });
});
