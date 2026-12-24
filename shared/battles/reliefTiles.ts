import { RELIEF_EXTENT, type Box, type MapSize, type MapView, type MapWorld } from './map';

export const TILE_PIXELS = 1024;
export const BASE_PER_DEGREE = 45;
export const DEEPEST = 3;
export const STRETCH = 1.25;
export const DETAIL_EXTENT: Box = [28.5, 19.5, 50, 37.5];

export type ReliefTile = { level: number; col: number; row: number; key: string; box: Box };

export const tileDegrees = (level: number) => TILE_PIXELS / (BASE_PER_DEGREE * 2 ** level);

function tileAt(level: number, col: number, row: number): ReliefTile {
  const size = tileDegrees(level);
  const west = RELIEF_EXTENT[0] + col * size;
  const north = RELIEF_EXTENT[3] - row * size;
  return { level, col, row, key: `${level}-${col}-${row}`, box: [west, north - size, west + size, north] };
}

function tilesOver(level: number, [west, south, east, north]: Box): ReliefTile[] {
  const size = tileDegrees(level);
  const first = (from: number, at: number) => Math.max(0, Math.floor((at - from) / size));
  const last = (from: number, at: number, limit: number) => Math.min(Math.floor(limit / size) - 1, Math.ceil((at - from) / size) - 1);
  const tiles: ReliefTile[] = [];
  const [cols, rows] = [RELIEF_EXTENT[2] - RELIEF_EXTENT[0], RELIEF_EXTENT[3] - RELIEF_EXTENT[1]];
  for (let col = first(RELIEF_EXTENT[0], west); col <= last(RELIEF_EXTENT[0], east, cols); col++) {
    for (let row = first(-RELIEF_EXTENT[3], -north); row <= last(-RELIEF_EXTENT[3], -south, rows); row++) tiles.push(tileAt(level, col, row));
  }
  return tiles;
}

const meets = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

export function detailTiles(level: number): ReliefTile[] {
  return level < 1 || level > DEEPEST ? [] : tilesOver(level, DETAIL_EXTENT);
}

export function levelFor(world: MapWorld, view: MapView, pixelRatio: number): number {
  const pointsPerDegree = (world.height / (RELIEF_EXTENT[3] - RELIEF_EXTENT[1])) * view.s;
  const needed = Math.ceil(Math.log2((pointsPerDegree * pixelRatio) / (BASE_PER_DEGREE * STRETCH)));
  return Math.max(0, Math.min(DEEPEST, needed));
}

export function seenBox(world: MapWorld, view: MapView, { width, height }: MapSize): Box {
  const [west, south, east, north] = RELIEF_EXTENT;
  const lonAt = (x: number) => west + ((x - view.x) / view.s / world.width) * (east - west);
  const latAt = (y: number) => north - ((y - view.y) / view.s / world.height) * (north - south);
  return [lonAt(0), latAt(height), lonAt(width), latAt(0)];
}

export function tilesToDraw(world: MapWorld, view: MapView, size: MapSize, pixelRatio: number, moves: boolean): ReliefTile[] {
  const deepest = levelFor(world, view, pixelRatio);
  const seen = seenBox(world, view, size);
  const tiles: ReliefTile[] = [];
  for (let level = 1; level <= deepest; level++) {
    const ring = moves && level === deepest ? tileDegrees(level) / 2 : 0;
    const near: Box = [seen[0] - ring, seen[1] - ring, seen[2] + ring, seen[3] + ring];
    tiles.push(...detailTiles(level).filter(tile => meets(tile.box, near)));
  }
  return tiles;
}

export function tileRect(tile: ReliefTile, world: MapWorld) {
  const [left, top] = world.at([tile.box[0], tile.box[3]]);
  const [right, bottom] = world.at([tile.box[2], tile.box[1]]);
  return { left, top, width: right - left, height: bottom - top };
}
