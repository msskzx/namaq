import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { nodeGraphDb } from '../../scripts/graph/nodeGraphDb';
import { insertSearch, search, searchSchema, type SearchArea, type SearchRow } from './search';

function searchDb<Area extends SearchArea>(area: Area, rows: SearchRow[Area][]) {
  const db = new DatabaseSync(':memory:');
  db.exec(searchSchema(area));
  insertSearch(db, area, rows);
  return nodeGraphDb(db);
}

const route = (kind: string, ref: string, text: string, part = 0) => ({ kind, ref, part, text });
const refsOf = (groups: Awaited<ReturnType<typeof search>>) => groups.map(({ kind, hits }) => [kind, hits.map(({ ref }) => ref)]);

describe('the search of the hadith area', () => {
  it('puts the words in their typed order before the same words apart', async () => {
    const db = searchDb('hadith', [
      route('bukhari', '1', 'الرَّحْمَةُ جَعَلَهَا اللَّهُ، جَعَلَ الرَّحْمَةَ'),
      route('bukhari', '6000', 'حَدَّثَنَا الْحَكَمُ بْنُ نَافِعٍ قَالَ: سَمِعْتُ رَسُولَ اللَّهِ ﷺ يَقُولُ: جَعَلَ اللَّهُ الرَّحْمَةَ مِائَةَ جُزْءٍ'),
    ]);
    const [{ total, hits }] = await search(db, 'hadith', { query: 'جعل الله الرحمة', limit: 5 });
    expect(total).toBe(2);
    expect(hits).toEqual([{ ref: '6000', part: 0, together: true, inside: false, order: 0 }, { ref: '1', part: 0, together: false, inside: false, order: 1 }]);
  });

  it('puts the whole last word before a longer word that begins with it', async () => {
    const db = searchDb('hadith', [route('muslim', '1', 'قال عمرو'), route('muslim', '2', 'قال عمر بن الخطاب رضي الله عنه يوما')]);
    expect(refsOf(await search(db, 'hadith', { query: 'قال عمر', limit: 5 }))).toEqual([['muslim', ['2', '1']]]);
  });

  it('finds a word under its article and joined letters, and never inside another word', async () => {
    const db = searchDb('hadith', [route('muslim', '1', 'وَالتَّائِبُ'), route('muslim', '2', 'أَمَرَ بِالصَّلَاةِ'), route('muslim', '3', 'كِتَابٌ')]);
    expect(refsOf(await search(db, 'hadith', { query: 'صلاة', limit: 5 }))).toEqual([['muslim', ['2']]]);
    expect(await search(db, 'hadith', { query: 'تاب', limit: 5 })).toEqual([]);
  });

  it.each(['عايشة', 'عايشه', 'ام المومنين', 'ابو هريرة', 'بن عباس', 'سوال'])('finds «%s», whatever its hamza or its case (owner, 2026-12-24)', async query => {
    const db = searchDb('hadith', [route('bukhari', '1', 'عَنْ أَبِي هُرَيْرَةَ وَابْنِ عَبَّاسٍ عَنْ عَائِشَةَ أُمِّ الْمُؤْمِنِينَ: السُّؤَالُ'), route('bukhari', '2', 'قال أبو بكر')]);
    expect(refsOf(await search(db, 'hadith', { query, limit: 5 }))).toEqual([['bukhari', ['1']]]);
  });

  it('gives a hadith once, with its route that matches best', async () => {
    const db = searchDb('hadith', [route('bukhari', '1', 'النية في الأعمال كلها', 0), route('bukhari', '1', 'إنما الأعمال بالنية', 1), route('bukhari', '2', 'الأعمال')]);
    const [{ total, hits }] = await search(db, 'hadith', { query: 'الأعمال بالنية', limit: 5 });
    expect(total).toBe(1);
    expect(hits).toEqual([{ ref: '1', part: 1, together: true, inside: false, order: 0 }]);
  });

  it('limits each kind by itself, counts all its matches, and pages through them', async () => {
    const db = searchDb('hadith', [...['1', '2', '3'].map(ref => route('bukhari', ref, 'الصبر ضياء')), route('muslim', '1', 'الصبر ضياء')]);
    const query = 'الصبر';
    const first = await search(db, 'hadith', { query, limit: 2 });
    expect(refsOf(first)).toEqual([['bukhari', ['1', '2']], ['muslim', ['1']]]);
    expect(first.map(({ total }) => total)).toEqual([3, 1]);
    expect(refsOf(await search(db, 'hadith', { query, limit: 2, offset: 2 }))).toEqual([['bukhari', ['3']]]);
    expect(refsOf(await search(db, 'hadith', { query, kinds: ['muslim'], limit: 2 }))).toEqual([['muslim', ['1']]]);
  });

  it('gives every match when no limit is asked, with one order across the kinds', async () => {
    const db = searchDb('hadith', [route('bukhari', '1', 'ضياء كله الصبر'), route('bukhari', '2', 'الصبر عند الصدمة وهو ضياء'), route('muslim', '1', 'الصبر ضياء')]);
    const hits = (await search(db, 'hadith', { query: 'الصبر ضياء' })).flatMap(({ kind, hits }) => hits.map(({ ref, order }) => ({ kind, ref, order })));
    expect(hits).toHaveLength(3);
    expect(hits.find(({ order }) => order === 0)).toMatchObject({ kind: 'muslim', ref: '1' });
    expect(hits.map(({ order }) => order).sort()).toEqual([0, 1, 2]);
  });

  it('answers an unfinished or odd query without an error', async () => {
    const db = searchDb('hadith', [route('muslim', '1', 'الدين النصيحة')]);
    for (const query of ['', ' ', 'ا', '"', '* AND (', 'NEAR']) expect(await search(db, 'hadith', { query, limit: 5 })).toEqual([]);
    expect(refsOf(await search(db, 'hadith', { query: '«الدين" النص', limit: 5 }))).toEqual([['muslim', ['1']]]);
  });
});

