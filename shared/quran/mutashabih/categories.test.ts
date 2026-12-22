import { expect, it } from 'vitest';
import { builtGroups, mutashabihGroups } from './data';
import corpus from '../quranText/corpus';
import manifest from './categories.json';
import { groupHasId } from './identity';
import { branchInventory } from '../branchInventory';

const artifact = builtGroups();
const groups = mutashabihGroups();

it('assigns every generated comparison exactly once in the reviewed manifest', () => {
  const ids = manifest.rules.flatMap(rule => rule.groups);
  expect(new Set(ids).size).toBe(ids.length);
  expect([...ids].sort()).toEqual(artifact.map(group => group.id).sort());
  for (const rule of manifest.rules) {
    expect(rule.rationale.trim().length).toBeGreaterThan(0);
    expect(rule.categories.length).toBeGreaterThan(0);
    expect(rule.categories.every(category => ['mutashabeh', 'pondering', 'words'].includes(category))).toBe(true);
  }
});

it('admits reviewed uncited parallels as ours («تدبّر») and keeps the broad interrogative tree optional', () => {
  const rain = groups.find(group => groupHasId(group, 'group:22:63,35:27,39:21'))!;
  expect(rain.categories).toEqual(['pondering']);
  expect(rain.citations).toHaveLength(0);
  expect(groups.find(group => groupHasId(group, 'الم تر كيف'))?.categories).toEqual(['words']);
});

it('preserves the exact Quran word selections of focused editorial comparisons', () => {
  const ayat = new Map(corpus.ayat.map(ayah => [ayah.key, ayah]));
  for (const comparison of manifest.extraComparisons) {
    const normalized = (text: string) => text.normalize('NFC');
    for (const place of comparison.places) {
      const words = ayat.get(place.key)!.words;
      expect(place.start).toBeGreaterThanOrEqual(0);
      expect(place.end).toBeLessThanOrEqual(words.length);
      expect(normalized(words.slice(place.start, place.end).join(' '))).toBe(normalized(comparison.text));
    }
  }
});

it('puts short ayat that open alike on the default list (إن المجرمين في: 43:74 and 54:47)', () => {
  const pieces = branchInventory({}, null);
  for (const pair of [['43:74', '54:47'], ['26:90', '50:31'], ['113:1', '114:1']]) {
    expect(pieces.some(piece => pair.every(key => piece.keys.includes(key))), pair.join(' ')).toBe(true);
  }
});

it('puts exactly the groups a book of mutashabih cites under «في كتب المتشابهات»', () => {
  for (const group of groups) expect(group.categories?.includes('mutashabeh')).toBe(group.citations.length > 0);
});
