import type { AppCite } from './battles/battle';

export type PersonAt = 'ORIGIN' | 'LIVED_AT' | 'WENT_TO' | 'GOVERNED' | 'BORN_AT' | 'DIED_AT' | 'BURIED_AT';

export type AyahTie = { ayah: string; disputed?: boolean; place?: string; event?: { slug: string; name: string; kind: 'battle' | 'story' | 'event' }; refs: AppCite[] };
export type PersonTie = { person: string; place: string; kind: PersonAt; disputed: boolean; refs: AppCite[] };
export type PlaceTies = { ayat: AyahTie[]; people: PersonTie[]; within: { place: string; outer: string }[] };

export const PERSON_AT: Record<PersonAt, string> = {
  BORN_AT: 'وُلد في', ORIGIN: 'أصله من', LIVED_AT: 'نزل في', WENT_TO: 'ذهب إلى', GOVERNED: 'وَلِيَ', DIED_AT: 'مات في', BURIED_AT: 'دُفن في',
};
export const HER_PLACES: Record<PersonAt, string> = {
  BORN_AT: 'وُلدت في', ORIGIN: 'أصلها من', LIVED_AT: 'نزلت في', WENT_TO: 'ذهبت إلى', GOVERNED: 'وَلِيَت', DIED_AT: 'ماتت في', BURIED_AT: 'دُفنت في',
};
export const PERSON_AT_ORDER = Object.keys(PERSON_AT) as PersonAt[];

export const citationKey = (ref: AppCite) => JSON.stringify([ref.text, ref.cite, ref.url, ref.isnad, ref.judgment]);
export const uniqueCitations = (refs: AppCite[]) => [...new Map(refs.map(ref => [citationKey(ref), ref])).values()];

export const tiesOfAyah = ({ ayat }: PlaceTies, key: string) => ayat.filter(tie => tie.ayah === key);

export function contested(ties: AyahTie[]): boolean {
  if (ties.some(tie => tie.disputed)) return true;
  const groups = Map.groupBy(ties, tie => tie.place ? 'place' : 'event');
  for (const group of groups.values()) {
    const targets = Map.groupBy(group, tie => tie.place ?? tie.event?.slug);
    if (targets.size < 2) continue;
    const supports = [...targets.values()].map(rows =>
      new Set(rows.flatMap(row => row.refs.filter(ref => !ref.judgment).map(citationKey))));
    if (![...supports[0]].some(key => supports.every(refs => refs.has(key)))) return true;
  }
  return false;
}

function isWithin(within: PlaceTies['within'], place: string, outer: string): boolean {
  return within.some(tie => tie.place === place && (tie.outer === outer || isWithin(within, tie.outer, outer)));
}

export type AyatHere = { keys: string[]; refs: AppCite[]; disputed: boolean };

export function ayatAt(ties: PlaceTies, place: string): AyatHere[] {
  const here = [...new Set(ties.ayat.filter(tie => tie.place === place).map(tie => tie.ayah))];
  const groups = new Map<string, AyatHere>();
  for (const key of here) {
    const told = tiesOfAyah(ties, key);
    const refs = uniqueCitations([...told.filter(tie => tie.place === place), ...told].flatMap(tie => tie.refs));
    const disputed = contested(told);
    const id = JSON.stringify([refs, disputed]);
    const group = groups.get(id);
    if (group) group.keys.push(key); else groups.set(id, { keys: [key], refs, disputed });
  }
  return [...groups.values()];
}

const ONE_PLACE: ReadonlySet<PersonAt> = new Set(['ORIGIN', 'BORN_AT', 'DIED_AT', 'BURIED_AT']);

function placed({ people, within }: PlaceTies, person: string, kind: PersonAt, place: string) {
  const all = people.filter(tie => tie.person === person && tie.kind === kind);
  const here = all.filter(tie => tie.place === place);
  const elsewhere = ONE_PLACE.has(kind) && all.some(tie => tie.place !== place && !isWithin(within, tie.place, place) && !isWithin(within, place, tie.place));
  return { disputed: elsewhere || here.some(tie => tie.disputed), refs: uniqueCitations(here.flatMap(tie => tie.refs)) };
}

const byKind = <T>(ties: PersonTie[], rowOf: (tie: PersonTie) => T, idOf: (tie: PersonTie) => string) => PERSON_AT_ORDER.flatMap(kind => {
  const rows = [...new Map(ties.filter(tie => tie.kind === kind).map(tie => [idOf(tie), tie])).values()].map(rowOf);
  return rows.length ? [{ kind, rows }] : [];
});

export const peopleAt = (ties: PlaceTies, place: string) =>
  byKind(ties.people.filter(tie => tie.place === place), ({ person, kind }) => ({ person, ...placed(ties, person, kind, place) }), tie => tie.person);

export const placesOfPerson = (ties: PlaceTies, person: string) =>
  byKind(ties.people.filter(tie => tie.person === person), ({ place, kind }) => ({ place, ...placed(ties, person, kind, place) }), tie => tie.place)
    .map(({ kind, rows }) => ({ kind, rows, disputed: rows.every(row => row.disputed) || (ONE_PLACE.has(kind) && rows.some(row => row.disputed)) }));
