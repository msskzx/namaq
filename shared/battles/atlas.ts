import type { AppBattle } from './battle';
import { frameOf, PIN_JOIN, projector, RELIEF_EXTENT, type Box, type LonLat } from './map';
import { orderIn } from './order';
import { battleKind, MADINAH_YEARS, type BattleKind } from './timeline';

export type AtlasLayer = 'life' | 'after';

export const layerOf = (battle: Pick<AppBattle, 'year'>): AtlasLayer =>
  typeof battle.year?.value === 'number' && battle.year.value >= 1 && battle.year.value <= MADINAH_YEARS ? 'life' : 'after';

export const layerBattles = <B extends Pick<AppBattle, 'year'>>(battles: readonly B[], layer: AtlasLayer) => battles.filter(battle => layerOf(battle) === layer);

export const LAYER_ASPECT: Record<AtlasLayer, number> = { life: 1.1, after: 0.6 };

export function layerBox(battles: readonly AppBattle[], layer: AtlasLayer, aspect = LAYER_ASPECT[layer]): Box {
  return frameOf(layerBattles(battles, layer).flatMap(battle => (battle.place ? [battle.place.at] : [])), aspect);
}

export type AtlasPin = { name: string; at: LonLat; look: 'lit' | 'quiet' };

export function atlasPins(battles: readonly AppBattle[], layer: AtlasLayer, year?: number): AtlasPin[] {
  const pinned = layerBattles(battles, layer).filter(battle => battle.place);
  const lit = layer === 'after' ? pinned : pinned.filter(battle => battle.year!.value === year);
  const quiet = layer === 'after' ? [] : pinned.filter(battle => battle.year!.value < (year ?? 0));
  const pins = new Map<string, AtlasPin>();
  for (const battle of lit) pins.set(battle.place!.name, { name: battle.place!.name, at: battle.place!.at, look: 'lit' });
  for (const battle of quiet) if (!pins.has(battle.place!.name)) pins.set(battle.place!.name, { name: battle.place!.name, at: battle.place!.at, look: 'quiet' });
  return [...pins.values()];
}

export const NARROWEST_MAP = 280;

export function lonePlaces(battles: readonly AppBattle[], layer: AtlasLayer): string[] {
  const { at } = projector(layerBox(battles, layer), NARROWEST_MAP);
  const places = [...new Map(layerBattles(battles, layer).flatMap(battle => (battle.place ? [[battle.place.name, at(battle.place.at)] as const] : []))).entries()];
  return places.filter(([name, [x, y]]) => places.every(([other, [ox, oy]]) => other === name || Math.hypot(x - ox, y - oy) >= PIN_JOIN)).map(([name]) => name);
}

export type AtlasStop = number | 'undated' | 'all';
export type RulerStop = number | 'before' | 'undated' | 'all';
export type RulerMark<S extends RulerStop = AtlasStop> = { stop: S } | { empty: number } | { fold: readonly [number, number] };

const yearOf = (battle: Pick<AppBattle, 'year'>) => (typeof battle.year?.value === 'number' ? battle.year.value : undefined);

export const atStop = (battle: Pick<AppBattle, 'year'>, stop: AtlasStop) => (stop === 'all' ? true : stop === 'undated' ? yearOf(battle) === undefined : yearOf(battle) === stop);

export function stopBattles<B extends Pick<AppBattle, 'slug' | 'year'>>(battles: readonly B[], stop: AtlasStop): B[] {
  const inOrder = (battle: B) => {
    const year = yearOf(battle);
    return { battle, year: year ?? Number.MAX_SAFE_INTEGER, turn: year === undefined ? 0 : orderIn(year).findIndex(each => each.battle === battle.slug) };
  };
  return battles.filter(battle => atStop(battle, stop)).map(inOrder).sort((a, b) => a.year - b.year || a.turn - b.turn).map(({ battle }) => battle);
}

