import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { grown, pageAyat, type BranchAyah } from './branches';
import { normalizeWord } from './normalize';
import { ayahContexts, sharedByAll, surrounding, treeContexts, type AyahContext } from './ayahContext';
import { isContent } from './phraseLinks';
import treeData from './quranText/corpus';
import type { MushafPage } from './readerPage';

let readerAyat: BranchAyah[] | undefined;
function loadReaderAyat(): Promise<BranchAyah[]> {
  readerAyat ??= (() => {
    const pages: MushafPage[] = Array.from({ length: 604 }, (_, i) => JSON.parse(readFileSync(join(__dirname, '../data/quran/mushaf', `${i + 1}.json`), 'utf8')));
    const morphology = new Map(treeData.ayat.map(ayah => [ayah.key, ayah]));
    return pageAyat(pages).map(ayah => ({ ...ayah, roots: morphology.get(ayah.key)?.roots, lemmas: morphology.get(ayah.key)?.lemmas }));
  })();
  return Promise.resolve(readerAyat);
}

const ayah = (key: string, page = 1, words = ['قَالَ']): BranchAyah => ({ key, page, words });

describe('ayahContexts', () => {
  it('returns requested ayat once in numeric Quran order with their original words and pages', () => {
    const selected = ayah('2:10', 3, ['يُسْرًۭا']);
    const all = [ayah('10:1'), selected, ayah('2:9'), ayah('2:11')];
    const snapshot = structuredClone(all);

    expect(ayahContexts(all, ['10:1', '2:10', '2:9', '2:10', '2:99'])).toEqual([
      { ayah: all[2], before: null, after: selected },
      { ayah: selected, before: all[2], after: all[3] },
      { ayah: all[0], before: null, after: null },
    ]);
    expect(all).toEqual(snapshot);
  });

  it('never substitutes a nonadjacent ayah or crosses into another surah', () => {
    const all = [ayah('1:7'), ayah('2:1'), ayah('2:3'), ayah('3:1')];

    expect(ayahContexts(all, all.map(item => item.key))).toEqual(all.map(item => ({
      ayah: item, before: null, after: null,
    })));
    expect(ayahContexts(all, [])).toEqual([]);
  });
});


const pick = (context: AyahContext) => ({ exact: context.match?.exact, ...(context.match?.written?.length ? { written: context.match.written } : {}), rooted: context.match?.rooted });

