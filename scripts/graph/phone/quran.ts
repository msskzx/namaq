import type { GharibData } from '../../../shared/quran/gharib';
import { gharibMarks } from '../../quran/gharibMarks';
import { readFileSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';
import verdicts from '../../../shared/data/quran/branchVerdicts.json';
import { withConjunctions, withRoots } from '../../../shared/quran/branches';
import { corpusWordsAt, wordsOnly } from '../../../shared/quran/quranText/ayahWords';
import { wordLemmas } from '../../../src/lib/quran/lemmas';
import { readAyat, wordKey } from '../../../src/lib/quran/similar';
import { branchCorpus } from '../../quran/buildBranches';
import { spellingForWords } from '../../quran/madinaSpelling';
import { readGroups } from '../../quran/readGroups';

export function writeQuran(db: DatabaseSync) {
  const verses = db.prepare(`SELECT a.address, a.page, json_extract(e.record, '$.witness.payload.text') AS text
    FROM ayah a JOIN evidence e ON e.id = a.ref ORDER BY a.surah, a.verse`).all() as { address: string; page: number; text: string }[];
  const morphology = readFileSync('data/quran/quranic-corpus-morphology-0.4.txt', 'utf8');
  const locations = readAyat(morphology);
  if (verses.length !== locations.length || locations.some(({ surah, ayah }, i) => verses[i].address !== surah + ':' + ayah))
    throw Error('Quran morphology does not match the selected ayat');
  const words = verses.map(v => ({ key: v.address, page: v.page, words: wordsOnly(v.text.split(' ')) }));
  const spell = spellingForWords(words.flatMap(v => v.words));
  const { lemmas, ayat: ids } = wordLemmas(morphology);
  const { ayat, trees, subtrees } = branchCorpus(withRoots(withConjunctions(words, morphology, corpusWordsAt), morphology, corpusWordsAt));
  const groups = readGroups(ayat, morphology);

  db.exec(`ALTER TABLE ayah ADD COLUMN branch TEXT CHECK(json_valid(branch) OR branch IS NULL);
    ALTER TABLE ayah ADD COLUMN lemma_ids TEXT;
    ALTER TABLE ayah ADD COLUMN word_keys TEXT;
    CREATE TABLE quran_item(kind TEXT NOT NULL, ordinal INTEGER NOT NULL,
      record TEXT NOT NULL CHECK(json_valid(record)), PRIMARY KEY(kind, ordinal)) STRICT, WITHOUT ROWID`);
  const update = db.prepare('UPDATE ayah SET branch = ?, lemma_ids = ?, word_keys = ? WHERE address = ?');
  ayat.forEach(({ key, page: _page, words: _words, next: _next, ...branch }, i) => {
    const location = locations[i];
    const keys = location.words.map((_, word) => wordKey(location, word) ?? '').join(' ');
    const indices = ids[location.surah - 1][location.ayah - 1];
    if (update.run(JSON.stringify(branch), indices, keys, key).changes !== 1) throw Error('Missing branch ayah ' + key);
  });
  const insert = db.prepare('INSERT INTO quran_item VALUES (?, ?, ?)');
  const put = (kind: string, i: number, item: unknown) => insert.run(kind, i, JSON.stringify(item));
  put('notice', 0, morphology.split(/\r?\n/).filter(line => line.startsWith('#')).join('\n'));
  lemmas.forEach(([name, count, root], i) => put('lemma', i, [spell(name), count, root]));
  trees.forEach(({ text, ...tree }, i) => put('tree', i, tree.family ? { ...tree, text } : tree));
  subtrees.forEach(({ text, ...subtree }, i) => put('subtree', i, { ...subtree, length: text.split(' ').length }));
  groups.forEach(({ text: _text, tree: { text: _title, ...tree }, ...group }, i) => put('group', i, { ...group, tree }));
  Object.entries(verdicts.trees).forEach((entry, i) => put('verdict', i, entry));
}

export function writeGharibWords(db: DatabaseSync, gharib: GharibData) {
  const { out } = gharibMarks(gharib);
  db.prepare("INSERT INTO quran_item VALUES ('gharibWords', 0, ?)").run(JSON.stringify(out));
}
