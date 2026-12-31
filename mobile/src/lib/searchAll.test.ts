import { describe, expect, it, vi } from 'vitest';
import { booksNamed } from './bookSearch';
import { searchApp, type AppHit } from './searchAll';

vi.mock('./storeBuild', () => ({ STORE_BUILD: false }));

const group = async (query: string, kind: string) => (await searchApp(query)).find(found => found.kind === kind)?.hits ?? [];

describe('the app search on the bundled data', () => {
  it('keeps author dates searchable on the shelf without mixing them into numbered report results', async () => {
    expect(booksNamed('٢٥٦').map(book => book.id)).toContain('bukhari');
    expect(await group('٢٥٦', 'book')).toEqual([]);
  });

  it('lists the surah first when the query names one', async () => {
    const groups = await searchApp('البقرة');
    expect(groups[0].kind).toBe('surah');
    expect(groups[0].hits[0]).toMatchObject({ number: 2 });
  });

  it('finds ayat, the word, trees and the prophet\'s story for «فرعون»', async () => {
    expect((await group('فرعون', 'ayah')).length).toBeGreaterThan(3);
    expect(await group('فرعون', 'word')).toContainEqual(expect.objectContaining({ name: 'فِرۡعَوۡن', count: 74 }));
    expect((await group('فرعون', 'tree')).length).toBeGreaterThan(0);
    expect(await group('فرعون', 'prophet')).toContainEqual(expect.objectContaining({ slug: 'musa' }));
  });

  it('finds compare pages by story name and Tuhfa verses by their words', async () => {
    expect(await group('موسى وفرعون', 'compare')).toContainEqual(expect.objectContaining({ a: 7, b: 26 }));
    expect((await group('الإظهار', 'tuhfa')).length).toBeGreaterThan(0);
  });
});

it('finds the people and the stories of a name typed as one word', async () => {
  expect(await group('ابوبكر', 'person')).toEqual(await group('ابو بكر', 'person'));
  expect(await group('ابوبكر', 'person')).toContainEqual(expect.objectContaining({ slug: 'abu-bakr-as-siddiq' }));
  expect(await group('ابوبكر', 'sira')).toEqual(await group('ابو بكر', 'sira'));
});

describe('adhkar in the app search', () => {
  it('finds an adhkar card by its words, with the tab it opens on', async () => {
    expect(await group('أنت السلام ومنك السلام', 'adhkar')).toEqual([expect.objectContaining({ id: 'prayer-peace', occasion: 'after-prayer' })]);
    expect(await group('بك أصبحنا', 'adhkar')).toContainEqual(expect.objectContaining({ id: 'morning-by-you', occasion: 'morning' }));
  });

  it('leaves the Quran selection to the ayat, so no Quran text is listed as an adhkar', async () => {
    expect(await group('قل هو الله أحد', 'adhkar')).toEqual([]);
  });
});

describe('trees in the app search', () => {
  it('keeps to trees that hold the words as typed when there are some', async () => {
    const trees = (await group('فرعون', 'tree')) as { text: string }[];
    expect(trees.length).toBeGreaterThan(0);
    expect(trees.every(tree => tree.text.includes('فِرۡعَوۡن'))).toBe(true);
  });

  it('finds a sira chapter by its name before the stories in it (owner, 2026-11-23: «الوفود», «حجة الوداع»)', async () => {
    expect((await group('الوفود', 'sira'))[0]).toMatchObject({ chapter: 'الوفود' });
    expect((await group('حجة الوداع', 'sira'))[0]).toMatchObject({ chapter: 'حجة الوداع' });
    expect(await group('حجة الوداع', 'sira')).toContainEqual(expect.objectContaining({ slug: 'the-sermon-of-the-farewell-hajj' }));
  });
});