describe('sharedByAll', () => {
  it('pairs a word with the same word in the other ayah before one only of its root (owner 2026-11-23, 2:32 and 51:30)', () => {
    const [first, second] = sharedByAll(ayahContexts(treeData.ayat as BranchAyah[], ['2:32', '51:30']));
    const link = (context: AyahContext, word: string) => context.match?.links?.[context.ayah.words.findIndex(form => normalizeWord(form) === normalizeWord(word))];
    expect(link(first, 'ٱلۡعَلِيمُ')).toMatchObject({ link: link(second, 'ٱلۡعَلِيمُ')!.link, kind: 'exact' });
    expect(link(first, 'عِلۡمَ')).toBeUndefined();
  });

  it('links words only some ayat share, and the words every ayah shares to each other', async () => {
    const all = await loadReaderAyat();
    const [yunus, naml, rum, zukhruf] = sharedByAll(ayahContexts(all, ['10:42', '27:80', '30:52', '43:40']));
    const at = (context: AyahContext, word: string) => context.ayah.words.findIndex(w => normalizeWord(w) === normalizeWord(word));
    const link = (context: AyahContext, i: number) => context.match!.links![i];
    const summ = [yunus, naml, rum, zukhruf].map(context => link(context, at(context, 'ٱلصُّمَّ')));
    expect(summ.every(item => item.rows === 4 && item.link === summ[0].link)).toBe(true);
    expect(link(naml, at(naml, 'ٱلدُّعَآءَ'))).toEqual(link(rum, at(rum, 'ٱلدُّعَآءَ')));
    expect(link(naml, at(naml, 'ٱلدُّعَآءَ')).rows).toBe(2);
    expect(Object.values(yunus.match!.links!).map(item => item.link)).not.toContain(link(naml, at(naml, 'ٱلدُّعَآءَ')).link);
    expect(link(rum, 1)).toEqual({ link: link(naml, 1).link, rows: 2, exact: true, kind: 'exact' });
    expect(link(yunus, at(yunus, 'لَا'))).toBeUndefined();
    for (const context of [yunus, naml, rum, zukhruf]) {
      expect([...context.match!.exact, ...context.match!.written!, ...context.match!.rooted].sort((x, y) => x - y)).toEqual(Object.entries(context.match!.links!).flatMap(([i, item]) => item.rows === 4 ? [Number(i)] : []));
    }
  });

  it('matches من with منها by lemma and حيث exactly despite their corpus POS difference', async () => {
    const all = await loadReaderAyat();
    const [a, b] = sharedByAll(ayahContexts(all, ['2:35', '7:19']));
    expect(a.match!.rooted).toContain(7);
    expect(b.match!.rooted).toContain(6);
    expect(a.match!.exact).toContain(9);
    expect(b.match!.exact).toContain(7);
    expect(a.match!.exact).toContain(16);
    expect(b.match!.exact).toContain(14);
    expect(a.match!.exact).not.toContain(7);
    expect(b.match!.exact).not.toContain(6);
  });

  it('compares each repeated ما with its corresponding occurrence in 2:170 and 31:21', async () => {
    const all = await loadReaderAyat();
    for (const context of sharedByAll(ayahContexts(all, ['2:170', '31:21']))) {
      expect(context.match!.exact).toContain(4);
      expect(context.match!.exact).not.toContain(10);
      expect(context.match!.written).toContain(10);
    }
  });

  it('marks only the words found in every ayah: the same form exact, otherwise by root', async () => {
    const all = await loadReaderAyat();
    const [first, second, third] = sharedByAll(ayahContexts(all, ['2:6', '94:5', '94:6']));
    expect(pick(first)).toEqual({ exact: [], rooted: [0] });
    expect(pick(second)).toEqual({ exact: [], rooted: [0] });
    expect(pick(third)).toEqual({ exact: [], rooted: [0] });
  });

  it('marks words written differently as written (docs/adr/0037), and every word exact when all ayat agree', async () => {
    const all = await loadReaderAyat();
    expect(sharedByAll(ayahContexts(all, ['94:5', '94:6'])).map(pick)).toEqual([{ exact: [1, 2, 3], rooted: [0] }, { exact: [1, 2, 3], rooted: [0] }]);
    expect(sharedByAll(ayahContexts(all, ['2:161', '3:87']))[0].match?.written?.length).toBeGreaterThan(0);
    expect(sharedByAll(ayahContexts(all, ['23:26', '23:39', '29:30'])).map(context => context.match?.exact)).toEqual([[0, 1, 2], [0, 1, 2], [0, 1, 2]]);
  });

  it('marks the same number of each shared word in every ayah, even when one ayah repeats it', async () => {
    const all = await loadReaderAyat();
    for (const keys of [['28:16', '7:23', '71:28'], ['2:255', '3:2', '2:163']]) {
      const marked = sharedByAll(ayahContexts(all, keys)).map(context => [...context.match!.exact, ...context.match!.rooted].length);
      expect(new Set(marked).size).toBe(1);
      expect(marked[0]).toBeGreaterThan(0);
    }
    const [own] = sharedByAll(ayahContexts(all, ['28:16', '7:23', '71:28']));
    expect(own.match!.rooted.some(i => own.ayah.words[i].includes('غۡفِر'))).toBe(true);
  });

  it('marks a repeated word where it lines up with the other ayah (16:35 has «من شيء» twice; 6:148 once)', async () => {
    const all = await loadReaderAyat();
    const [, nahl] = sharedByAll(ayahContexts(all, ['6:148', '16:35']));
    const marked = [...nahl.match!.exact, ...nahl.match!.rooted].sort((a, b) => a - b);
    const words = nahl.ayah.words.map(normalizeWord);
    const harramna = words.findIndex(word => word.includes('حرمنا'));
    const shay = words.map((word, i) => (word.startsWith('شي') ? i : -1)).filter(i => i >= 0);
    expect(shay).toHaveLength(2);
    expect(marked).toContain(shay[1]);
    expect(marked).not.toContain(shay[0]);
    expect(shay[1]).toBeGreaterThan(harramna);
  });

  it('matches «في» in «وفي» (83:26) with «في» in the other ayat', async () => {
    const all = await loadReaderAyat();
    const marked = sharedByAll(ayahContexts(all, ['50:37', '83:26', '89:5'])).map(context => [...context.match!.exact, ...context.match!.rooted].length);
    expect(marked).toEqual([2, 2, 2]);
  });

  it('assigns equal exact and lemma/root match counts across every generated tree', async () => {
    const all = await loadReaderAyat();
    const byKey = new Map(all.map(ayah => [ayah.key, ayah]));
    for (const tree of treeData.trees) {
      const contexts = [...new Set(tree.occurrences.map(o => o.key))].map(key => ({ ayah: byKey.get(key)!, before: null, after: null }));
      if (contexts.length < 2) continue;
      const matches = sharedByAll(contexts);
      for (const kind of ['exact', 'rooted'] as const) {
        expect(new Set(matches.map(context => context.match![kind].length)).size, tree.id).toBe(1);
      }
      for (const context of matches) {
        const indices = [...context.match!.exact, ...context.match!.rooted];
        expect(new Set(indices).size, context.ayah.key).toBe(indices.length);
        expect(indices.every(i => i >= 0 && i < context.ayah.words.length), context.ayah.key).toBe(true);
      }
    }
  }, 30_000);

  it('leaves a single ayah unmarked', async () => {
    const all = await loadReaderAyat();
    expect(sharedByAll(ayahContexts(all, ['1:1']))[0].match).toBeUndefined();
  });
});

