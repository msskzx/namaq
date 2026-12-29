import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { DRAWN_SCENES } from '@shared/scenes/drawn';
import { LIVE_SHOTS } from '@shared/scenes/live';
import type { Pen } from '@shared/scenes/live/pen';
import type { Places } from '../drawnPen';

const MOMENTS = [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1];

test('every page of every scene has a picture, drawn only from the sheets the page loads', () => {
  for (const { id, pages } of DRAWN_SCENES) {
    const pictures = JSON.parse(readFileSync(join(__dirname, `${id}.places.json`), 'utf8')) as Places[];
    expect(LIVE_SHOTS[id].length, id).toBe(pages.length);
    LIVE_SHOTS[id].forEach(({ frame, length, sheets, begin, picture }, page) => {
      const used = new Set<string | undefined>(), paint = (draw: () => void) => draw();
      const pen: Pen = {
        layer: name => { used.add(pictures[picture][name]?.[0]); },
        within: (_x, _y, _sx, _sy, _skew, draw) => paint(draw), turned: (_x, _y, _angle, _size, draw) => paint(draw), clipped: (_points, draw) => paint(draw),
        shape: () => {}, ring: () => {}, glow: () => {}, shade: () => {}, dot: () => {}, streaks: () => {},
      };
      for (const share of MOMENTS) frame(pen, { grown: begin + share * length, length, clock: share * 40, wind: 0.1 });
      expect([...used].sort(), `${id}, page ${page + 1}`).toEqual([...sheets].sort());
    });
  }
});

test('a scene adds three files to the app, and its pack holds every sheet its pages load', () => {
  const app = join(__dirname, '../../../../assets/scenes');
  const ids = DRAWN_SCENES.map(({ id }) => id);
  expect(readdirSync(app).sort()).toEqual([...ids.flatMap(id => [`${id}.jpg`, `${id}.m4a`]), 'layers'].sort());
  expect(readdirSync(join(app, 'layers')).sort()).toEqual(ids.map(id => `${id}.pack`).sort());
  for (const id of ids) {
    const packed = readFileSync(join(app, `layers/${id}.pack`));
    const listed = [...readFileSync(join(__dirname, `${id}.ts`), 'utf8').matchAll(/(\w+): \[(\d+), (\d+)\]/g)];
    const sheets = listed.map(([, name, from, length]) => ({ name, start: packed.toString('latin1', Number(from), Number(from) + 4), size: packed.readUInt32LE(Number(from) + 4) + 8, length: Number(length) }));
    for (const { name, start, size, length } of sheets) expect({ start, size }, `${id} ${name}`).toEqual({ start: 'RIFF', size: length });
    expect(sheets.map(({ name }) => name)).toEqual(expect.arrayContaining(LIVE_SHOTS[id].flatMap(shot => [...shot.sheets])));
  }
});
