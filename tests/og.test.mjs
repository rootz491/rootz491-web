import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => readFileSync(path.join(root, rel), 'utf8');

const routes = ['', 'projects', 'projects/[slug]', 'apps', 'tools', 'blog', 'hire', 'about'];

describe('generated Open Graph images', () => {
  for (const route of routes) {
    it(`/${route} has opengraph-image and twitter-image`, () => {
      const dir = path.join('src/app', route);
      assert.ok(existsSync(path.join(root, dir, 'opengraph-image.tsx')));
      assert.ok(existsSync(path.join(root, dir, 'twitter-image.tsx')));
      const src = read(path.join(dir, 'opengraph-image.tsx'));
      assert.match(src, /export const alt =/);
      assert.match(src, /renderOgImage/);
    });
  }

  it('shared renderer is 1200x630 and uses no remote fonts', () => {
    const og = read('src/lib/og.tsx');
    assert.match(og, /ImageResponse/);
    assert.match(og, /width: 1200, height: 630/);
    assert.doesNotMatch(og, /fetch\(|https?:\/\//);
  });

  it('project image supports static params', () => {
    assert.match(read('src/app/projects/[slug]/opengraph-image.tsx'), /generateStaticParams/);
  });

  it('seo.ts does not force the static image on generated routes', () => {
    const seo = read('src/lib/seo.ts');
    assert.match(seo, /GENERATED_OG_PATHS/);
    assert.match(seo, /hasGeneratedImage/);
    assert.match(seo, /\.\.\.\(hasGeneratedImage \? \{\}/);
    for (const r of ['/projects', '/apps', '/tools', '/blog', '/hire', '/about']) {
      assert.ok(seo.includes(`'${r}'`), r);
    }
    assert.doesNotMatch(read('src/app/projects/[slug]/page.tsx'), /ogImage:/);
  });
});