describe('surrounding', () => {
  it('crosses into the neighbouring surah with the basmala between, except before at-Tawbah', async () => {
    const all = await loadReaderAyat();
    const basmala = all[0].words;
    const { before, after } = surrounding(all, ['2:27', '4:1', '9:1', '1:1'], ['2:27', '3:200', '8:75', '114:6']);

    expect(before['2:27']).toMatchObject({ key: '2:26' });
    expect(before['2:27']).not.toHaveProperty('basmala');
    expect(before['4:1']).toMatchObject({ key: '3:200', basmala });
    expect(before['9:1']).toMatchObject({ key: '8:75' });
    expect(before['9:1']).not.toHaveProperty('basmala');
    expect(before['1:1']).toMatchObject({ key: '114:6' });
    expect(before['1:1']).not.toHaveProperty('basmala');
    expect(after['2:27']).toMatchObject({ key: '2:28' });
    expect(after['3:200']).toMatchObject({ key: '4:1', basmala });
    expect(after['8:75']).not.toHaveProperty('basmala');
    expect(after['8:75']).toMatchObject({ key: '9:1' });
    expect(after['114:6']).toBeNull();
    expect(basmala.map(normalizeWord).join(' ')).toBe('بسم الله الرحمن الرحيم');
  });

  it('crosses from al-Fatiha into al-Baqarah after the basmala ayah ends the surah', async () => {
    const all = await loadReaderAyat();
    expect(surrounding(all, ['2:1'], []).before['2:1']).toMatchObject({ key: '1:7', basmala: all[0].words });
  });

  it('shows the end of an-Nas and then the basmala before al-Fatiha’s second ayah', async () => {
    const all = await loadReaderAyat();
    const last = all.find(entry => entry.key === '114:6')!;
    const basmala = all.find(entry => entry.key === '1:1')!;
    expect(surrounding(all, ['1:2'], []).before['1:2']).toEqual({
      ...last, basmala: basmala.words,
    });
  });

  it('wraps before the basmala ayah without repeating the basmala', async () => {
    const all = await loadReaderAyat();
    const last = all.find(entry => entry.key === '114:6')!;
    expect(surrounding(all, ['1:1'], []).before['1:1']).toEqual({ ...last });
  });

  it('does not wrap a partial corpus without the actual final ayah of an-Nas', () => {
    const all = [ayah('1:1'), ayah('1:2'), ayah('114:5')];
    expect(surrounding(all, ['1:1', '1:2'], []).before).toEqual({
      '1:1': null,
      '1:2': { key: '1:1', page: 1, words: all[0].words },
    });
  });

  it('gives no neighbour for an unknown ayah', () => {
    expect(surrounding([ayah('2:1'), ayah('2:2')], ['2:9'], ['2:2'])).toEqual({ before: { '2:9': null }, after: { '2:2': null } });
  });
});


