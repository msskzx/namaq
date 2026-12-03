import { describe, expect, it } from 'vitest';
import { hasTrees } from './branchList';
import { compareTargetsOfAyah } from './compare';
import { pairsOfAyah, PREVIEW_MAX, treePiecesOfAyah } from './ayahPreview';

describe('the reader\'s ayah previews', () => {
  it('lists the trees that hold the ayah, at most a few', () => {
    const trees = treePiecesOfAyah('1:2');
    expect(trees.length).toBeGreaterThan(0);
    expect(trees.length).toBeLessThanOrEqual(PREVIEW_MAX);
    for (const tree of trees) expect(tree.keys).toContain('1:2');
  });

  it('shows a tree whenever the long-press menu offers «المتشابهات», pondering trees too (عبس ٣٢ with النازعات ٣٣)', () => {
    expect(hasTrees('80:32')).toBe(true);
    expect(treePiecesOfAyah('80:32').map(tree => tree.keys)).toContainEqual(expect.arrayContaining(['79:33', '80:32']));
  });

  it('gives each comparison holding the ayah as the compare page draws it, both ayat side by side', () => {
    const pairs = pairsOfAyah('37:182');
    const anam = pairs.find(pair => pair.sides.some(side => side.surah === 6))!;
    expect(anam.sides.map(side => side.ayat.map(ayah => `${side.surah}:${ayah.number}`)).flat()).toEqual(expect.arrayContaining(['37:182', '6:45']));
  });

  it('gives, for every comparison of every ayah, the card that holds both the ayah and its partner, as the compare page lands on', () => {
    for (const key of ['2:116', '2:122', '2:262', '2:281', '37:182', '70:29']) {
      for (const [at, pair] of pairsOfAyah(key).entries()) {
        const target = compareTargetsOfAyah(key)[at];
        const keys = pair.sides.flatMap(side => side.ayat.map(ayah => `${side.surah}:${ayah.number}`)).concat(pair.many ? pair.many.options.map(option => `${pair.sides[pair.many!.side].surah}:${option.ayah.number}`) : []);
        expect(keys, key).toEqual(expect.arrayContaining([key, `${target.other}:${target.ayat[1]}`]));
      }
    }
  });

  it('finds the one comparison of المعارج ٢٩, with المؤمنون ٥', () => {
    const keys = pairsOfAyah('70:29').map(pair => pair.sides.flatMap(side => side.ayat.map(ayah => `${side.surah}:${ayah.number}`)));
    expect(keys).toHaveLength(1);
    expect(keys[0]).toEqual(expect.arrayContaining(['70:29', '23:5']));
  });

  it('has nothing for an ayah it does not know', () => {
    expect(treePiecesOfAyah('999:1')).toEqual([]);
  });
});
