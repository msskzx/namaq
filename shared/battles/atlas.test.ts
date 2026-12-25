import { describe, expect, it } from 'vitest';
import { BATTLES } from '../history';
import { atlasStops, atStop, stopBattles, NARROWEST_MAP, battlesAt, layerBox, layerOf, lonePlaces, rulerMarks, screenBox, stopPins, yearBox } from './atlas';
import { searchBattles } from './battle';
import { orderIn } from './order';
import { battleKind, MADINAH_YEARS } from './timeline';
import { PIN_JOIN, projector, RELIEF_EXTENT, type LonLat } from './map';
import land from '../data/battles/land.json';

const placeOf = (slug: string) => BATTLES.find(battle => battle.slug === slug)!.place!;

describe('the atlas', () => {
  it('puts a battle on «في حياته ﷺ» only when its cited year is in his years in Madinah', () => {
    BATTLES.forEach(battle => {
      const year = battle.year?.value;
      expect(layerOf(battle)).toBe(typeof year === 'number' && year >= 1 && year <= MADINAH_YEARS ? 'life' : 'after');
    });
  });

  it('pins only places a book gives: every pin is some battle\'s sourced place', () => {
    const sourced = new Map(BATTLES.flatMap(battle => (battle.place?.refs.some(ref => ref.text) ? [[battle.place.name, battle.place.at] as const] : [])));
    for (const stop of atlasStops(BATTLES)) stopPins(BATTLES, stop).forEach(pin => expect(sourced.get(pin.name)).toEqual(pin.at));
  });

  it('gives the battles of a year in the order of the Siyar, and leaves none of them out', () => {
    for (const year of atlasStops(BATTLES).filter(stop => typeof stop === 'number')) {
      const here = stopBattles(BATTLES, year).map(battle => battle.slug);
      if (here.length > 1) expect(orderIn(year).map(each => each.battle), String(year)).toEqual(here);
    }
    expect(stopBattles(BATTLES, 8).map(battle => battle.slug)).toEqual(['mutah', 'fath-makkah', 'hunayn', 'taif']);
  });

  it('puts every battle on exactly one year stop of the one timeline, the years in order and the undated last', () => {
    const stops = atlasStops(BATTLES).filter(stop => stop !== 'all');
    BATTLES.forEach(battle => expect(stops.filter(stop => atStop(battle, stop)), battle.slug).toHaveLength(1));
    const years = stops.filter(stop => stop !== 'undated');
    expect(years).toEqual([...years].sort((a, b) => a - b));
    if (stops.includes('undated')) expect(stops.at(-1)).toBe('undated');
  });

  it('starts the ruler with «الكل», which holds every battle and lights every place', () => {
    expect(atlasStops(BATTLES)[0]).toBe('all');
    const all = stopBattles(BATTLES, 'all');
    expect(new Set(all)).toEqual(new Set(BATTLES));
    expect(all).toHaveLength(BATTLES.length);
    expect(stopPins(BATTLES, 'all').every(pin => pin.look === 'lit')).toBe(true);
    const years = all.map(battle => (typeof battle.year?.value === 'number' ? battle.year.value : Infinity));
    expect(years).toEqual([...years].sort((a, b) => a - b));
    for (const stop of atlasStops(BATTLES).filter(each => each !== 'all')) expect(all.filter(battle => atStop(battle, stop))).toEqual(stopBattles(BATTLES, stop));
  });

  it('lists the battles of a tapped pin by year under «الكل»', () => {
    const names = [...new Set(BATTLES.flatMap(battle => (battle.place ? [battle.place.name] : [])))];
    expect(battlesAt(BATTLES, names, 'all')).toEqual(stopBattles(BATTLES, 'all').filter(battle => battle.place));
  });

  it('lights the chosen stop\'s places and shows every other place quiet on the one map', () => {
    const everyPlace = new Set(BATTLES.flatMap(battle => (battle.place ? [battle.place.name] : [])));
    for (const stop of atlasStops(BATTLES)) {
      const pins = stopPins(BATTLES, stop);
      const lit = new Set(BATTLES.filter(battle => battle.place && atStop(battle, stop)).map(battle => battle.place!.name));
      expect(new Set(pins.filter(pin => pin.look === 'lit').map(pin => pin.name))).toEqual(lit);
      expect(new Set(pins.map(pin => pin.name))).toEqual(everyPlace);
    }
  });

  it('marks a lit place with a kind only when every battle there at that stop is of that kind (owner, 2026-12-24)', () => {
    const [first, second] = BATTLES.filter(battle => battle.place);
    const mixed = [...BATTLES, { ...first, place: second.place, kind: battleKind(second) === 'sariyyah' ? undefined : { value: 'سرية', cite: [] } }] as unknown as typeof BATTLES;
    const pins = [BATTLES, mixed].flatMap(battles => atlasStops(battles).flatMap(stop => stopPins(battles, stop).map(pin => ({
      pin, kinds: new Set(battles.filter(battle => battle.place?.name === pin.name && atStop(battle, stop)).map(battleKind)),
    }))));
    expect(pins.some(({ kinds }) => kinds.size > 1)).toBe(true);
    pins.forEach(({ pin, kinds }) => expect(pin.kind, pin.name).toBe(kinds.size === 1 ? [...kinds][0] : undefined));
  });

  it('draws the ruler as the stops in order, one empty year kept and a longer run of empty years folded', () => {
    expect(rulerMarks([2, 3, 5, 9, 'undated'])).toEqual([{ stop: 2 }, { stop: 3 }, { empty: 4 }, { stop: 5 }, { fold: [6, 8] }, { stop: 9 }, { stop: 'undated' }]);
    const marks = rulerMarks(atlasStops(BATTLES));
    expect(marks.flatMap(mark => ('stop' in mark ? [mark.stop] : []))).toEqual(atlasStops(BATTLES));
  });

  it('frames every pinned place of a layer on its still map', () => {
    for (const layer of ['life', 'after'] as const) {
      const [west, south, east, north] = layerBox(BATTLES, layer);
      BATTLES.filter(battle => battle.place && layerOf(battle) === layer).forEach(({ place }) => {
        const [lon, lat] = place!.at;
        expect(lon > west && lon < east && lat > south && lat < north).toBe(true);
      });
    }
  });

  it('draws each layer inside the land the app carries, so no edge of the map is empty', () => {
    const coast = (land as number[][][]).flat();
    const [west, south, east, north] = [Math.min(...coast.map(p => p[0])), Math.min(...coast.map(p => p[1])), Math.max(...coast.map(p => p[0])), Math.max(...coast.map(p => p[1]))];
    for (const layer of ['life', 'after'] as const) {
      const box = layerBox(BATTLES, layer);
      expect(box[0] >= west && box[1] >= south && box[2] <= east && box[3] <= north, layer).toBe(true);
    }
  });

  it('lists the battles a pin holds, the chosen stop first', () => {
    const here = battlesAt(BATTLES, [placeOf('khandaq').name], 5);
    expect(here.length).toBeGreaterThan(1);
    expect(here[0].year?.value).toBe(5);
    expect(here.every(battle => battle.place!.name === placeOf('khandaq').name)).toBe(true);
  });

  it('finds a battle by its name or its place, whatever the article or hamza', () => {
    expect(searchBattles(BATTLES, 'تبوك').map(battle => battle.slug)).toEqual(['tabuk']);
    expect(searchBattles(BATTLES, 'اليرموك').map(battle => battle.slug)).toContain('yarmuk');
    expect(searchBattles(BATTLES, 'احد').map(battle => battle.slug)).toContain('uhud');
    expect(searchBattles(BATTLES, 'بدر').map(battle => battle.slug)[0]).toBe('badr');
    expect(searchBattles(BATTLES, 'القدس').map(battle => battle.name)).toEqual(['فتح بيت المقدس']);
    expect(searchBattles(BATTLES, '  ')).toEqual([]);
  });

  it('asks «أين كانت؟» only about places whose pin stands alone on the narrowest map, so a tap means one place', () => {
    for (const layer of ['life', 'after'] as const) {
      const { at } = projector(layerBox(BATTLES, layer), NARROWEST_MAP);
      const places = new Map(BATTLES.filter(battle => layerOf(battle) === layer && battle.place).map(battle => [battle.place!.name, at(battle.place!.at)]));
      const lone = lonePlaces(BATTLES, layer);
      expect(lone.length).toBeGreaterThan(0);
      lone.forEach(name => places.forEach(([x, y], other) => {
        if (other !== name) expect(Math.hypot(x - places.get(name)![0], y - places.get(name)![1])).toBeGreaterThanOrEqual(PIN_JOIN);
      }));
    }
    expect(lonePlaces(BATTLES, 'life')).not.toContain(placeOf('hudaybiyyah').name);
  });
});

