import { num } from '../quran/arabicNumber';

export const PIN_JOIN = 24;

export type LonLat = readonly [number, number];
export type Box = readonly [number, number, number, number];

export const MAP_EXTENT: Box = [20, 6, 58, 48];
export const RELIEF_EXTENT: Box = [20, -2, 58, 58];

export function clipRing(ring: readonly LonLat[], [west, south, east, north]: Box): LonLat[] {
  const edges: [(p: LonLat) => boolean, (a: LonLat, b: LonLat) => LonLat][] = [
    [p => p[0] >= west, (a, b) => [west, a[1] + ((b[1] - a[1]) * (west - a[0])) / (b[0] - a[0])]],
    [p => p[0] <= east, (a, b) => [east, a[1] + ((b[1] - a[1]) * (east - a[0])) / (b[0] - a[0])]],
    [p => p[1] >= south, (a, b) => [a[0] + ((b[0] - a[0]) * (south - a[1])) / (b[1] - a[1]), south]],
    [p => p[1] <= north, (a, b) => [a[0] + ((b[0] - a[0]) * (north - a[1])) / (b[1] - a[1]), north]],
  ];
  let points: LonLat[] = [...ring];
  for (const [inside, cross] of edges) {
    if (!points.length) break;
    const kept: LonLat[] = [];
    points.forEach((point, i) => {
      const before = points[(i + points.length - 1) % points.length];
      if (inside(point)) {
        if (!inside(before)) kept.push(cross(before, point));
        kept.push(point);
      } else if (inside(before)) kept.push(cross(before, point));
    });
    points = kept;
  }
  return points;
}

export function frameOf(places: readonly LonLat[], aspect: number, least = 3): Box {
  const lons = places.map(p => p[0]);
  const lats = places.map(p => p[1]);
  const middleLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const squeeze = Math.cos((middleLat * Math.PI) / 180);
  let wide = Math.max(least, (Math.max(...lons) - Math.min(...lons)) * 1.35) * squeeze;
  let tall = Math.max(least, (Math.max(...lats) - Math.min(...lats)) * 1.35);
  if (tall / wide < aspect) tall = wide * aspect;
  else wide = tall / aspect;
  const lon = (Math.min(...lons) + Math.max(...lons)) / 2;
  const lat = middleLat;
  return [lon - wide / squeeze / 2, lat - tall / 2, lon + wide / squeeze / 2, lat + tall / 2];
}

const WIDEN = 1.25;
const MOST_SPAN = 40;
export const MOST_LAND = 0.95;
const GRID = 16;

const holds = (ring: readonly LonLat[], [x, y]: LonLat) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

export function landShare(land: readonly (readonly LonLat[])[], [west, south, east, north]: Box): number {
  const near = land.filter(ring => ring.some(([lon]) => lon >= west) && ring.some(([lon]) => lon <= east) && ring.some(([, lat]) => lat >= south) && ring.some(([, lat]) => lat <= north));
  let ground = 0;
  for (let i = 0; i < GRID; i++) {
    for (let j = 0; j < GRID; j++) {
      const point: LonLat = [west + ((i + 0.5) * (east - west)) / GRID, south + ((j + 0.5) * (north - south)) / GRID];
      if (near.filter(ring => holds(ring, point)).length % 2 === 1) ground++;
    }
  }
  return ground / (GRID * GRID);
}

function insideRelief([west, south, east, north]: Box): Box {
  const [left, bottom, right, top] = RELIEF_EXTENT;
  const fit = Math.min(1, (right - left) / (east - west), (top - bottom) / (north - south));
  const within = (from: number, to: number, least: number, most: number) => {
    const half = ((to - from) * fit) / 2;
    const middle = Math.min(most - half, Math.max(least + half, (from + to) / 2));
    return [middle - half, middle + half];
  };
  const [w, e] = within(west, east, left, right);
  const [s, n] = within(south, north, bottom, top);
  return [w, s, e, n];
}

