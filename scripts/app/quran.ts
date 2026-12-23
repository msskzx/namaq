import type { GharibData } from '../../shared/quran/gharib';
import { gharibMarks } from '../quran/gharibMarks';
import type { DatabaseSync } from 'node:sqlite';
import verdicts from '../../shared/data/quran/branchVerdicts.json';
import { wordLemmas } from '../../src/lib/quran/lemmas';
import type { prepareQuran } from '../graph/assembly/comparisonPools';
import { wordKey } from '../../src/lib/quran/similar';
import { spellingForWords } from '../quran/madinaSpelling';

export function writeQuran(db: DatabaseSync, study: ReturnType<typeof prepareQuran>) {
  const { morphology, locations, corpus: { ayat, trees, subtrees }, groups } = study;
  const verses = db.prepare('SELECT address FROM ayah ORDER BY surah, verse').all();
  if (verses.length !== locations.length || locations.some(({ surah, ayah }, i) => verses[i].address !== surah + ':' + ayah))
    throw Error('Quran morphology does not match the selected ayat');
  const spell = spellingForWords(ayat.flatMap(v => v.words));
  const { lemmas, ayat: ids } = wordLemmas(morphology);
  db.exec(`CREATE TABLE app_ayah(address TEXT PRIMARY KEY REFERENCES ayah(address),
      branch TEXT NOT NULL CHECK(json_valid(branch)), lemma_ids TEXT NOT NULL, word_keys TEXT NOT NULL) STRICT;
    CREATE TABLE quran_item(kind TEXT NOT NULL, ordinal INTEGER NOT NULL,
      record TEXT NOT NULL CHECK(json_valid(record)), PRIMARY KEY(kind, ordinal)) STRICT, WITHOUT ROWID`);
  const insertAyah = db.prepare('INSERT INTO app_ayah VALUES (?, ?, ?, ?)');
  const annotations = ayat.map(({ key, page: _page, words: _words, next: _next, ...branch }, i) => {
    const location = locations[i];
    const keys = location.words.map((_, word) => wordKey(location, word) ?? '').join(' ');
    const indices = ids[location.surah - 1][location.ayah - 1];
    const row = [key, JSON.stringify(branch), indices, keys] as const;
    insertAyah.run(...row);
    return row;
  });
  const insert = db.prepare('INSERT INTO quran_item VALUES (?, ?, ?)');
  const put = (kind: string, i: number, item: unknown) => insert.run(kind, i, JSON.stringify(item));
  put('notice', 0, morphology.split(/\r?\n/).filter(line => line.startsWith('#')).join('\n'));
  lemmas.forEach(([name, count, root], i) => put('lemma', i, [spell(name), count, root]));
  trees.forEach(({ text, ...tree }, i) => put('tree', i, tree.family ? { ...tree, text } : tree));
  subtrees.forEach(({ text, ...subtree }, i) => put('subtree', i, { ...subtree, length: text.split(' ').length }));
  groups.forEach(({ text: _text, tree: { text: _title, ...tree }, ...group }, i) => put('group', i, { ...group, tree }));
  Object.entries(verdicts.trees).forEach((entry, i) => put('verdict', i, entry));
  return annotations;
}

export function writeGharib(db: DatabaseSync, gharib: GharibData) {
  db.prepare("INSERT INTO quran_item VALUES ('gharib', 0, ?)").run(JSON.stringify(gharib));
  const { out } = gharibMarks(gharib);
  db.prepare("INSERT INTO quran_item VALUES ('gharibWords', 0, ?)").run(JSON.stringify(out));
  return { book: gharib, marks: out };
}
