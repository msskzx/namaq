import type { AppCite } from './battle';
import type { LonLat } from './map';

// see docs/plans/maps/empires-layer.md
export const STATE_IDS = ['rome', 'persia', 'muslims'] as const;
export type StateId = (typeof STATE_IDS)[number];

export type AppLand = {
  slug: string;
  name: string;
  rings: readonly (readonly number[])[];
  held: readonly { by: readonly StateId[]; from: number; refs: readonly AppCite[] }[];
  taken: readonly { year: number; ref: AppCite }[];
};
export type AppEra = { from: number; starts?: string; within: string; refs: readonly AppCite[] };
export type AppLands = { arcs: readonly (readonly LonLat[])[]; eras: readonly AppEra[]; lands: readonly AppLand[] };

export const STATE_NAMES: Record<StateId, string> = { rome: 'الروم', persia: 'فارس', muslims: 'المسلمون' };
const HELD_BY: Record<StateId, string> = { rome: 'للروم', persia: 'لفارس', muslims: 'للمسلمين' };
const BETWEEN: Record<StateId, string> = { rome: 'الروم', persia: 'فارس', muslims: 'المسلمين' };

const heldIn = (land: AppLand, year: number) => land.held.findLast(each => each.from <= year);
const takenBy = (land: AppLand, year: number) => land.taken.some(each => each.year <= year);

export function ownersIn(land: AppLand, year: number): readonly StateId[] {
  const before = heldIn(land, year)?.by ?? [];
  if (!takenBy(land, year)) return before;
  return land.taken.some(each => each.year >= year) ? [...before, 'muslims'] : ['muslims'];
}

const together = <T>(items: readonly T[], keyOf: (item: T) => string) => [...Map.groupBy(items, keyOf).values()];
const NAMED = ['sham', 'misr', 'iraq', 'faris'];

export function ownersLine({ lands }: AppLands, year: number): string {
  const named = lands.filter(land => NAMED.includes(land.slug) && (land.slug !== 'faris' || takenBy(land, year)))
    .sort((a, b) => NAMED.indexOf(a.slug) - NAMED.indexOf(b.slug));
  const groups = together(named, land => ownersIn(land, year).join()).map(group => ({ by: ownersIn(group[0], year), names: group.map(land => land.name).join(' و') }));
  const opening = groups.filter(({ by }) => by.length > 1 && by.includes('muslims')).map(({ names }) => names).join(' و');
  const held = groups.filter(({ by }) => by.length === 1 || !by.includes('muslims'))
    .map(({ by, names }) => `${names} ${by.length === 1 ? HELD_BY[by[0]] : `بين ${by.map(state => BETWEEN[state]).join(' و')}`}`);
  return [...held, ...(opening ? [`المسلمون يفتحون ${opening}`] : [])].join('، و');
}

const eraIn = ({ eras }: AppLands, year: number) => eras.findLast(era => era.from <= year)!;

export function eraLine(lands: AppLands, year: number): string {
  const { from, starts, within } = eraIn(lands, year);
  return from === year && starts ? starts : within;
}

export const lastYear = ({ eras }: AppLands) => eras[eras.length - 1].from;

export function stateRefs(all: AppLands, year: number): AppCite[] {
  return [
    ...all.lands.flatMap(land => [...(heldIn(land, year)?.refs ?? []), ...(takenBy(land, year) ? land.taken.map(each => each.ref) : [])]),
    ...eraIn(all, year).refs,
  ];
}

const arcOf = (i: number) => (i < 0 ? ~i : i);
export const ringOf = ({ arcs }: Pick<AppLands, 'arcs'>, ring: readonly number[]): LonLat[] =>
  ring.flatMap(i => (i < 0 ? [...arcs[~i]].reverse() : arcs[i]).slice(0, -1));

export type StateArea = { by: readonly StateId[]; lands: readonly AppLand[]; edge: readonly number[] };

export function statesIn({ lands }: AppLands, year: number): StateArea[] {
  return together(lands.filter(land => ownersIn(land, year).length), land => ownersIn(land, year).join()).map(group => {
    const uses = group.flatMap(land => land.rings.flat()).map(arcOf);
    return { by: ownersIn(group[0], year), lands: group, edge: uses.filter(arc => uses.indexOf(arc) === uses.lastIndexOf(arc)) };
  });
}

export type NameBox = readonly [left: number, top: number, right: number, bottom: number];

export const NAME_SPOTS: Record<StateId, readonly LonLat[]> = {
  rome: [[33.4, 38.6], [30.6, 38.8], [36.4, 38.9], [33, 37.6]],
  persia: [[47.4, 37.2], [51.2, 33.2], [51.6, 31.2], [46.4, 38.6], [44.6, 38.4], [50, 30.4]],
  muslims: [[45.4, 24.6], [44.2, 27], [46.6, 21.2], [48, 23], [46, 27.5]],
};

export function freeSpot(state: StateId, onMap: (at: LonLat) => readonly [number, number], taken: readonly NameBox[], room: NameBox, [wide, tall]: readonly [number, number]): LonLat | undefined {
  return NAME_SPOTS[state].find(spot => {
    const [x, y] = onMap(spot);
    const [left, top, right, bottom] = [x - wide / 2, y - tall / 2, x + wide / 2, y + tall / 2];
    return left >= room[0] && top >= room[1] && right <= room[2] && bottom <= room[3]
      && taken.every(other => right <= other[0] || other[2] <= left || bottom <= other[1] || other[3] <= top);
  });
}
