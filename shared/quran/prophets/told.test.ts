import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { findProphet } from '.';
import { toldSlugs, toldStory } from './told';

const MOBILE = join(__dirname, '../../../mobile');

it('every told story is of a known prophet, tells each ayah once, and has exactly the pictures its scenes ask for', () => {
  const pictures = readFileSync(join(MOBILE, 'src/components/prophets/pictures.ts'), 'utf8');
  const named = [...pictures.matchAll(/assets\/prophets\/([\w-]+)\.webp/g)].map(match => match[1]);
  const wanted = toldSlugs().flatMap(slug => {
    const { scenes } = toldStory(slug)!;
    const names = scenes.map(({ ayat: [surah, from] }) => `${slug}-${surah}-${from}`);
    expect(findProphet(slug), slug).toBeDefined();
    expect(new Set(names).size, slug).toBe(names.length);
    return [`${slug}-plain`, ...names.filter((_, i) => scenes[i].drawn)];
  });
  expect(wanted.length).toBeGreaterThan(0);
  expect([...named].sort()).toEqual([...wanted].sort());
  expect(readdirSync(join(MOBILE, 'assets/prophets')).map(file => file.replace(/\.webp$/, '')).sort()).toEqual([...wanted].sort());
});