describe('people, battles and hadith in the app search (owner, 2026-11-24: it found none of them)', () => {
  it('finds a person by kunya, listed before the ayat since names are few and exact', async () => {
    expect(await group('أبو بكر', 'person')).toContainEqual(expect.objectContaining({ slug: 'abu-bakr-as-siddiq' }));
    const kinds = (await searchApp('أبو بكر')).map(found => found.kind);
    if (kinds.includes('ayah')) expect(kinds.indexOf('person')).toBeLessThan(kinds.indexOf('ayah'));
  });

  it('finds a battle by its name', async () => {
    expect((await group('بدر', 'battle')).length).toBeGreaterThan(0);
    expect((await group('بدر', 'battle')).every(hit => 'name' in hit && hit.name.includes('بدر'))).toBe(true);
  });

  it('finds one of the Forty by its words and a Sahih bab by its heading, each with where it opens', async () => {
    expect(await group('إنما الأعمال بالنيات', 'hadith')).toContainEqual(expect.objectContaining({ book: 'forty', n: 1 }));
    expect(await group('سدوا الأبواب', 'hadith')).toContainEqual(expect.objectContaining({ book: 'bukhari', kitab: expect.any(Number) }));
  });

  it('keeps the collection for report numbers and full-text matches', async () => {
    for (const query of ['12', '١٢']) {
      const hits = await group(query, 'hadith');
      for (const book of ['bukhari', 'muslim', 'forty']) expect(hits).toContainEqual(expect.objectContaining({ book, n: 12 }));
    }
    expect((await group('حتى ترفع الفرس حافرها', 'hadith'))[0]).toMatchObject({ book: 'bukhari', n: 6000 });
  });

  it('keeps Muslim\'s babs when al-Bukhari alone could fill the list', async () => {
    expect(await group('الصلاة', 'hadith')).toContainEqual(expect.objectContaining({ book: 'muslim', kitab: expect.any(Number) }));
  });
});

describe('the rest of the app in the search (release plan: terms, qira\'at, openings, oaths, scenes, dictionary)', () => {
  it('finds a balagha term by a word of its name', async () => {
    expect(await group('الاستعارة', 'balagha')).toContainEqual(expect.objectContaining({ title: 'التشبيه والاستعارة' }));
  });

  it('finds a hadith term by its name and by the words of its Bayquniyya verse', async () => {
    expect(await group('المعضل', 'mustalah')).toContainEqual({ kind: 'mustalah', name: 'المعضل' });
    expect(await group('الساقط منه اثنان', 'mustalah')).toContainEqual({ kind: 'mustalah', name: 'المعضل' });
  });

  it('finds a qira\'at place by a word read there, opening on that ayah', async () => {
    expect(await group('يخادعون', 'qiraat')).toContainEqual(expect.objectContaining({ key: '2:9' }));
  });

  it('shows the reading as typed, so «وكتابه» shows that reading and «وكتبه» shows Hafs\'s', async () => {
    const at = async (query: string) => ((await group(query, 'qiraat')) as Extract<AppHit, { kind: 'qiraat' }>[]).find(hit => hit.key === '2:285')?.words;
    expect(await at('وكتابه')).toEqual([expect.objectContaining({ hafs: false })]);
    expect(await at('وكتبه')).toEqual([expect.objectContaining({ hafs: true })]);
  });

  it('lists no qira\'at place for a surah name alone, which the surah row already opens', async () => {
    expect(await group('الفاتحة', 'qiraat')).toEqual([]);
  });

  it('finds a surah opening card by the words it opens with', async () => {
    expect(await group('الحمد لله', 'opening')).toContainEqual(expect.objectContaining({ id: 'hamd' }));
  });

  it('finds an oath by its ayah typed in today\'s spelling (ضحاها for the mushaf\'s ضحىٰها)', async () => {
    expect(await group('والشمس وضحاها', 'oath')).toContainEqual(expect.objectContaining({ id: '91:1' }));
  });

  it('finds a scene by the words of its ayah, and every scene by the word «مشاهد»', async () => {
    expect(await group('بحر لجي', 'scene')).toEqual([expect.objectContaining({ id: '24:40' })]);
    expect((await group('مشاهد', 'scene')).length).toBeGreaterThan(1);
  });

  it('finds the dictionary entry of a root', async () => {
    expect((await group('كتب', 'lexicon')).length).toBeGreaterThan(0);
  });

  it('leaves out the kinds a page does not keep (the Quran tab drops the dictionary)', async () => {
    expect((await searchApp('كتب', kind => kind !== 'lexicon')).some(found => found.kind === 'lexicon')).toBe(false);
  });
});

it.each(['البقرة ٢٥٥', '٢:٢٥٥', '2:255', 'آية الكرسي', 'آيَةُ الْكُرْسِيِّ'])('puts the requested ayah first for %s', async query => {
  const groups = await searchApp(query);
  expect(groups[0]?.hits[0]).toMatchObject({ kind: 'ayah', key: '2:255' });
  const keys = groups[0].hits.flatMap(hit => hit.kind === 'ayah' ? [hit.key] : []);
  expect(keys.filter(key => key === '2:255')).toHaveLength(1);
  if (query === 'البقرة ٢٥٥') expect(keys).toContain('2:67');
});
