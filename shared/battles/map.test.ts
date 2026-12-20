import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import land from '../data/battles/land.json';
import { clearOfPins, clipRing, coastFrame, frameOf, landPath, landShare, MOST_LAND, RELIEF_EXTENT, pinLabel, pinsOf, placeLabels, projector, squeezeOf, zoomedBox, type Box, type LonLat } from './map';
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

  it('puts north up and east right', () => {
    const { at } = projector(frameOf([PLACES.madinah.at, PLACES.makkah.at], 1), 300);
    expect(at(PLACES.madinah.at)[1]).toBeLessThan(at(PLACES.makkah.at)[1]);
    expect(at(PLACES.taif.at)[0]).toBeGreaterThan(at(PLACES.makkah.at)[0]);
  });

  it('draws the land around Arabia', () => {
    const path = landPath(land as unknown as LonLat[][], frameOf([PLACES.madinah.at, PLACES.makkah.at], 1), 300);
    expect(path.startsWith('M')).toBe(true);
    expect(path.length).toBeGreaterThan(200);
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

describe('zooming the map with the fingers', () => {
  const size = { width: 400, height: 800 };
  const still = { scale: 1, x: 0, y: 0 };
  const year = zoomedBox(frameOf([PLACES.madinah.at, PLACES.makkah.at, PLACES.tabuk.at], size.height / size.width), size, still, [20, 0, 60, 60]);
  const squeeze = squeezeOf(year);
  const at = (box: Box, place: LonLat) => projector(box, size.width, squeeze).at(place);
  const near = (a: readonly number[], b: readonly number[]) => a.forEach((value, i) => expect(value).toBeCloseTo(b[i], 0));

  it('keeps the place under the fingers under them when the pinch ends', () => {
    const under = at(year, PLACES.madinah.at);
    const scale = 2.5;
    const view = { scale, x: (under[0] - size.width / 2) * (1 - scale), y: (under[1] - size.height / 2) * (1 - scale) };
    const zoomed = zoomedBox(year, size, view, year, squeeze);
    near(at(zoomed, PLACES.madinah.at), under);
    expect(zoomed[2] - zoomed[0]).toBeCloseTo((year[2] - year[0]) / scale, 5);
  });

  it('moves the map with a drag, the place following the finger', () => {
    const before = at(year, PLACES.makkah.at);
    const moved = zoomedBox(year, size, { scale: 1, x: 40, y: -60 }, year, squeeze);
    near(at(moved, PLACES.makkah.at), [before[0] + 40, before[1] - 60]);
  });

  it('never zooms out wider than the year it opened on', () => {
    const out = zoomedBox(year, size, { scale: 0.3, x: 0, y: 0 }, year);
    expect(out[2] - out[0]).toBeCloseTo(year[2] - year[0], 5);
  });

  it('keeps a year taller than the land the app carries where it opened, not pushed to one edge', () => {
    const tall: Box = zoomedBox([10, 0, 60, 54], size, still, [10, 0, 60, 54]);
    near(zoomedBox(tall, size, { scale: 1, x: 0, y: 300 }, tall, squeezeOf(tall)), zoomedBox(tall, size, still, tall, squeezeOf(tall)));
  });

  it('never moves off the land and sea the app carries', () => {
    const far: Box = zoomedBox(year, size, { scale: 4, x: 5000, y: -5000 }, year);
    expect(far[0]).toBeGreaterThanOrEqual(RELIEF_EXTENT[0] - 1e-9);
    expect(far[1]).toBeGreaterThanOrEqual(RELIEF_EXTENT[1] - 1e-9);
    expect(far[2]).toBeLessThanOrEqual(RELIEF_EXTENT[2] + 1e-9);
    expect(far[3]).toBeLessThanOrEqual(RELIEF_EXTENT[3] + 1e-9);
  });
});

describe('the relief picture under the map', () => {
  const root = join(__dirname, '../..');
  const script = readFileSync(join(root, 'scripts/battles/relief.py'), 'utf8');
  const perDegree = Number(script.match(/^PIXELS_PER_DEGREE = (\d+)$/m)![1]);
  const [west, south, east, north] = script.match(/^WEST, SOUTH, EAST, NORTH = (.+)$/m)![1].split(',').map(Number);
  const sizeOf = (file: string) => {
    const bytes = readFileSync(join(root, 'mobile/assets/maps', file));
    expect(bytes.toString('ascii', 12, 16)).toBe('VP8 ');
    return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  };

  it('is cut from the same box the map places it on, so coasts meet the pins', () => {
    expect([west, south, east, north]).toEqual([...RELIEF_EXTENT]);
    for (const file of ['relief-dark.webp', 'relief-light.webp']) expect(sizeOf(file), file).toEqual([(east - west) * perDegree, (north - south) * perDegree]);
  });
});
