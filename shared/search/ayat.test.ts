import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { nodeGraphDb } from '../../scripts/graph/nodeGraphDb';
import { indexAyat, searchAyat } from '../quran/ayahSearch';
import { pageAyat } from '../quran/branches';
import { normalizeWord } from '../quran/normalize';
import { printedPages } from '../quran/quranData';
import { matchedAyahWords } from './ayat';
import { insertSearch, search, searchSchema } from './search';
import type { SearchRequest } from './tables';

const ayat = pageAyat(printedPages());
const indexed = indexAyat(ayat);
const wordsAt = new Map(ayat.map(({ key, words }) => [key, words]));
const raw = new DatabaseSync(':memory:');
raw.exec(searchSchema('ayah'));
insertSearch(raw, 'ayah', ayat.map(({ key, words }) => ({ kind: 'ayah', ref: key, parent: key.split(':')[0], words })));
const db = nodeGraphDb(raw);

const ALL = ayat.length;
const find = async (query: string, more: Partial<SearchRequest> = {}) => (await search(db, 'ayah', { query, limit: ALL, ...more }))[0] ?? { total: 0, hits: [] };
const refs = async (query: string, more?: Partial<SearchRequest>) => (await find(query, more)).hits.map(({ ref }) => ref);
const marked = (ref: string, query: string) => matchedAyahWords(wordsAt.get(ref)!, query).map(({ from, to }) => wordsAt.get(ref)!.slice(from, to + 1).map(normalizeWord).join(' '));

