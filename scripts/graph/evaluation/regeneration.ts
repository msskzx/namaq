import { publicationInput } from '../assembly/researchReadings';
import { strictEqual } from 'node:assert';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { closureOf, unitLookup } from '../../../src/lib/model/review';
import { allPeople } from '../../../shared/peopleDirectory';
import { allLife, BATTLES, placeTies, PLACES, unpinned } from '../../../shared/history';
import { ayatAt, contested, peopleAt, placesOfPerson, tiesOfAyah } from '../../../shared/placeTies';
import { siraQuestions } from '../../../shared/quiz/sira';
import { search } from '../../../shared/search/search';
import { checksum } from '../../app/checks';
import { enrich } from '../assembly/build';
import { append } from '../assembly/core';
import { assemble } from '../assembly/integrated';
import { previewDecisions, previewSubset, readerSelection } from '../assembly/readerSelection';
import { canonical, ordered } from '../assembly/records';
import { readAnnotations, recoverEvidence } from '../extraction/historyRecovery';
import { classifications } from '../extraction/vocabulary';
import { baseline, phonePath } from '../lock';
import { nodeGraphDb } from '../nodeGraphDb';
import { openContent, phoneDb } from '../openContent';

async function snapshot() {
  const lock = baseline();
  const initial = await assemble();
  const recovered = await recoverEvidence(initial.folders, readAnnotations());
  const research = ordered(enrich(append(initial.graph, recovered), true));
  strictEqual(checksum(research), lock.graph);
  const graph = publicationInput(research);
  const selection = readerSelection(graph, previewDecisions(graph));
  strictEqual(checksum(previewSubset(graph, selection)), lock.phone.selection);
  const { history, stories, references, roster, links } = selection;
  const lookup = unitLookup(initial.folders);
  const review = {
    reconciliation: initial.review,
    excluded: initial.excluded.map(row => {
      const file = lookup(row.unit)?.file;
      const assertion = file?.assertions.find(item => item.id === row.assertion);
      if (!file || !assertion) throw Error('Missing excluded assertion ' + row.unit + '#' + row.assertion);
      return { ...row, assertion, evidence: closureOf(file, assertion, [], lookup) };
    }),
    books: initial.held, vocabulary: classifications(graph).groups,
    history: history.excluded, events: history.held, revelations: selection.held,
    reports: selection.additional.excluded, eventReadings: selection.events.excluded,
    virtues: selection.virtues.held, virtueSources: selection.virtues.excluded,
    bookSources: stories.books.excluded, stories: stories.excluded, references: references.excluded, roster: roster.held, links: links.held,
  };
  const started = performance.now();
  await openContent();
  const opened = performance.now();
  const ties = placeTies();
  const people = allPeople();
  const db = nodeGraphDb(phoneDb);
  const answers = {
    mapped: PLACES, unmapped: unpinned(), people, battles: BATTLES, life: allLife(), ties,
    places: [...Object.keys(PLACES), ...Object.keys(unpinned())].sort().map(id =>
      ({ id, people: peopleAt(ties, id), ayat: ayatAt(ties, id) })),
    byPerson: people.map(({ slug }) => ({ slug, places: placesOfPerson(ties, slug) })),
    byAyah: [...new Set(ties.ayat.map(tie => tie.ayah))].sort().map(id => {
      const rows = tiesOfAyah(ties, id);
      return { id, ties: rows, disputed: contested(rows) };
    }),
    quiz: siraQuestions(() => 0.42),
    ayahSearch: await search(db, 'ayah', { query: 'الحمد لله رب العالمين', parent: '1', limit: 5 }),
    hadithSearch: await search(db, 'hadith', { query: 'جعل الله الرحمة', kinds: ['bukhari'], limit: 5 }),
  };
  console.log({ bytes: statSync(phonePath).size, openMs: opened - started, readerBatchMs: performance.now() - opened });
  const manifest = { node: process.version, dependencies: checksum(JSON.parse(readFileSync('package-lock.json', 'utf8'))), lock };
  for (const [key, value] of Object.entries({ manifest, review, answers })) {
    writeFileSync('.cache/graph/' + key + '.json', JSON.stringify(JSON.parse(canonical(value)), null, 2) + '\n');
    console.log(key, checksum(value));
  }
}

void snapshot().finally(() => phoneDb.close());
