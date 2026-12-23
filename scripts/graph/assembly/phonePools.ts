import { citesOf, heldQuotes } from '../../../shared/siyarCites';
import { siyarPage } from '../../books/buildSiyarCites';
import { writeGharibWords } from './phoneQuran';
import type { DatabaseSync } from 'node:sqlite';
import { readHistory } from '../../../mobile/src/lib/graph/history';
import { graphForty } from '../../../mobile/src/lib/graph/hadithSelections';
import { quranStudyReader } from '../../../mobile/src/lib/graph/quranStudy';
import { readDirectory } from '../../../mobile/src/lib/graphPeople';
import { nodeGraphDb } from '../evaluation/nodeGraphDb';
import { kunyaFacts, laqabFacts } from '../../../shared/tarajimNames';
import { peoplePairs, tiesFor } from '../../../shared/peoplePairs';
import { buildFeedLists } from '../../../shared/buildFeedLists';
import { wordsOnly } from '../../../shared/quran/quranText/ayahWords';
import type { PhonePools } from '../../../shared/quiz/poolData';
import type { readerSelection } from './readerSelection';

export async function writePools(db: DatabaseSync, selection: ReturnType<typeof readerSelection>) {
  const { quran, lexicon, lineage, names, praise, chain } = selection;
  if (!quran || !lexicon) throw Error('Incomplete Quran or dictionary selection');
  const source = nodeGraphDb(db);
  const people = await readDirectory(source);
  const history = await readHistory(source);
  db.exec('CREATE TABLE siyar_quote (page TEXT PRIMARY KEY, passages TEXT NOT NULL CHECK(json_valid(passages)))');
  const save = db.prepare('INSERT INTO siyar_quote VALUES (?, ?)');
  for (const [page, passages] of Object.entries(heldQuotes(citesOf(history), siyarPage))) save.run(page, JSON.stringify(passages));
  const pairs = peoplePairs(people, history.life, history.battles);
  const ties = tiesFor(people);
  const namesOf = (kind: 'kunya' | 'laqab') => {
    const facts = (kind === 'kunya' ? kunyaFacts : laqabFacts)(people);
    return names[kind].map(row => {
      const i = facts.findIndex(f => f.fact.id === row.id && f.name === row.name && f.person.slug === JSON.parse(row.person)[1]);
      if (i < 0) throw Error('Missing name ' + row.id);
      return i;
    });
  };
  const virtue = praise.map(({ ref, person }) => {
    const [, unit, assertion] = JSON.parse(ref);
    const owner = people.find(p => p.slug === JSON.parse(person)[1]);
    const at = owner?.virtues.findIndex(v => v.id === unit + '#' + assertion);
    if (!owner || at === undefined || at < 0) throw Error('Missing virtue ' + ref);
    return owner.slug + ':' + at;
  });
  const entries = await graphForty(source).collection();
  const chains = entries.filter(e => !e.partial && !e.source).flatMap(e =>
    e.records.filter(r => r.book === 'bukhari' && !r.partial && r.isnadEnd && r.isnad).map(r => [e.n, r.number]));
  const hadithChain = chain.map(({ entry, id, at, wrong }): PhonePools['hadithChain'][number] => {
    const index = chains.findIndex(([n, number]) => n === entry && String(number) === JSON.parse(id)[2]);
    if (index < 0) throw Error('Missing chain ' + id);
    return [index, at, wrong];
  });
  const roots = new Map(db.prepare(`SELECT r.root, d.ordinal FROM dictionary_root r
    JOIN dictionary_entry d ON d.ref = r.ref AND d.book = r.book WHERE r.book = 'mukhtar'`).all()
    .map(r => [String(r.root), Number(r.ordinal)]));
  const lengths = new Map(db.prepare(`SELECT a.address, json_extract(e.record, '$.witness.payload.text') AS text
    FROM ayah a JOIN evidence e ON e.id = a.ref`).all().map(r => [String(r.address), wordsOnly(String(r.text).split(' ')).length]));
  const { gharib, ...questions } = quran;
  db.prepare("INSERT INTO quran_item VALUES ('gharib', 0, ?)").run(JSON.stringify(gharib));
  writeGharibWords(db, gharib);
  const feed = buildFeedLists(gharib, lengths, await quranStudyReader(source).words(), root => roots.get(root));
  const pools: PhonePools = {
    ...questions, ...selection.pools, lexicon, virtue, hadithChain, ties, pairs, feed,
    kunya: namesOf('kunya'), laqab: namesOf('laqab'), nasabFill: lineage.nasabFill,
    nasabFathers: lineage.nasabFathers, fatherKeys: lineage.fatherKeys,
  };
  db.exec('CREATE TABLE quiz_pool(kind TEXT PRIMARY KEY, record TEXT NOT NULL CHECK(json_valid(record))) STRICT, WITHOUT ROWID');
  const put = db.prepare('INSERT INTO quiz_pool VALUES (?,?)');
  for (const [kind, rows] of Object.entries(pools)) put.run(kind, JSON.stringify(rows));
}