describe('treeContexts', () => {
  it('compares continuation ayat separately and leaves their end signs unmarked', () => {
    const ayat: BranchAyah[] = [
      { key: '1:1', page: 1, words: ['قَالَ'], roots: ['qwl'], next: ['رَبِّ'], nextRoots: ['rbb'] },
      { key: '2:1', page: 2, words: ['قَالَ'], roots: ['qwl'], next: ['رَبِّ'], nextRoots: ['rbb'] },
    ];
    expect(treeContexts(grown(ayat)).map(context => context.match)).toEqual([
      { exact: [0, 2], written: [], rooted: [] }, { exact: [0, 2], written: [], rooted: [] },
    ]);
  });

  it('keeps original-ayah matches identical to the matrix when the tree continues into later ayat', () => {
    const group = treeData.trees.find(tree => tree.id === 'انما هي زجره وحده')!;
    const contexts = ayahContexts(treeData.ayat as BranchAyah[], group.occurrences.map(o => o.key));
    const matrix = sharedByAll(contexts);
    const tree = treeContexts(grown(contexts.map(context => context.ayah)));
    tree.forEach((context, i) => {
      for (const kind of ['exact', 'written', 'rooted'] as const) {
        expect(context.match![kind]!.filter(at => at < matrix[i].ayah.words.length)).toEqual(matrix[i].match![kind]);
      }
      expect(context.match!.exact).not.toContain(matrix[i].ayah.words.length);
    });
  });
});

describe('sharedByAll across surahs', () => {
  it('leaves a particle that only lines up unlinked, and pairs a rooted word anywhere', async () => {
    const all = await loadReaderAyat();
    const [baqara, nur] = sharedByAll(ayahContexts(all, ['2:106', '24:45']));
    expect(normalizeWord(baqara.ayah.words[2])).toBe(normalizeWord(nur.ayah.words[4]));
    expect(baqara.match!.links![2]).toBeUndefined();
    expect(nur.match!.links![4]).toBeUndefined();
    const [araf, shuara] = sharedByAll(ayahContexts(all, ['7:116', '26:44']));
    const alqaw = (context: typeof araf) => Object.entries(context.match!.links!).find(([i]) => normalizeWord(context.ayah.words[+i]).includes('لقوا'))?.[1].link;
    expect(alqaw(araf)).toBeDefined();
    expect(alqaw(araf)).toBe(alqaw(shuara));
  });
});

describe('the shared phrase is the one lined up', () => {
  it('links «ولله ملك السماوات والأرض» in al-Ma\'ida 17 and 18, not their earlier «الله» and «يملك»', () => {
    const keys = ['3:189', '5:17', '5:18', '5:120', '24:42', '42:49', '45:27', '48:14'];
    const rows = keys.map(key => treeData.ayat.find(ayah => ayah.key === key)!);
    const contexts = sharedByAll(treeContexts(rows as never));
    const phraseLink = (n: number, word: RegExp) => {
      const { ayah, match } = contexts[n];
      const at = ayah.words.findIndex((item, i) => word.test(normalizeWord(item)) && /^ملك/.test(normalizeWord(ayah.words[i + 1] ?? '')));
      return match!.links![at]?.link;
    };
    const first = phraseLink(0, /لله/);
    expect(first).toBeDefined();
    for (let n = 1; n < keys.length; n++) expect([keys[n], phraseLink(n, /لله/)]).toEqual([keys[n], first]);
  });
});