export function coastFrame(places: readonly LonLat[], aspect: number, land: readonly (readonly LonLat[])[], least = 3): Box {
  let span = least;
  let box = frameOf(places, aspect, span);
  while (landShare(land, box) > MOST_LAND && span < MOST_SPAN) {
    span *= WIDEN;
    box = frameOf(places, aspect, span);
  }
  const [west, south, east, north] = RELIEF_EXTENT;
  return box[0] < west || box[1] < south || box[2] > east || box[3] > north ? insideRelief(box) : box;
}

export const squeezeOf = ([, south, , north]: Box) => Math.cos((((south + north) / 2) * Math.PI) / 180);

export function projector(box: Box, width: number, squeeze = squeezeOf(box)) {
  const [west, south, east, north] = box;
  const scale = width / ((east - west) * squeeze);
  return {
    height: (north - south) * scale,
    at: ([lon, lat]: LonLat): [number, number] => [(lon - west) * squeeze * scale, (north - lat) * scale],
  };
}

export type MapView = { s: number; x: number; y: number };
export type MapSize = { width: number; height: number };
export type MapWorld = MapSize & { at: (place: LonLat) => [number, number] };

export function worldOf(frame: Box, width: number, squeeze = squeezeOf(frame), extent: Box = RELIEF_EXTENT): MapWorld {
  const scale = width / ((frame[2] - frame[0]) * squeeze);
  const [west, south, east, north] = extent;
  return {
    width: (east - west) * squeeze * scale,
    height: (north - south) * scale,
    at: ([lon, lat]) => [(lon - west) * squeeze * scale, (north - lat) * scale],
  };
}

export function homeView(world: MapWorld, frame: Box): MapView {
  const [x, y] = world.at([frame[0], frame[3]]);
  return { s: 1, x: -x, y: -y };
}

export function frameView(world: MapWorld, frame: Box, width: number, top: number): MapView {
  const [left, north] = world.at([frame[0], frame[3]]);
  const s = width / (world.at([frame[2], frame[1]])[0] - left);
  return { s, x: -left * s, y: top - north * s };
}

export function centreView(world: MapWorld, places: readonly LonLat[], s: number, [x, y]: readonly [number, number]): MapView {
  const points = places.map(world.at);
  const middle = (axis: 0 | 1) => (Math.min(...points.map(point => point[axis])) + Math.max(...points.map(point => point[axis]))) / 2;
  return { s, x: x - middle(0) * s, y: y - middle(1) * s };
}

export function zoomApart(world: MapWorld, places: readonly LonLat[], near = PIN_JOIN): number {
  const points = places.map(world.at);
  const gaps = points.flatMap((point, i) => points.slice(i + 1).map(other => Math.hypot(point[0] - other[0], point[1] - other[1])));
  return near / Math.min(...gaps);
}

export function onScreen({ s, x, y }: MapView, [wx, wy]: readonly [number, number]): [number, number] {
  'worklet';
  return [x + wx * s, y + wy * s];
}

export function landPath(land: readonly (readonly LonLat[])[], box: Box, width: number, squeeze?: number): string {
  const { at } = projector(box, width, squeeze);
  const margin = 0.2;
  const outer: Box = [box[0] - margin, box[1] - margin, box[2] + margin, box[3] + margin];
  return land
    .map(ring => clipRing(ring, outer))
    .filter(ring => ring.length > 2)
    .map(ring => `M${ring.map(point => at(point).map(n => n.toFixed(1)).join(',')).join('L')}Z`)
    .join('');
}

export function pinsOf<P extends { name: string }>(places: readonly (P & { x: number; y: number })[], near: number) {
  const pins: { x: number; y: number; names: string[] }[] = [];
  for (const place of places) {
    const pin = pins.find(each => Math.hypot(each.x - place.x, each.y - place.y) < near);
    if (!pin) pins.push({ x: place.x, y: place.y, names: [place.name] });
    else if (!pin.names.includes(place.name)) pin.names.push(place.name);
  }
  return pins.map(pin => ({ x: pin.x, y: pin.y, name: pin.names.join('، ') }));
}

