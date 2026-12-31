import type { NamedPlace } from './battles/places';
import type { PlaceTies } from './placeTies';
import { printedWords } from './quran/normalize';
import { nameSearch } from './search/names';
import { placeNames, type AppBattle } from './battles/battle';

export const MAP_KINDS = { battles: 'الغزوات', ayat: 'الآيات', people: 'الأشخاص' } as const;
export type MapKind = keyof typeof MAP_KINDS;
export type MapChoice = MapKind | 'all';
export type KnownPlace = NamedPlace & { kinds: MapKind[] };

export function knownPlaces(battles: readonly Pick<AppBattle, 'place'>[], ties: Pick<PlaceTies, 'ayat' | 'people'>, find: { bySlug: (slug: string) => NamedPlace | undefined; byName: (name: string) => NamedPlace | undefined }): KnownPlace[] {
  const told: Record<MapKind, NamedPlace[]> = {
    battles: battles.flatMap(battle => (battle.place && find.byName(battle.place.name)) ?? []),
    ayat: ties.ayat.flatMap(tie => (tie.place && find.bySlug(tie.place)) || []),
    people: ties.people.flatMap(tie => find.bySlug(tie.place) ?? []),
  };
  const places = new Map<string, KnownPlace>();
  for (const kind of Object.keys(MAP_KINDS) as MapKind[]) for (const place of told[kind]) {
    const known = places.get(place.name);
    if (!known) places.set(place.name, { ...place, kinds: [kind] });
    else if (!known.kinds.includes(kind)) known.kinds.push(kind);
  }
  return [...places.values()];
}

export const placesOfKind = (places: readonly KnownPlace[], choice: MapChoice) => places.filter(place => choice === 'all' || place.kinds.includes(choice));

export type PlaceMatch = KnownPlace & { alias?: string };

const named = nameSearch<KnownPlace>(place => [placeNames(place)]);
const spelling = nameSearch<{ name: string }>(({ name }) => [name]);

export function searchPlaces(places: readonly KnownPlace[], query: string): PlaceMatch[] {
  if (!printedWords(query).length) return [];
  return named(places, query).map(place => {
    const names = placeNames(place);
    if (names.length === 1) return place;
    const alias = spelling(names.map(name => ({ name })), query)[0]?.name;
    return alias && alias !== place.name ? { ...place, alias } : place;
  });
}
