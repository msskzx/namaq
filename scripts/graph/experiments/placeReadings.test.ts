import { expect, it } from 'vitest';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { corpus } from '../assembly/corpus';
import { ordered } from '../assembly/records';
import { deathPlaces, findPlace, placeNames } from './placeReadings';
import { roundTrip } from './roundTrip';

it('finds established aliases on one place and keeps each reading of Bakkah searchable without resolving it', async () => {
  const graph = await roundTrip(placeNames());
  const city = keyOf('PLACE', 'makkah');
  for (const name of ['مكة', 'مكة المكرمة', 'أم القرى']) expect(findPlace(graph, name).resolved).toBe(city);
  const { matches, resolved } = findPlace(graph, 'بَكَّةُ');
  expect(resolved).toBeUndefined();
  expect(new Set(matches.map(m => m.ref)).size).toBe(matches.length);
  expect(new Set(matches.map(m => m.place)).size).toBe(matches.length);
  expect(matches.map(m => m.basis).sort()).toEqual([
    'بَكَّةُ اسْمٌ لِمَكَّةَ', 'وَقِيلَ مَكَّةُ الْحَرَمُ وَبَكَّةُ الْمَسْجِدُ خَاصَّةً',
    'وَقِيلَ مَكَّةُ الْبَلَدُ وَبَكَّةُ الْبَيْتُ وَمَوْضِعُ الطَّوَافُ', 'وَقِيلَ الْبَيْتُ خَاصَّةً',
  ].sort());
  for (const place of graph.entities) {
    const single = findPlace({ ...graph, entities: [place] }, 'بكة');
    expect(single.matches).toMatchObject([{ place: place.id, confirmed: false }]);
    expect(single.resolved).toBeUndefined();
  }
});

it('refuses to resolve a disputed name through another name’s evidence on the same place', () => {
  const graph = placeNames();
  const city = graph.entities.find(e => e.id === keyOf('PLACE', 'makkah'))!;
  city.facts.find(f => f.value === 'بكة')!.evidence = city.facts.find(f => f.value === 'مكة')!.evidence;
  expect(() => findPlace(graph, 'بكة')).toThrow('Unbound name');
});

it('reads each death link with its own wording and statements while retaining unlinked biography wording', async () => {
  const folders = loadModel('.');
  const lookup = unitLookup(folders);
  const files = ['siyar-v4-76-bilal', 'siyar-v6-82-qutham-ibn-al-abbas'].map(id => lookup(id)!.file);
  const graph = await roundTrip(ordered(corpus(folders, files).graph));
  const bilal = keyOf('PERSON', 'bilal-ibn-rabah');
  const { links, wording } = deathPlaces(graph, bilal);
  expect(links.map(l => l.evidence.assertion.id).sort()).toEqual(
    files[0].assertions.filter(a => a.predicate === 'DIED_AT').map(a => a.id).sort());
  for (const link of links) expect(deathPlaces(graph, link.place).links).toContainEqual(link);
  const [damascus] = deathPlaces(graph, keyOf('PLACE', 'damascus')).links;
  expect(damascus.wording).toBe('دِمَشْقَ');
  expect(damascus.evidence.statements).toEqual(wording.find(w => w.wording === damascus.wording)!.evidence.statements);
  const darayya = deathPlaces(graph, keyOf('PLACE', 'darayya')).links;
  expect(darayya.map(l => l.evidence.assertion.restsOn).sort()).toEqual([['st_bl_auth_d'], ['st_bl_tat']]);
  expect(wording.find(w => w.wording === 'دَارَيَّا')!.evidence.assertion.restsOn).toEqual(['st_bl_auth_d', 'st_bl_tat']);
  const person = keyOf('PERSON', 'qutham-ibn-al-abbas');
  const qutham = deathPlaces(graph, person);
  expect(qutham.links).toEqual([]);
  expect(qutham.wording.map(w => w.wording).sort()).toEqual(['سَمَرْقَنْدَ', 'مَرْوَ'].sort());
  const [first, second] = graph.entities.find(e => e.id === person)!.facts.filter(f => f.predicate === 'died.place');
  [first.evidence, second.evidence] = [second.evidence, first.evidence];
  expect(() => deathPlaces(graph, person)).toThrow('Invalid death-place wording');
  const [one, other] = graph.relations.filter(r => r.kind === 'DIED_AT' && r.to === keyOf('PLACE', 'darayya'));
  one.evidence = other.evidence;
  expect(() => deathPlaces(graph, bilal)).toThrow('Invalid death-place link');
}, 30000);
