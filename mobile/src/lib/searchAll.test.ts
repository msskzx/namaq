import { describe, expect, it } from 'vitest';
import { searchApp, type AppHit } from './searchAll';
import { PROPHET_EVENTS } from './later';

const group = (query: string, kind: string) => searchApp(query).find(found => found.kind === kind)?.hits ?? [];

describe('the app search on the bundled data', () => {
  it('lists the surah first when the query names one', () => {
    const groups = searchApp('البقرة');
    expect(groups[0].kind).toBe('surah');
    expect(groups[0].hits[0]).toMatchObject({ number: 2 });
  });

  it('finds ayat, the word, trees and, where the stories page ships, prophets\' events for «فرعون»', () => {
    expect(group('فرعون', 'ayah').length).toBeGreaterThan(3);
    expect(group('فرعون', 'word')).toContainEqual(expect.objectContaining({ name: 'فِرۡعَوۡن', count: 74 }));
    expect(group('فرعون', 'tree').length).toBeGreaterThan(0);
    const drowning = expect.objectContaining({ slug: 'musa', title: 'إغراق فرعون وجنوده' });
    if (PROPHET_EVENTS) expect(group('فرعون', 'event')).toContainEqual(drowning);
    else expect(group('فرعون', 'event')).toEqual([]);
  });

  it('finds compare pages by story name and Tuhfa verses by their words', () => {
    expect(group('موسى وفرعون', 'compare')).toContainEqual(expect.objectContaining({ a: 7, b: 26 }));
    expect(group('الإظهار', 'tuhfa').length).toBeGreaterThan(0);
  });
});

it('finds the people and the stories of a name typed as one word', () => {
  expect(group('ابوبكر', 'person')).toEqual(group('ابو بكر', 'person'));
  expect(group('ابوبكر', 'person')).toContainEqual(expect.objectContaining({ slug: 'abu-bakr-as-siddiq' }));
  expect(group('ابوبكر', 'sira')).toEqual(group('ابو بكر', 'sira'));
});

describe('adhkar in the app search', () => {
  it('finds an adhkar card by its words, with the tab it opens on', () => {
    expect(group('أنت السلام ومنك السلام', 'adhkar')).toEqual([expect.objectContaining({ id: 'prayer-peace', occasion: 'after-prayer' })]);
    expect(group('بك أصبحنا', 'adhkar')).toContainEqual(expect.objectContaining({ id: 'morning-by-you', occasion: 'morning' }));
  });

  it('leaves the Quran selection to the ayat, so no Quran text is listed as an adhkar', () => {
    expect(group('قل هو الله أحد', 'adhkar')).toEqual([]);
  });
});

describe('trees in the app search', () => {
  it('keeps to trees that hold the words as typed when there are some', () => {
    const trees = group('فرعون', 'tree') as { text: string }[];
    expect(trees.length).toBeGreaterThan(0);
    expect(trees.every(tree => tree.text.includes('فِرۡعَوۡن'))).toBe(true);
  });

  it('finds a sira chapter by its name before the stories in it (owner, 2026-11-23: «الوفود», «حجة الوداع»)', () => {
    expect(group('الوفود', 'sira')[0]).toMatchObject({ chapter: 'الوفود' });
    expect(group('حجة الوداع', 'sira')[0]).toMatchObject({ chapter: 'حجة الوداع' });
    expect(group('حجة الوداع', 'sira')).toContainEqual(expect.objectContaining({ slug: 'the-sermon-of-the-farewell-hajj' }));
  });
});

describe('people, battles and hadith in the app search (owner, 2026-11-24: it found none of them)', () => {
  it('finds a person by kunya, listed before the ayat since names are few and exact', () => {
    expect(group('أبو بكر', 'person')).toContainEqual(expect.objectContaining({ slug: 'abu-bakr-as-siddiq' }));
    const kinds = searchApp('أبو بكر').map(found => found.kind);
    if (kinds.includes('ayah')) expect(kinds.indexOf('person')).toBeLessThan(kinds.indexOf('ayah'));
  });

  it('finds a battle by its name', () => {
    expect(group('بدر', 'battle').length).toBeGreaterThan(0);
    expect(group('بدر', 'battle').every(hit => 'name' in hit && hit.name.includes('بدر'))).toBe(true);
  });

  it('finds one of the Forty by its words and a Sahih bab by its heading, each with where it opens', () => {
    expect(group('إنما الأعمال بالنيات', 'hadith')).toContainEqual(expect.objectContaining({ book: 'forty', n: 1 }));
    expect(group('سدوا الأبواب', 'hadith')).toContainEqual(expect.objectContaining({ book: 'bukhari', kitab: expect.any(Number) }));
  });

  it('lists no hadith for a number, which holds no Arabic word to match', () => {
    expect(group('12', 'hadith')).toEqual([]);
  });

  it('keeps Muslim\'s babs when al-Bukhari alone could fill the list', () => {
    expect(group('الصلاة', 'hadith')).toContainEqual(expect.objectContaining({ book: 'muslim' }));
  });
});

describe('the rest of the app in the search (release plan: terms, qira\'at, openings, oaths, scenes, dictionary)', () => {
  it('finds a balagha term by a word of its name', () => {
    expect(group('الاستعارة', 'balagha')).toContainEqual(expect.objectContaining({ title: 'التشبيه والاستعارة' }));
  });

  it('finds a hadith term by its name and by the words of its Bayquniyya verse', () => {
    expect(group('المعضل', 'mustalah')).toContainEqual({ kind: 'mustalah', name: 'المعضل' });
    expect(group('الساقط منه اثنان', 'mustalah')).toContainEqual({ kind: 'mustalah', name: 'المعضل' });
  });

  it('finds a qira\'at place by a word read there, opening on that ayah', () => {
    expect(group('يخادعون', 'qiraat')).toContainEqual(expect.objectContaining({ key: '2:9' }));
  });

  it('shows the reading as typed, so «وكتابه» shows that reading and «وكتبه» shows Hafs\'s', () => {
    const at = (query: string) => (group(query, 'qiraat') as Extract<AppHit, { kind: 'qiraat' }>[]).find(hit => hit.key === '2:285')?.words;
    expect(at('وكتابه')).toEqual([expect.objectContaining({ hafs: false })]);
    expect(at('وكتبه')).toEqual([expect.objectContaining({ hafs: true })]);
  });

  it('lists no qira\'at place for a surah name alone, which the surah row already opens', () => {
    expect(group('الفاتحة', 'qiraat')).toEqual([]);
  });

  it('finds a surah opening card by the words it opens with', () => {
    expect(group('الحمد لله', 'opening')).toContainEqual(expect.objectContaining({ id: 'hamd' }));
  });

  it('finds an oath by its ayah typed in today\'s spelling (ضحاها for the mushaf\'s ضحىٰها)', () => {
    expect(group('والشمس وضحاها', 'oath')).toContainEqual(expect.objectContaining({ id: '91:1' }));
  });

  it('finds a scene by the words of its ayah, and every scene by the word «مشاهد»', () => {
    expect(group('بحر لجي', 'scene')).toEqual([expect.objectContaining({ id: '24:40' })]);
    expect(group('مشاهد', 'scene').length).toBeGreaterThan(1);
  });

  it('finds the dictionary entry of a root', () => {
    expect(group('كتب', 'lexicon').length).toBeGreaterThan(0);
  });

  it('leaves out the kinds a page does not keep (the Quran tab drops the dictionary)', () => {
    expect(searchApp('كتب', kind => kind !== 'lexicon').some(found => found.kind === 'lexicon')).toBe(false);
  });
});
