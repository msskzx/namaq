import { expect, it } from 'vitest';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { fatihahReadings, opinionsFor } from './surahRevelation';
import { roundTrip } from './roundTrip';

const surah = keyOf('SURAH', '1');
const makkah = keyOf('PLACE', 'makkah');
const madinah = keyOf('PLACE', 'madinah');

it('returns two separate opinions with both parts from either city or the surah', async () => {
  const saved = await roundTrip(fatihahReadings());
  const views = opinionsFor(saved, surah);
  expect(views).toHaveLength(2);
  expect(opinionsFor(saved, makkah)).toEqual(views);
  expect(opinionsFor(saved, madinah)).toEqual(views);
  const halves = views.find(row => row.extent === 'halves')!;
  const twice = views.find(row => row.extent === 'twice')!;
  expect(halves.parts).toEqual([[makkah, 'نِصْفُهَا بِمَكَّةَ'], [madinah, 'نِصْفُهَا بِالْمَدِينَةِ']]);
  expect(halves.transmitter).toBe('أبو الليث السَّمَرْقَنْدِيُّ');
  expect(halves.holder).toBeUndefined();
  expect(twice.holder).toBe('بَعْضُهُمْ');
  expect(twice.parts).toEqual([[makkah, 'مَرَّةً بِمَكَّةَ'], [madinah, 'مَرَّةً بِالْمَدِينَةِ']]);
  expect(halves.citation).toBe('itqan 1/47');
  expect(twice.citation).toBe(halves.citation);
  expect(twice.id).not.toBe(halves.id);
  expect(saved.entities.some(row => row.kind === 'AYAH')).toBe(false);
  expect(opinionsFor(saved, keyOf('AYAH', '1:1'))).toEqual([]);
});

it('withholds an incomplete opinion in both directions without losing the other account', async () => {
  const graph = fatihahReadings();
  const halves = opinionsFor(graph, surah).find(row => row.extent === 'halves')!;
  const edge = graph.relations.find(row => row.id === keyOf('edge', halves.id, makkah))!;
  const saved = await roundTrip({ ...graph, relations: graph.relations.filter(row => row !== edge) });
  for (const id of [surah, makkah, madinah]) {
    expect(opinionsFor(saved, id).map(row => row.extent)).toEqual(['twice']);
  }
});

it('isolates a swapped citation on the same page and still returns the intact opinion', async () => {
  const graph = fatihahReadings();
  const views = opinionsFor(graph, surah);
  const [first, second] = graph.relations.filter(row => row.to === makkah);
  const intact = views.find(row => second.id === keyOf('edge', row.id, makkah))!;
  first.evidence = second.evidence;
  const saved = await roundTrip(graph);
  for (const id of [surah, makkah, madinah]) expect(opinionsFor(saved, id)).toEqual([intact]);
  const incomplete = await roundTrip({ ...graph, relations: graph.relations.filter(row => row !== second) });
  for (const id of [surah, makkah, madinah]) expect(opinionsFor(incomplete, id)).toEqual([]);
});