export function atlasStops(battles: readonly Pick<AppBattle, 'year'>[], also: readonly number[] = []): AtlasStop[] {
  const years = [...new Set([...battles.flatMap(battle => yearOf(battle) ?? []), ...also])].sort((a, b) => a - b);
  return ['all', ...years, ...(battles.some(battle => yearOf(battle) === undefined) ? ['undated' as const] : [])];
}

export function rulerMarks<S extends RulerStop>(stops: readonly S[]): RulerMark<S>[] {
  return stops.flatMap((stop, i): RulerMark<S>[] => {
    const before = stops[i - 1];
    if (typeof stop !== 'number' || typeof before !== 'number' || stop - before < 2) return [{ stop }];
    const gap: RulerMark<S> = stop - before === 2 ? { empty: before + 1 } : { fold: [before + 1, stop - 1] };
    return [gap, { stop }];
  });
}

export type StopPin = AtlasPin & { kind?: BattleKind };

export const sharedKind = (kinds: readonly (BattleKind | undefined)[]) => (kinds.every(kind => kind === kinds[0]) ? kinds[0] : undefined);

export function stopPins(battles: readonly AppBattle[], stop: AtlasStop): StopPin[] {
  const pins = new Map<string, StopPin>();
  for (const battle of battles) {
    if (!battle.place || !atStop(battle, stop)) continue;
    const { name, at } = battle.place;
    const kind = battleKind(battle);
    pins.set(name, { name, at, look: 'lit', kind: sharedKind([pins.has(name) ? pins.get(name)!.kind : kind, kind]) });
  }
  for (const battle of battles) if (battle.place && !pins.has(battle.place.name)) pins.set(battle.place.name, { name: battle.place.name, at: battle.place.at, look: 'quiet' });
  return [...pins.values()];
}

export function battlesAt<B extends Pick<AppBattle, 'slug' | 'year' | 'place'>>(battles: readonly B[], names: readonly string[], stop: AtlasStop): B[] {
  const first = (battle: B) => (stop !== 'all' && atStop(battle, stop) ? 0 : 1);
  return stopBattles(battles, 'all').filter(battle => battle.place && names.includes(battle.place.name)).sort((a, b) => first(a) - first(b));
}

export type AtlasScreen = { width: number; height: number; top: number; bottom: number };

export function yearBox(points: readonly LonLat[], lit: readonly LonLat[], screen: AtlasScreen, room: number, edge: number): Box {
  const { width, height, top, bottom } = screen;
  const wide = screenBox(points, screen, room);
  const [west, south, east, north] = RELIEF_EXTENT;
  const middle = (top + bottom) / 2;
  const centre: LonLat = [(wide[0] + wide[2]) / 2, wide[3] - (middle * (wide[3] - wide[1])) / height];
  const [lons, lats] = [0, 1].map(axis => (lit.length ? lit : [centre]).map(at => at[axis]));
  const [low, high] = [Math.min(...lats), Math.max(...lats)];
  const perLon = (width / (wide[2] - wide[0])) / (height / (wide[3] - wide[1]));
  const perLat = Math.max(height / (wide[3] - wide[1]), height / (north - south), width / (east - west) / perLon, (height - bottom) / (low - south), (top + edge) / (north - high));
  const [tall, across, side] = [height / perLat, width / perLat / perLon, edge / perLat / perLon];
  const upper = Math.min(north, low + bottom / perLat, Math.max(centre[1] + middle / perLat, high + (top + edge) / perLat, south + tall));
  const left = Math.max(west, Math.min(east - across, Math.min(...lons) - side, Math.max(centre[0] - across / 2, Math.max(...lons) + side - across)));
  return [left, upper - tall, left + across, upper];
}

export function screenBox(points: readonly LonLat[], screen: AtlasScreen, room?: number): Box {
  const band = Math.max(1, screen.bottom - screen.top);
  const [west, south, east, north] = frameOf(points, band / screen.width, undefined, room);
  const perPoint = (north - south) / band;
  return [west, south - (screen.height - screen.bottom) * perPoint, east, north + screen.top * perPoint];
}
