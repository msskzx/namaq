import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import land from '../data/battles/land.json';
import { clearOfPins, clipRing, coastFrame, frameOf, homeView, landPath, landShare, MOST_LAND, onScreen, RELIEF_EXTENT, pinLabel, pinsOf, placeLabels, projector, squeezeOf, worldOf, type LonLat } from './map';
import { BASE_PER_DEGREE } from './reliefTiles';
import { PLACES } from './places';

const square: LonLat[] = [[0, 0], [10, 0], [10, 10], [0, 10]];

describe('the battle map', () => {
  it('cuts a ring to the box', () => {
    const cut = clipRing(square, [2, 2, 5, 5]);
    expect(cut.every(([x, y]) => x >= 2 && x <= 5 && y >= 2 && y <= 5)).toBe(true);
    expect(cut.length).toBeGreaterThanOrEqual(4);
  });

  it('drops a ring outside the box', () => expect(clipRing(square, [20, 20, 30, 30])).toEqual([]));

  it('frames every place with room and the asked shape', () => {
    const places = [PLACES.madinah.at, PLACES.makkah.at, PLACES.badr.at];
    const box = frameOf(places, 0.8);
    places.forEach(([lon, lat]) => {
      expect(lon).toBeGreaterThan(box[0]);
      expect(lon).toBeLessThan(box[2]);
      expect(lat).toBeGreaterThan(box[1]);
      expect(lat).toBeLessThan(box[3]);
    });
    expect(projector(box, 300).height / 300).toBeCloseTo(0.8, 5);
  });

  it('widens an inland frame until the sea shows, so a map is never blank land', () => {
    const inland: LonLat[] = [[44.43333, 31.58333], PLACES.ctesiphon.at];
    const rings = land as unknown as LonLat[][];
    const tight = frameOf(inland, 1.2);
    const box = coastFrame(inland, 1.2, rings);
    expect(landShare(rings, tight)).toBeCloseTo(1, 5);
    expect(landShare(rings, box)).toBeLessThanOrEqual(MOST_LAND);
    inland.forEach(([lon, lat]) => expect(lon > box[0] && lon < box[2] && lat > box[1] && lat < box[3]).toBe(true));
  });

  it('keeps the frame of places that already show a coast', () => {
    const places = [PLACES.madinah.at, PLACES.makkah.at];
    expect(coastFrame(places, 1, land as unknown as LonLat[][])).toEqual(frameOf(places, 1));
  });

  it.each([['slides', [[36, 40], [36, 20]]], ['shrinks', [[36, 42], [36, 18]]]] as [string, LonLat[]][])('%s a frame wider than the drawn land onto it, with every place still in it', (_, places) => {
    expect(frameOf(places, 0.85)[0]).toBeLessThan(RELIEF_EXTENT[0]);
    const [west, south, east, north] = coastFrame(places, 0.85, land as unknown as LonLat[][]);
    expect(west).toBeGreaterThanOrEqual(RELIEF_EXTENT[0]);
    expect(east).toBeLessThanOrEqual(RELIEF_EXTENT[2]);
    places.forEach(([lon, lat]) => expect(lon > west && lon < east && lat > south && lat < north).toBe(true));
  });

  it('puts north up and east right', () => {
    const { at } = projector(frameOf([PLACES.madinah.at, PLACES.makkah.at], 1), 300);
    expect(at(PLACES.madinah.at)[1]).toBeLessThan(at(PLACES.makkah.at)[1]);
    expect(at(PLACES.taif.at)[0]).toBeGreaterThan(at(PLACES.makkah.at)[0]);
  });

  it('draws the land around Arabia', () => {
    const path = landPath(land as unknown as LonLat[][], frameOf([PLACES.madinah.at, PLACES.makkah.at], 1), 300);
    expect(path).toMatch(/^(?:M[-\d.]+,[-\d.]+(?:L[-\d.]+,[-\d.]+){2,}Z)+$/);
  });

  it('pins every place inside the land the app carries', () => {
    Object.values(PLACES).forEach(place => {
      const [lon, lat] = place.at;
      expect(lon > 24 && lon < 52 && lat > 12 && lat < 40).toBe(true);
    });
  });

  it('joins places too close to tell apart into one pin, each name once, and keeps the others apart', () => {
    const pins = pinsOf([
      { name: 'أحد', x: 100, y: 100 }, { name: 'المدينة', x: 104, y: 101 }, { name: 'المدينة', x: 104, y: 101 }, { name: 'حمراء الأسد', x: 160, y: 140 },
    ], 20);
    expect(pins.map(pin => pin.name)).toEqual(['أحد، المدينة', 'حمراء الأسد']);
  });
});

