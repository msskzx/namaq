import { describe, expect, it } from 'vitest';
import type { NamedPlace } from './battles/places';
import type { LonLat } from './battles/map';
import { knownPlaces, placesOfKind, searchPlaces } from './mapPlaces';

const uhud = { name: 'أحد', at: [39.6, 24.5] as LonLat, refs: [{ text: 'جبل أحد', cite: 'معجم' }] };
const mina = { name: 'منى', refs: [{ text: 'منى', cite: 'معجم' }] };
const damascus = { name: 'دمشق', at: [36.3, 33.5] as LonLat, refs: [] };
const places: Record<string, NamedPlace> = { uhud, mina, damascus };
const find = { bySlug: (slug: string) => places[slug], byName: (name: string) => Object.values(places).find(place => place.name === name) };

const known = knownPlaces(
  [{ place: { name: uhud.name, at: uhud.at, refs: [], tied: true } }, { place: { name: damascus.name, at: damascus.at, refs: [], tied: true } }, {}],
  { ayat: [{ ayah: '16:126', place: 'uhud', refs: [] }, { ayah: '16:127', place: 'uhud', refs: [] }, { ayah: '2:281', place: 'mina', refs: [] }, { ayah: '8:1', event: { slug: 'badr', name: 'بدر', kind: 'battle' }, refs: [] }],
    people: [{ person: 'bilal', place: 'damascus', kind: 'DIED_AT', disputed: false, refs: [] }] },
  find,
);

describe('the places of the map', () => {
  it('has each place once, with every kind that is tied to it and the words about the place itself', () => {
    expect(known).toEqual([{ ...uhud, kinds: ['battles', 'ayat'] }, { ...damascus, kinds: ['battles', 'people'] }, { ...mina, kinds: ['ayat'] }]);
  });

  it('keeps a place with no point, so a search still finds it', () => {
    expect(placesOfKind(known, 'ayat').map(place => place.name)).toEqual(['أحد', 'منى']);
    expect(placesOfKind(known, 'all')).toHaveLength(3);
    expect(searchPlaces(known, 'مني').map(place => place.name)).toEqual(['منى']);
    expect(searchPlaces(known, ' ')).toEqual([]);
  });
});
