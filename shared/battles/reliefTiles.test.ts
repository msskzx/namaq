import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { frameOf, homeView, worldOf, type Box } from './map';
import { PLACES } from './places';
import { BASE_PER_DEGREE, DEEPEST, DETAIL_EXTENT, detailTiles, levelFor, seenBox, STRETCH, TILE_PIXELS, tilesToDraw } from './reliefTiles';

const root = join(__dirname, '../..');
const inside = (inner: Box, outer: Box) => inner[0] >= outer[0] - 1e-9 && inner[1] >= outer[1] - 1e-9 && inner[2] <= outer[2] + 1e-9 && inner[3] <= outer[3] + 1e-9;
const covered = (box: Box, tiles: readonly { box: Box }[], steps = 40) => {
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= steps; j++) {
      const lon = box[0] + ((box[2] - box[0]) * i) / steps;
      const lat = box[1] + ((box[3] - box[1]) * j) / steps;
      if (!tiles.some(({ box: [w, s, e, n] }) => lon >= w - 1e-9 && lon <= e + 1e-9 && lat >= s - 1e-9 && lat <= n + 1e-9)) return false;
    }
  }
  return true;
};

describe('the sharp relief tiles (owner, 2026-12-21: zoomed places looked low quality)', () => {
  it('cover the whole battle region at every level, and every place a battle has sits in it', () => {
    for (let level = 1; level <= DEEPEST; level++) expect(covered(DETAIL_EXTENT, detailTiles(level)), `level ${level}`).toBe(true);
    for (const place of Object.values(PLACES)) expect(inside([place.at[0], place.at[1], place.at[0], place.at[1]], DETAIL_EXTENT), place.name).toBe(true);
  });

  it('split each tile into exactly four of the next level, so a coarse tile under a sharp one lines up with it', () => {
    for (let level = 2; level <= DEEPEST; level++) {
      const coarse = detailTiles(level - 1);
      for (const tile of detailTiles(level)) {
        const parent = coarse.find(each => each.col === Math.floor(tile.col / 2) && each.row === Math.floor(tile.row / 2));
        expect(parent, tile.key).toBeDefined();
        expect(inside(tile.box, parent!.box), tile.key).toBe(true);
      }
    }
  });

  it('pick a level whose pixels are stretched no more than allowed, until the deepest level runs out', () => {
    const width = 440;
    const frame = frameOf([PLACES.makkah.at, PLACES.madinah.at], 2);
    const world = worldOf(frame, width);
    for (const ratio of [2, 3]) {
      for (const s of [1, 1.5, 2, 3, 5, 8]) {
        const view = { ...homeView(world, frame), s };
        const level = levelFor(world, view, ratio);
        const screenPerDegree = (world.height / 60) * s * ratio;
        if (level < DEEPEST) expect(screenPerDegree / (BASE_PER_DEGREE * 2 ** level)).toBeLessThanOrEqual(STRETCH + 1e-9);
        if (level > 0) expect(screenPerDegree / (BASE_PER_DEGREE * 2 ** (level - 1))).toBeGreaterThan(STRETCH);
      }
    }
  });

  it('draw tiles over all of the screen at every level it uses, with no gap, wherever the screen is inside the region', () => {
    const size = { width: 440, height: 956 };
    const frame: Box = [38, 19.6, 42, 37.4];
    const world = worldOf(frame, size.width);
    for (const s of [2, 4, 8]) {
      for (const shift of [0, -300, -900]) {
        const view = { s, x: homeView(world, frame).x * s + shift, y: homeView(world, frame).y * s + shift };
        const seen = seenBox(world, view, size);
        const clipped: Box = [Math.max(seen[0], DETAIL_EXTENT[0]), Math.max(seen[1], DETAIL_EXTENT[1]), Math.min(seen[2], DETAIL_EXTENT[2]), Math.min(seen[3], DETAIL_EXTENT[3])];
        const tiles = tilesToDraw(world, view, size, 3);
        for (let level = 1; level <= levelFor(world, view, 3); level++) {
          expect(covered(clipped, tiles.filter(tile => tile.level === level)), `zoom ${s}, shift ${shift}, level ${level}`).toBe(true);
        }
      }
    }
  });

  it('ship as a picture for each tile in both themes, each its full size, and the app lists every one', () => {
    const listed = readFileSync(join(root, 'mobile/src/components/battles/reliefTileFiles.ts'), 'utf8');
    const themes = readdirSync(join(root, 'mobile/assets/maps/tiles'));
    expect(themes.sort()).toEqual(['dark', 'light']);
    for (let level = 1; level <= DEEPEST; level++) {
      expect(detailTiles(level).length).toBeGreaterThan(0);
      for (const tile of detailTiles(level)) {
        expect(listed, tile.key).toContain(`'${tile.key}':`);
        for (const theme of themes) {
          const file = join(root, 'mobile/assets/maps/tiles', theme, `${tile.key}.webp`);
          expect(existsSync(file), file).toBe(true);
          const bytes = readFileSync(file);
          expect(bytes.toString('ascii', 12, 16), file).toBe('VP8 ');
          expect([bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff], file).toEqual([TILE_PIXELS, TILE_PIXELS]);
        }
      }
    }
  });
});
