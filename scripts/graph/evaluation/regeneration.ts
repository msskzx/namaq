import { strictEqual } from 'node:assert';
import { readFileSync, writeFileSync } from 'node:fs';
import { allPeople } from '../../../shared/peopleDirectory';
import { allLife, BATTLES, placeTies, PLACES, unpinned } from '../../../shared/history';
import { ayatAt, peopleAt, placesOfPerson, tiesOfAyah } from '../../../shared/placeTies';
import { siraQuestions } from '../../../shared/quiz/sira';
import { search } from '../../../shared/search/search';
import { checksum } from '../../app/checks';
import { enrich } from '../assembly/build';
import { append, initialGraph } from '../assembly/core';
import { previewDecisions, previewSubset, readerSelection } from '../assembly/readerSelection';
import { canonical, ordered } from '../assembly/records';
import { readAnnotations, recoverEvidence } from '../extraction/historyRecovery';
import { classifications } from '../extraction/vocabulary';
import { baseline } from '../lock';
import { nodeGraphDb } from '../nodeGraphDb';
import { openContent, phoneDb } from '../openContent';

async function snapshot() {
  const lock = baseline();
  const initial = await initialGraph();
  const recovered = await recoverEvidence(initial.folders, readAnnotations());
  const graph = ordered(enrich(append(initial.graph, recovered), true));
  strictEqual(checksum(graph), lock.graph);
  const selection = readerSelection(graph, previewDecisions(graph));
  strictEqual(checksum(previewSubset(graph, selection)), lock.phone.selection);
  const { history, stories, references, roster, links } = selection;
  const units = new Map(initial.folders.flatMap(folder => folder.units.map(file => [file.unit.id, file] as const)));
  const review = {
    excluded: initial.excluded.map(row => {
      const assertion = units.get(row.unit)?.assertions.find(item => item.id === row.assertion);
      if (!assertion) throw Error('Missing excluded assertion ' + row.unit + '#' + row.assertion);
      return { ...row, assertion };
    }),
    books: initial.held, vocabulary: classifications(graph).groups,
    history: history.excluded, events: history.held, revelations: selection.held,
    reports: selection.additional.excluded, eventReadings: selection.events.excluded,
    virtues: selection.virtues.held, virtueSources: selection.virtues.excluded,
    bookSources: stories.books.excluded, stories: stories.excluded, references: references.excluded, roster: roster.held, links: links.held,
  };
  await openContent();
  const ties = placeTies();
  const people = allPeople();
  const db = nodeGraphDb(phoneDb);
  const answers = {
    people, battles: BATTLES, life: allLife(), ties,
    places: [...Object.keys(PLACES), ...Object.keys(unpinned())].sort().map(id =>
      ({ id, people: peopleAt(ties, id), ayat: ayatAt(ties, id) })),
    byPerson: people.map(({ slug }) => ({ slug, places: placesOfPerson(ties, slug) })),
    byAyah: [...new Set(ties.ayat.map(tie => tie.ayah))].sort().map(id => ({ id, ties: tiesOfAyah(ties, id) })),
    quiz: siraQuestions(() => 0.42),
    ayahSearch: await search(db, 'ayah', { query: 'الحمد لله رب العالمين', parent: '1', limit: 5 }),
    hadithSearch: await search(db, 'hadith', { query: 'جعل الله الرحمة', kinds: ['bukhari'], limit: 5 }),
  };
  const manifest = { node: process.version, dependencies: checksum(JSON.parse(readFileSync('package-lock.json', 'utf8'))), lock };
  for (const [key, value] of Object.entries({ manifest, review, answers })) {
    writeFileSync('.cache/graph/' + key + '.json', JSON.stringify(JSON.parse(canonical(value)), null, 2) + '\n');
    console.log(key, checksum(value));
  }
}

void snapshot().finally(() => phoneDb.close());
