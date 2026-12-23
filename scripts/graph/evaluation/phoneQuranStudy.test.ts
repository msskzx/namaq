import { evidenceSchema } from '../writers/evidence';
import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';
import { quranStudyReader } from '../../../mobile/src/lib/graph/quranStudy';
import { wordsOnly } from '../../../shared/quran/quranText/ayahWords';
import { buildMeanings } from '../../quran/buildGharib';
import { skeleton } from '../../quran/irabUkbari';
import { loadQuranStudy, loadQuranText } from '../../../mobile/src/lib/loadQuran';
import { branchAyat, treeData, printedPages, groupData, wordData, wordKeys, gharibData, gharibMarks, reviewData, readingData, sadiText } from '../../../shared/quran/quranData';
import { sadiPassages } from '../../../src/lib/knowledge/domains/tafsir';
import verdicts from '../../../shared/data/quran/branchVerdicts.json';
import source from '../../../shared/quran/mutashabih/evidence.json';
import { ayahIndex, mushafLayout } from '../../../src/lib/knowledge/domains/quran';
import { readFileSync } from 'node:fs';
import { prepareQuran } from '../assembly/comparisonPools';
import { writeQuran } from '../../app/quran';
import { nodeGraphDb } from '../nodeGraphDb';

it('keeps branch references, reviewed omissions, word positions and attributed comparisons with the selected verses', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE ayah(address TEXT PRIMARY KEY, surah INTEGER, verse INTEGER, page INTEGER, ref TEXT);
      ${evidenceSchema}
      CREATE TABLE mushaf_page(page INTEGER PRIMARY KEY, record TEXT)`);
    const verse = db.prepare('INSERT INTO ayah VALUES (?, ?, ?, ?, ?)');
    const evidence = db.prepare('INSERT INTO evidence VALUES (?, ?)');
    const page = db.prepare('INSERT INTO mushaf_page VALUES (?, ?)');
    const layout = mushafLayout();
    for (const row of layout.pages) page.run(row.page, JSON.stringify(row));
    const passages = sadiPassages();
    for (const payload of passages.toReversed()) evidence.run(payload.id, JSON.stringify({ witness: { payload } }));
    const index = ayahIndex();
    for (const payload of [...index.values()].reverse()) {
      verse.run(payload.address, ...payload.address.split(':').map(Number), payload.start.page, payload.id);
      evidence.run(payload.id, JSON.stringify({ witness: { payload } }));
    }
    const prepared = prepareQuran([...index.values()].map(v => ({
      key: v.address, page: v.start.page, words: wordsOnly(v.text.split(' ')),
    })), readFileSync('data/quran/quranic-corpus-morphology-0.4.txt', 'utf8'));
    const mushaf = [...index.values()].flatMap(({ address, text }) => {
      const [surah, ayah] = address.split(':').map(Number);
      return wordsOnly(text.split(' ')).map((token, at) => ({ surah, ayah, text: token, at, skeleton: skeleton(token) }));
    });
    const { gharib } = buildMeanings(mushaf, prepared.corpus.ayat);
    db.exec('SAVEPOINT incomplete; DELETE FROM ayah WHERE rowid = 1');
    expect(() => writeQuran(db, prepared, gharib)).toThrow('Quran morphology does not match');
    db.exec('ROLLBACK TO incomplete; RELEASE incomplete');
    writeQuran(db, prepared, gharib);
    const phone = nodeGraphDb(db);
    const study = quranStudyReader(phone);
    db.exec("SAVEPOINT marks; DELETE FROM quran_item WHERE kind='gharibWords'");
    await expect(study.gharib()).rejects.toThrow('Missing or mismatched Gharib edition');
    db.exec('ROLLBACK TO marks; RELEASE marks');
    await loadQuranText(phone);
    await loadQuranStudy(phone);
    expect(gharibData()).toEqual(gharib);
    expect(gharibMarks().source).toEqual(gharib.source);
    expect(Object.keys(gharibMarks().words).length).toBeGreaterThan(0);
    expect(printedPages().map(p => p.juz)).toEqual(layout.pages.map(p => p.juz));
    expect(sadiText()).toEqual(passages);
    expect([...readingData()]).toEqual([...index.values()].filter(v => v.variants.length).map(v => [v.address, v.variants]));
    const ayat = branchAyat();
    const { trees, subtrees } = treeData();
    expect(ayat.map(a => a.key)).toEqual([...index.keys()]);
    const parents = new Set(trees.map(tree => tree.id));
    expect(subtrees.length).toBeGreaterThan(0);
    expect(subtrees.every(s => parents.has(s.parent) && s.keys.every(k => index.has(k)))).toBe(true);
    expect(reviewData()).toEqual(verdicts.trees);
    const quotes = new Map(groupData().flatMap(g => g.citations.map(c => [c.id, c.quote])));
    expect(quotes).toEqual(new Map(source.cases.map(c => [c.id, c.quote])));
    const words = wordData();
    const keys = wordKeys();
    expect(words.lemmas.length).toBeGreaterThan(0);
    expect(ayat.every(({ key }) => {
      const [s, a] = key.split(':').map(n => Number(n) - 1);
      const ids = words.ayat[s][a].split(' ');
      return ids.length === keys[s][a].split(' ').length &&
        ids.every(token => !token || token.split('+').every(id => words.lemmas[Number(id)]));
    })).toBe(true);
  } finally {
    db.close();
  }
});