const VISIBLE_BELOW_PINS = 40;

describe('screenBox', () => {
  const pinned = BATTLES.filter(battle => battle.place);
  const points = pinned.map(battle => battle.place!.at);
  const screens = [{ width: 440, height: 956, top: 60, bottom: 480 }, { width: 440, height: 956, top: 60, bottom: 760 }, { width: 375, height: 667, top: 60, bottom: 330 }];

  it('puts every pinned place inside the open band of the screen, the drawer half up or down', () => {
    expect(pinned.length).toBeGreaterThan(0);
    for (const screen of screens) {
      const { at, height } = projector(screenBox(points, screen), screen.width);
      expect(height).toBeGreaterThanOrEqual(screen.bottom);
      for (const battle of pinned) {
        const [x, y] = at(battle.place!.at);
        expect(x, battle.slug).toBeGreaterThanOrEqual(0);
        expect(x, battle.slug).toBeLessThanOrEqual(screen.width);
        expect(y, battle.slug).toBeGreaterThanOrEqual(screen.top);
        expect(y, battle.slug).toBeLessThanOrEqual(screen.bottom);
      }
    }
  });

  it('has land under every part of the map a reader can see, so no straight edge cuts it', () => {
    const coast = (land as number[][][]).flat();
    const [west, south, east, north] = [Math.min(...coast.map(p => p[0])), Math.min(...coast.map(p => p[1])), Math.max(...coast.map(p => p[0])), Math.max(...coast.map(p => p[1]))];
    for (const screen of screens) {
      const box = screenBox(points, screen);
      const { height } = projector(box, screen.width);
      const latAt = (y: number) => box[3] - ((box[3] - box[1]) * y) / height;
      expect(box[0] >= west && box[2] <= east && latAt(screen.top) <= north && latAt(screen.bottom + VISIBLE_BELOW_PINS) >= south, JSON.stringify(screen)).toBe(true);
    }
  });

  it('keeps the lit pins of every year in the open band, and never needs more map than the picture has', () => {
    const anatolia: LonLat = [33.4, 39.6];
    const edge = 12;
    for (const year of atlasStops(BATTLES).filter(stop => typeof stop === 'number')) for (const screen of [{ width: 375, height: 667, top: 226, bottom: 400 }, { width: 393, height: 852, top: 276, bottom: 478 }, { width: 440, height: 956, top: 276, bottom: 582 }]) {
      const lit = stopPins(BATTLES, year).filter(pin => pin.look === 'lit').map(pin => pin.at);
      const [west, south, east, north] = yearBox([...points, anatolia], lit, screen, 1.1, edge);
      const where = `${year} on ${screen.width}`;
      const spare = 1e-6;
      expect(west >= RELIEF_EXTENT[0] - spare && south >= RELIEF_EXTENT[1] - spare && east <= RELIEF_EXTENT[2] + spare && north <= RELIEF_EXTENT[3] + spare, where).toBe(true);
      for (const [lon, lat] of lit) {
        const [x, y] = [((lon - west) / (east - west)) * screen.width, ((north - lat) / (north - south)) * screen.height];
        expect(x >= 0 && x <= screen.width && y >= screen.top && y <= screen.bottom + spare, where).toBe(true);
      }
    }
  });
});