describe('small words (owner 2026-12-12: «من»، «لا» and their like are not matched on their own)', () => {
  const sharedOf = (...keys: string[]) => sharedByAll(ayahContexts(treeData.ayat as BranchAyah[], keys));
  const linked = (context: AyahContext) => context.ayah.words.filter((_, i) => context.match!.links![i]).map(normalizeWord);

  it('leaves «من» unlinked where it only lines up: «من ولي» and «لمن الظالمين» (2:120, 2:145)', () => {
    const [first, second] = sharedOf('2:120', '2:145');
    const linkBefore = (context: AyahContext, next: string) => context.match!.links![context.ayah.words.map(normalizeWord).indexOf(next) - 1];
    expect(linkBefore(first, 'العلم')).toBeDefined();
    expect(linkBefore(first, 'ولي')).toBeUndefined();
    expect(linkBefore(second, 'الظلمين')).toBeUndefined();
  });

  it('leaves «ولا» unlinked where it only lines up: «ولا هم يحزنون» and «ولا يشقى» (2:38, 20:123)', () => {
    for (const context of sharedOf('2:38', '20:123')) {
      expect(linked(context)).toContain('فلا');
      expect(linked(context)).not.toContain('ولا');
    }
  });

  it('shows «من» against «في» as the difference between 16:84 and 16:89, with the phrase around it linked', () => {
    const [min, fi] = sharedOf('16:84', '16:89');
    expect(linked(min)).toEqual(['ويوم', 'نبعث', 'كل', 'امه', 'شهيدا']);
    expect(linked(fi)).toEqual(linked(min));
  });

  it('keeps a small word of a phrase that changes, adds or drops one word before it (113:3 and 113:5, 3:117 and 7:160)', () => {
    for (const context of sharedOf('113:3', '113:5')) expect(linked(context)).toContain('اذا');
    for (const context of sharedOf('3:117', '7:160')) expect(linked(context)).toContain('ولكن');
  });

  it.each([
    ['2:173', '6:145', 'ان', 'فان', 'غفور'],
    ['10:60', '27:73', 'ان', 'وان', 'فضل'],
    ['5:36', '39:47', 'لو', 'ولو', 'الارض'],
    ['17:15', '39:41', 'من', 'فمن', 'اهتدي'],
  ])('keeps the link where only «و» or «ف» in front differs, before a phrase they share: %s and %s, «%s» and «%s»', (first, second, bare, prefixed, next) => {
    const contexts = sharedOf(first, second);
    const before = contexts.map((context, n) => {
      const words = context.ayah.words.map(normalizeWord);
      const at = words.lastIndexOf([bare, prefixed][n], words.lastIndexOf(next));
      return context.match!.links![at];
    });
    expect(before[0]?.kind).toBe('root');
    expect(before[1]?.link).toBe(before[0].link);
  });

  it('keeps small words that are all two ayat share, such as «في ذلك» (50:37 and 89:5)', () => {
    for (const context of sharedOf('50:37', '89:5')) expect(linked(context)).toEqual(expect.arrayContaining(['في', 'ذلك']));
  });

  it('links a small word only beside another linked word in one of the two ayat, over every tree of two ayat', () => {
    const byKey = new Map((treeData.ayat as BranchAyah[]).map(item => [item.key, item]));
    const pairs = treeData.trees.map(tree => [...new Set(tree.occurrences.map(o => o.key))]).filter(keys => keys.length === 2);
    expect(pairs.length).toBeGreaterThan(0);
    for (const keys of pairs) {
      const sides = sharedByAll(keys.map(key => ({ ayah: byKey.get(key)!, before: null, after: null }))).map(({ ayah, match }) => ({ ayah, links: match!.links! }));
      const placeOf = (side: typeof sides[number], link: string) => Number(Object.keys(side.links).find(i => side.links[+i].link === link));
      const alone = Object.entries(sides[0].links).filter(([i, { link }]) => {
        const places = sides.map(side => placeOf(side, link));
        const whole = sides.some(side => side.ayah.words.length === 1);
        return !isContent(sides[0].ayah, +i) && !whole && places.some(at => at > 0) && !sides.some((side, n) => [-2, -1, 1, 2].some(step => side.links[places[n] + step]));
      });
      expect(alone.map(([i]) => `${keys.join(' ')}: ${sides[0].ayah.words[+i]}`)).toEqual([]);
    }
  });
});
