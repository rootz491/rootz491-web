import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildPaletteItems,
  filterPaletteItems,
  flattenSections,
  isOpenShortcut,
  shortcutLabel,
} from '../src/lib/commandPalette.ts';

const src = {
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Hire', href: '/hire' },
    { label: 'Projects', href: '/projects' },
  ],
  resume: { label: 'Resume', href: '/resume/cv.pdf' },
  projects: [
    {
      slug: 'nurse',
      title: 'ExploreWithNurse',
      summary: 'Travel marketplace',
      stack: ['Next.js'],
    },
    {
      slug: 'creazilla',
      title: 'Creazilla',
      summary: 'Graphics',
      stack: ['NestJS'],
    },
  ],
  apps: [
    {
      slug: 'blog',
      name: 'Fieldnotes',
      url: 'https://blog.example.com/',
      tagline: 'Blog',
    },
  ],
  tools: Array.from({ length: 12 }, (_, i) => ({
    slug: `t${i}`,
    name: `Tool ${i}`,
    url: `https://tools.example.com/t/${i}`,
    description: 'util',
    category: 'Dev',
  })),
  email: 'a@b.c',
  newsletterHref: 'https://letters.example.com/',
};
const items = buildPaletteItems(src);

describe('command palette items', () => {
  it('builds every group with expected hrefs', () => {
    assert.equal(
      items.find(i => i.id === 'project:nurse').href,
      '/projects/nurse'
    );
    assert.equal(items.find(i => i.id === 'app:blog').external, true);
    assert.equal(items.find(i => i.id === 'action:email').value, 'a@b.c');
    assert.equal(
      items.find(i => i.id === 'action:letters').href,
      'https://letters.example.com/'
    );
    assert.equal(items.find(i => i.id === 'action:resume').download, true);
  });

  it('shows Pages, Actions and Apps for an empty query', () => {
    const groups = filterPaletteItems(items, '  ').map(s => s.group);
    assert.deepEqual(groups, ['Pages', 'Apps', 'Actions']);
  });

  it('matches case-insensitively over title, keywords and subtitle', () => {
    assert.equal(
      flattenSections(filterPaletteItems(items, 'TRAVEL'))[0].id,
      'project:nurse'
    );
    assert.equal(
      flattenSections(filterPaletteItems(items, 'nestjs'))[0].id,
      'project:creazilla'
    );
    assert.equal(
      flattenSections(filterPaletteItems(items, 'hire'))[0].id,
      'page:/hire'
    );
  });

  it('ranks title prefix above weaker matches and caps groups', () => {
    const tools = filterPaletteItems(items, 'tool').find(
      s => s.group === 'Tools'
    );
    assert.equal(tools.items.length, 8);
    assert.deepEqual(filterPaletteItems(items, 'zzzzqq'), []);
  });

  it('requires all tokens to match', () => {
    assert.equal(
      flattenSections(filterPaletteItems(items, 'travel creazilla')).length,
      0
    );
  });
});

describe('shortcuts', () => {
  it('labels per platform', () => {
    assert.equal(shortcutLabel('MacIntel'), '⌘K');
    assert.equal(shortcutLabel('Linux x86_64'), 'Ctrl K');
    assert.equal(shortcutLabel(undefined), 'Ctrl K');
  });

  it('opens on mod+k and on slash outside inputs only', () => {
    const base = {
      metaKey: false,
      ctrlKey: false,
      altKey: false,
      target: null,
    };
    assert.equal(isOpenShortcut({ ...base, key: 'k', ctrlKey: true }), true);
    assert.equal(isOpenShortcut({ ...base, key: 'K', metaKey: true }), true);
    assert.equal(isOpenShortcut({ ...base, key: '/' }), true);
    assert.equal(
      isOpenShortcut({ ...base, key: '/', target: { tagName: 'INPUT' } }),
      false
    );
    assert.equal(isOpenShortcut({ ...base, key: 'k' }), false);
  });
});