describe('the names on a map', () => {
  const overlap = (a: readonly number[], b: readonly number[]) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

  it('never puts two names, or a name and a pin, on top of each other', () => {
    const pins = [
      { x: 200, y: 200, text: 'مكة', size: 16 }, { x: 214, y: 196, text: 'الحديبية', size: 16 },
      { x: 230, y: 206, text: 'حنين', size: 16 }, { x: 205, y: 222, text: 'نخلة', size: 16 }, { x: 260, y: 215, text: 'الطائف', size: 16 },
    ];
    const labels = placeLabels(pins, 400, 400);
    const shown = labels.filter((label): label is NonNullable<typeof label> => !!label);
    shown.forEach((label, i) => shown.slice(i + 1).forEach(other => expect(overlap(label.box, other.box)).toBe(false)));
    shown.forEach(label => pins.forEach(pin => expect(overlap(label.box, [pin.x - 8, pin.y - 8, pin.x + 8, pin.y + 8])).toBe(false)));
  });

  it('keeps every name inside the map, moving it to the other side at the edge', () => {
    const [label] = placeLabels([{ x: 395, y: 100, text: 'نهاوند', size: 16 }], 400, 300);
    expect(label?.anchor).toBe('end');
    expect(label!.box[0]).toBeGreaterThanOrEqual(0);
  });

  it('lets a pin with no name (a quiz\'s choice) take only its own room, so a name beside it still shows', () => {
    const [, named] = placeLabels([{ x: 215, y: 118, text: '', size: 16, r: 2 }, { x: 200, y: 100, text: 'دمشق', size: 16 }], 400, 300);
    expect(named?.anchor).toBe('start');
  });

  it('still names a town that sits under another pin\'s halo, a little further out', () => {
    const [, town] = placeLabels([{ x: 200, y: 100, text: 'نخلة', size: 16, r: 16 }, { x: 196, y: 104, text: 'مكة', size: 14, r: 4 }], 400, 300);
    expect(town).not.toBeNull();
    expect(overlap(town!.box, [184, 84, 216, 116])).toBe(false);
  });

  it('keeps each name nearest its own pin where pins crowd, by the first name alone when the whole name has no room', () => {
    const lit = { size: 16, r: 16 };
    const pins = [
      { x: 159, y: 352, text: 'بيت المقدس وموضع آخر', short: 'بيت المقدس', ...lit }, { x: 175, y: 405, text: 'تبوك', ...lit }, { x: 158, y: 326, text: 'دمشق وموضعان', short: 'دمشق', ...lit },
      { x: 313, y: 343, text: 'القادسية', ...lit }, { x: 316, y: 314, text: 'المدائن', ...lit }, { x: 57, y: 350, text: 'الإسكندرية', ...lit }, { x: 371, y: 366, text: 'البصرة القديمة', ...lit },
    ];
    const away = ([left, top, right, bottom]: number[], { x, y }: { x: number; y: number }) =>
      Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
    const labels = placeLabels(pins, 440, 956, { top: 164, bottom: 720 });
    expect(labels.map(label => label?.text)).toEqual(['بيت المقدس', 'تبوك', 'دمشق وموضعان', 'القادسية', 'المدائن', 'الإسكندرية', 'البصرة القديمة']);
    labels.forEach((label, own) => pins.forEach((pin, i) => { if (i !== own) expect(away(label!.box, pin)).toBeGreaterThan(away(label!.box, pins[own])); }));
  });

  it('names a lone pin beside it', () => {
    expect(placeLabels([{ x: 100, y: 100, text: 'تبوك', size: 16 }], 400, 300)[0]?.anchor).toBe('start');
  });

  it('keeps every label inside the band the reader can see, off the top bar and the drawer', () => {
    const room = { top: 60, bottom: 300 };
    const pins = [{ x: 200, y: 62, text: 'صفين', size: 16 }, { x: 120, y: 298, text: 'البصرة القديمة', size: 16 }];
    placeLabels(pins, 400, 600, room).forEach(label => {
      if (label) expect(label.box[1] >= room.top && label.box[3] <= room.bottom).toBe(true);
    });
  });

  it('names a pin that holds several places by one of them and how many others, a city the reader knows first', () => {
    expect(pinLabel(['فحل', 'دمشق', 'اليرموك', 'بيت المقدس'], ['دمشق'])).toBe('دمشق و٣ مواضع');
    expect(pinLabel(['فحل', 'اليرموك'])).toBe('فحل وموضع آخر');
    expect(pinLabel(['فحل', 'اليرموك', 'مؤتة'])).toBe('فحل وموضعان');
    expect(pinLabel(['تبوك'])).toBe('تبوك');
  });

  it("moves a city's square just off a pin that would cover it, away from the pin, and leaves a clear one where it is", () => {
    const pins = [{ x: 100, y: 100, r: 6 }];
    const [under, clear, same] = clearOfPins([{ x: 103, y: 104, name: 'a' }, { x: 140, y: 100, name: 'b' }, { x: 100, y: 100, name: 'c' }], pins, 3.5);
    const reach = 6 + 3.5 * Math.SQRT2;
    expect(Math.hypot(under.x - 100, under.y - 100)).toBeGreaterThan(reach);
    expect(Math.hypot(under.x - 100, under.y - 100)).toBeLessThan(reach + 3);
    expect(Math.sign(under.x - 100)).toBe(1);
    expect(Math.sign(under.y - 100)).toBe(1);
    expect(clear).toEqual({ x: 140, y: 100, name: 'b' });
    expect(same.x).toBe(100);
    expect(same.y).toBeLessThan(100 - reach);
  });
});