describe('the search of the ayat', () => {
  it.each(['الحي القيوم', 'لا تأخذه سنة', 'حمد لله رب', 'خلق السماوات', 'السموات', 'فبأي آلاء ربكما تكذبان', 'صرط', 'صراط', 'الصلاة', 'الزكاة',
    'غلام', 'إبراهيم', 'آدم', 'موسى', 'التوراة', 'كتاب', 'مالك', 'القرآن', 'الذين امنوا', 'يا أيها الذين', 'هؤلاء', 'ماء', 'سأل', 'الملائكة', 'غفور رحيم', 'ق والقرآن',
    'الآخرة', 'بالآخرة', 'لآيات', 'الآخرين', 'الاخرة', 'الدار الآخرة', 'الذي ببكة', 'الآخرة خير لك',
    'قل رب', 'قل الحمد لله', 'لله ملك السماوات', 'لله الأسماء الحسنى', 'كم أهلكنا', 'ذي القربى', 'ذو حظ', 'تب علينا', 'هو العزيز الرحيم',
    'لا تعقلون', 'لم يأتكم', 'إذا كنا ترابا', 'تعبدون من دون الله',
  ])('finds every ayah that the search in memory finds for «%s»', async query => {
    const found = new Set(await refs(query));
    expect(searchAyat(indexed, query, ALL).hits.map(({ key }) => key).filter(key => !found.has(key))).toEqual([]);
  });

  it('puts the words together in their typed order first, each part in mushaf order', async () => {
    const { hits } = await find('الصراط المستقيم');
    expect(hits.slice(0, 2)).toEqual(['1:6', '37:118'].map((ref, order) => ({ ref, part: 0, together: true, inside: false, order })));
    expect(hits[2]).toMatchObject({ together: false, inside: false });
  });

  it.each([['رب العالمين', '37:87'], ['هو العزيز الرحيم', '26:9'], ['لا تعقلون', '2:44'], ['لم يأتكم', '67:8']])('sees «%s» together in %s, whose first word has a letter joined to it', async (query, ref) => {
    expect((await find(query)).hits.find(hit => hit.ref === ref)).toMatchObject({ together: true });
  });

  it('puts an ayah with the letters inside another word after those with the word', async () => {
    const { hits } = await find('سأل');
    const inside = hits.findIndex(hit => hit.inside);
    expect(hits.findIndex(({ ref }) => ref === '70:1')).toBeLessThan(inside);
    expect(hits.findIndex(({ ref }) => ref === '2:189')).toBeGreaterThanOrEqual(inside);
    expect(hits.slice(inside).every(hit => hit.inside)).toBe(true);
  });

  it.each([['المومنون', 'المؤمنون'], ['مومنين', 'مؤمنين'], ['الملايكة', 'الملائكة'], ['بني اسراييل', 'بني إسرائيل']])('finds «%s», typed without its hamza, like «%s»', async (typed, written) => {
    expect((await refs(typed)).slice(0, 5)).toEqual((await refs(written)).slice(0, 5));
  });

  it('finds «القران» in more than the one ayah that spells it so (owner, 2026-12-24)', async () => {
    expect(await refs('القران')).toEqual(expect.arrayContaining(['2:185', '17:9', '75:18']));
    expect(searchAyat(indexed, 'القران', ALL).hits.map(({ key }) => key)).toEqual(expect.arrayContaining(['2:185', '17:9']));
  });

  it('puts a finished last word before a longer one', async () => {
    expect((await refs('الم'))[0]).toBe('2:1');
    const said = await refs('قل هو');
    expect(said.indexOf('112:1')).toBeLessThan(said.indexOf('2:111'));
  });

  it.each([['ذو القرنين', '18:83'], ['ابو لهب', '111:1'], ['عيسى بن مريم', '2:87']])('finds «%s» in %s, where the name is declined or written with ابن', async (query, ref) => {
    expect(await refs(query)).toContain(ref);
  });

  it('finds «الليل», which the mushaf writes with one ل', async () => {
    expect(await refs('الليل')).toContain('92:1');
    expect(await refs('والليل')).toContain('92:1');
  });

  it.each([['الآن', '2:71'], ['آل', '2:49']])('finds «%s», whose آ the mushaf writes in its own way, in %s', async (query, ref) => {
    expect(await refs(query)).toContain(ref);
  });

  it('does not take the end of a joined pronoun for a word', async () => {
    expect((await find('كم')).hits.find(({ ref }) => ref === '109:6')).toMatchObject({ inside: true });
  });

  it('finds a name typed as one word, on every page of the hits', async () => {
    const apart = await refs('بني اسرائيل');
    expect(await refs('بنياسرائيل')).toEqual(apart);
    expect(await refs('بنياسرائيل', { limit: 3, offset: 3 })).toEqual(apart.slice(3, 6));
    expect(marked('19:34', 'ابنمريم')).toEqual(marked('19:34', 'ابن مريم'));
  });

  it('stays inside one surah, and pages without changing the way it matches', async () => {
    const { total, hits } = await find('الرحمن', { parent: '55', limit: 1 });
    expect([total, hits.map(({ ref }) => ref)]).toEqual([1, ['55:1']]);
    expect(await refs('الرحمن', { limit: 5, offset: ALL })).toEqual([]);
    expect(await refs('الرحمن', { limit: 2, offset: 1 })).toEqual((await refs('الرحمن')).slice(1, 3));
  });

  it.each([['القران', '42', '42:7'], ['سال', '12', '12:50']])('finds «%s» in surah %s by its loose letters, though another surah has the word as typed', async (query, parent, ref) => {
    expect((await refs(query)).some(found => !found.startsWith(`${parent}:`))).toBe(true);
    expect(await refs(query, { parent })).toContain(ref);
  });

  it('waits for a letter after the first, and after the article', async () => {
    for (const query of ['', 'ق', 'ال', 'ا"ل', '"', 'baqara']) expect(await refs(query)).toEqual([]);
  });
});

describe('matchedAyahWords', () => {
  it.each([
    ['2:255', 'الحي القيوم', ['الحي القيوم']],
    ['2:164', 'خلق السماوات', ['خلق السموت']],
    ['2:181', 'بعد ما سمعه', ['بعد ما سمعه']],
    ['2:189', 'سأل', ['يسلونك']],
    ['1:7', 'صراط', ['صرط']],
    ['50:1', 'ق والقرآن', ['ق والقرءان']],
    ['2:2', 'المتقين الكتاب', ['الكتب', 'للمتقين']],
  ])('marks in %s the words of «%s»', (ref, query, words) => {
    expect(marked(ref, query)).toEqual(words);
  });

  it('marks something in every ayah found', async () => {
    for (const query of ['ماء', 'الذين امنوا', 'موسى', 'رحم'])
      expect((await refs(query)).filter(ref => !marked(ref, query).length)).toEqual([]);
  });
});
