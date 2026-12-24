import type { AppCite } from './battles/battle';

export type PersonAt = 'ORIGIN' | 'LIVED_AT' | 'WENT_TO' | 'GOVERNED' | 'BORN_AT' | 'DIED_AT' | 'BURIED_AT';

export type AyahTie = { ayah: string; place?: string; event?: { slug: string; name: string; kind: 'battle' | 'story' | 'event' }; refs: AppCite[] };
export type PersonTie = { person: string; place: string; kind: PersonAt; disputed: boolean; refs: AppCite[] };
export type PlaceTies = { ayat: AyahTie[]; people: PersonTie[]; within: { place: string; outer: string }[] };

export const PERSON_AT: Record<PersonAt, string> = {
  BORN_AT: 'وُلد في', ORIGIN: 'أصله من', LIVED_AT: 'نزل في', WENT_TO: 'ذهب إلى', GOVERNED: 'وَلِيَ', DIED_AT: 'مات في', BURIED_AT: 'دُفن في',
};
export const PERSON_AT_ORDER = Object.keys(PERSON_AT) as PersonAt[];

const unique = (refs: AppCite[]) => refs.filter((ref, i) => refs.findIndex(each => each.text === ref.text && each.cite === ref.cite && each.isnad === ref.isnad) === i);

export const tiesOfAyah = ({ ayat }: PlaceTies, key: string) => ayat.filter(tie => tie.ayah === key);

export function contested(ties: AyahTie[]): boolean {
  const targets = [...Map.groupBy(ties, tie => tie.place ?? tie.event?.slug).values()].map(told => told.flatMap(tie => tie.refs.map(ref => ref.cite + ref.text)));
  return targets.length > 1 && !targets[0].some(ref => targets.every(refs => refs.includes(ref)));
}

function isWithin(within: PlaceTies['within'], place: string, outer: string): boolean {
  return within.some(tie => tie.place === place && (tie.outer === outer || isWithin(within, tie.outer, outer)));
}

export type AyatHere = { keys: string[]; refs: AppCite[] };

export function ayatAt(ties: PlaceTies, place: string): AyatHere[] {
  const here = [...new Set(ties.ayat.filter(tie => tie.place === place).map(tie => tie.ayah))];
  const groups = new Map<string, AyatHere>();
  for (const key of here) {
    const told = tiesOfAyah(ties, key);
    const refs = unique([...told.filter(tie => tie.place === place), ...told].flatMap(tie => tie.refs));
    const id = JSON.stringify(refs);
    const group = groups.get(id);
    if (group) group.keys.push(key); else groups.set(id, { keys: [key], refs });
  }
  return [...groups.values()];
}

export function peopleAt(ties: PlaceTies, place: string) {
  const { people } = ties;
  return PERSON_AT_ORDER.flatMap(kind => {
    const slugs = [...new Set(people.filter(tie => tie.place === place && tie.kind === kind).map(tie => tie.person))];
    const rows = slugs.map(person => {
      const all = people.filter(tie => tie.person === person && tie.kind === kind);
      const here = all.filter(tie => tie.place === place);
      const elsewhere = (kind === 'ORIGIN' || kind === 'DIED_AT' || kind === 'BURIED_AT' || kind === 'BORN_AT') && all.some(tie => tie.place !== place && !isWithin(ties.within, tie.place, place));
      return { person, disputed: elsewhere || here.some(tie => tie.disputed), refs: unique(here.flatMap(tie => tie.refs)) };
    });
    return rows.length ? [{ kind, rows }] : [];
  });
}