describe('the search of the entries', () => {
  const db = searchDb('entry', [
    { kind: 'person', ref: 'abu-hurayra', title: 'أبو هريرة', text: 'حمل عن النبي ﷺ علما كثيرا وصحب عمر' },
    { kind: 'person', ref: 'umar', title: 'عمر بن الخطاب' },
    { kind: 'bab', ref: '2/1', parent: '2', title: 'باب إيمان عمر' },
    { kind: 'bab', ref: '3/1', parent: '3', title: 'باب فضل عمر' },
  ]);

  it('puts a word of the title before the same word in the text', async () => {
    expect(refsOf(await search(db, 'entry', { query: 'عمر', kinds: ['person'], limit: 5 }))).toEqual([['person', ['umar', 'abu-hurayra']]]);
  });

  it('finds a name typed as one word, and only where its words stand together', async () => {
    expect(refsOf(await search(db, 'entry', { query: 'ابوهريرة', limit: 5 }))).toEqual([['person', ['abu-hurayra']]]);
    const routes = searchDb('hadith', [
      route('muslim', '1', 'قام أبو حفص وبكر'), route('muslim', '2', 'جَاءَ عُمَرُ وَأَبُو بَكْرٍ'), route('muslim', '3', 'عمر قال: أبو بكر الصديق'), route('muslim', '4', 'قال أبو بكر الصديق'),
    ]);
    const [{ hits }] = await search(routes, 'hadith', { query: 'ابوبكر', limit: 5 });
    expect(new Set(hits.map(({ ref }) => ref))).toEqual(new Set(['2', '3', '4']));
    expect(refsOf(await search(routes, 'hadith', { query: 'قال ابوبكر', limit: 5 }))).toEqual([['muslim', ['4', '3']]]);
  });

  it('stays inside one parent when asked', async () => {
    expect(refsOf(await search(db, 'entry', { query: 'عمر', parent: '3', limit: 5 }))).toEqual([['bab', ['3/1']]]);
  });
});