export function clearOfPins<C extends { x: number; y: number }>(cities: readonly C[], pins: readonly { x: number; y: number; r: number }[], half: number, gap = 2): C[] {
  return cities.map(city => pins.reduce((at, pin) => {
    const clear = pin.r + half * Math.SQRT2 + gap;
    const dx = at.x - pin.x, dy = at.y - pin.y;
    const far = Math.hypot(dx, dy);
    if (far >= clear) return at;
    const [ux, uy] = far ? [dx / far, dy / far] : [0, -1];
    return { ...at, x: pin.x + ux * clear, y: pin.y + uy * clear };
  }, city));
}

export type PlacedLabel = { text: string; x: number; y: number; anchor: 'start' | 'middle' | 'end'; box: [number, number, number, number] };

export const LABEL_HALO = 2;

export const MAP_MARK = { pinName: 16, cityName: 14, city: 7, litGlow: 16 };

const AMIRI_INK = { advance: 0.49, up: 1.02, down: 0.56 };

const overlaps = (a: readonly number[], b: readonly number[]) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

const apart = ([left, top, right, bottom]: readonly number[], { x, y }: { x: number; y: number }) =>
  Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));

const others = (count: number) => (count === 1 ? 'وموضع آخر' : count === 2 ? 'وموضعان' : count <= 10 ? `و${num(count)} مواضع` : `و${num(count)} موضعًا`);

export const leadName = (names: readonly string[], known: readonly string[] = []) => names.find(name => known.includes(name)) ?? names[0] ?? '';

export function pinLabel(names: readonly string[], known: readonly string[] = []): string {
  const lead = leadName(names, known);
  return names.length < 2 ? lead : `${lead} ${others(names.length - 1)}`;
}

export function placeLabels(pins: readonly { x: number; y: number; text: string; short?: string; size: number; r?: number }[], width: number, height: number,
  room: { top: number; bottom: number } = { top: 0, bottom: height }): (PlacedLabel | null)[] {
  const taken: number[][] = pins.map(({ x, y, r = 8 }) => [x - r, y - r, x + r, y + r]);
  return pins.map(({ x, y, text, short, size, r = 8 }, own) => {
    if (!text) return null;
    const up = AMIRI_INK.up * size + LABEL_HALO;
    const down = AMIRI_INK.down * size + LABEL_HALO;
    const middle = y + (up - down) / 2;
    const spotsOf = (words: string) => [r + 4, r + 4 + size].flatMap((gap): PlacedLabel[] => {
      const wide = words.length * size * AMIRI_INK.advance;
      const above = y - gap - down;
      const below = y + gap + up;
      const beside = (line: number): PlacedLabel[] => [
        { text: words, x: x + gap, y: line, anchor: 'start', box: [x + gap - LABEL_HALO, line - up, x + gap + wide + LABEL_HALO, line + down] },
        { text: words, x: x - gap, y: line, anchor: 'end', box: [x - gap - wide - LABEL_HALO, line - up, x - gap + LABEL_HALO, line + down] },
      ];
      const over = (line: number): PlacedLabel => ({ text: words, x, y: line, anchor: 'middle', box: [x - wide / 2 - LABEL_HALO, line - up, x + wide / 2 + LABEL_HALO, line + down] });
      return [...beside(middle), ...[0.5, -0.5, 0.75, -0.75].flatMap(lines => beside(middle + lines * size)), over(above), over(below), ...beside(above), ...beside(below)];
    });
    const spot = [text, ...(short && short !== text ? [short] : [])].flatMap(spotsOf).find(({ box }) => box[0] >= 0 && box[2] <= width && box[1] >= room.top && box[3] <= room.bottom
      && taken.every((other, i) => i === own || !overlaps(box, other))
      && pins.every((pin, i) => i === own || !pin.text || apart(box, pin) > apart(box, { x, y })));
    if (spot) taken.push(spot.box);
    return spot ?? null;
  });
}