describe('the map as one world under a moving camera (owner, 2026-12-21: no black while moving)', () => {
  const width = 400;
  const frame = frameOf([PLACES.madinah.at, PLACES.makkah.at, PLACES.tabuk.at], 2);
  const world = worldOf(frame, width);
  const home = homeView(world, frame);
  const near = (a: readonly number[], b: readonly number[]) => a.forEach((value, i) => expect(value).toBeCloseTo(b[i], 6));

  it('opens on the frame it was given, filling the width, with every place where the flat projection puts it', () => {
    const flat = projector(frame, width);
    near(onScreen(home, world.at([frame[0], frame[3]])), [0, 0]);
    near(onScreen(home, world.at([frame[2], frame[1]])), [width, flat.height]);
    for (const place of [PLACES.madinah.at, PLACES.makkah.at, PLACES.tabuk.at]) near(onScreen(home, world.at(place)), flat.at(place));
  });

  it('is exactly as big as the relief picture, so the picture is laid on it without stretching one way', () => {
    near(world.at([RELIEF_EXTENT[0], RELIEF_EXTENT[3]]), [0, 0]);
    near(world.at([RELIEF_EXTENT[2], RELIEF_EXTENT[1]]), [world.width, world.height]);
    const [west, south, east, north] = RELIEF_EXTENT;
    expect(world.width / world.height).toBeCloseTo(((east - west) * squeezeOf(frame)) / (north - south), 9);
  });

  it('keeps a place under the fingers when the camera zooms about them', () => {
    const under = onScreen(home, world.at(PLACES.madinah.at));
    const s = 2.5;
    const zoomed = { s, x: under[0] - (under[0] - home.x) * s, y: under[1] - (under[1] - home.y) * s };
    near(onScreen(zoomed, world.at(PLACES.madinah.at)), under);
  });
});

describe('the relief picture under the map', () => {
  const root = join(__dirname, '../..');
  const [west, south, east, north] = RELIEF_EXTENT;
  const sizeOf = (file: string) => {
    const bytes = readFileSync(join(root, 'mobile/assets/maps', file));
    expect(bytes.toString('ascii', 12, 16)).toBe('VP8 ');
    return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  };

  it('has the size of the box the map places it on, so coasts meet the pins', () => {
    for (const file of ['relief-dark.webp', 'relief-light.webp']) expect(sizeOf(file), file).toEqual([(east - west) * BASE_PER_DEGREE, (north - south) * BASE_PER_DEGREE]);
  });
});
