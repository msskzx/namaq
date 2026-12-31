import type { DatabaseSync } from 'node:sqlite';
import type { History } from '../../shared/history';
import { graphForty } from '../../mobile/src/lib/graph/hadithSelections';
import { graphMukhtar } from '../../mobile/src/lib/graph/dictionaries';
import { quranStudyReader } from '../../mobile/src/lib/graph/quranStudy';
import { readDirectory } from '../../mobile/src/lib/graph/people';
import { nodeGraphDb } from '../graph/nodeGraphDb';
import { kunyaFacts, laqabFacts } from '../../shared/tarajimNames';
import { peoplePairs, tiesFor } from '../../shared/peoplePairs';
import { buildFeedLists } from '../../shared/buildFeedLists';
import { fold, headingOf } from '../../shared/lexicon/entry';
import { dhikrPool } from '../../shared/quiz/adhkar';
import { rootPool } from '../../shared/quiz/lexiconRootPool';
import type { PhonePools } from '../../shared/quiz/poolData';
import type { readerSelection } from '../graph/assembly/readerSelection';

export async function writePools(db: DatabaseSync, selection: ReturnType<typeof readerSelection>, history: History) {
  const { quran, lexicon, lineage, names, praise, chain } = selection;
  if (!quran || !lexicon) throw Error('Incomplete Quran or dictionary selection');
  const source = nodeGraphDb(db);
  const people = await readDirectory(source);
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
  const lengths = new Map(quran.study.read.map(({ key, words }) => [key, words.length]));
  const { gharib, questions } = quran;
  const words = await quranStudyReader(source).words();
  const feed = buildFeedLists(gharib, lengths, words, root => roots.get(root));
  const mukhtar = graphMukhtar(source);
  const folded = Array.from({ length: mukhtar.size() }, (_, at) => fold(mukhtar.entry(at).raw));
  const lexiconRoot = rootPool(quran.study.corpus.ayat, words, {
    roots: lexicon.roots, heading: at => headingOf(mukhtar.entry(at).heading, mukhtar.entry(at).raw), folded: at => folded[at],
  }, root => roots.get(root));
  const pools: PhonePools = {
    ...questions, ...selection.pools, lexicon, lexiconRoot, virtue, hadithChain, ties, pairs, feed,
    adhkar: dhikrPool(),
    kunya: namesOf('kunya'), laqab: namesOf('laqab'), nasabFill: lineage.nasabFill,
    nasabFathers: lineage.nasabFathers, fatherKeys: lineage.fatherKeys,
  };
  db.exec('CREATE TABLE quiz_pool(kind TEXT PRIMARY KEY, record TEXT NOT NULL CHECK(json_valid(record))) STRICT, WITHOUT ROWID');
  const put = db.prepare('INSERT INTO quiz_pool VALUES (?,?)');
  for (const [kind, rows] of Object.entries(pools)) put.run(kind, JSON.stringify(rows));
  return pools;
}
