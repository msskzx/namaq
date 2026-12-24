import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { DRAWN_SCENES } from '@shared/scenes/drawn';
import { LIVE_SHOTS } from '@shared/scenes/live';
import type { Pen } from '@shared/scenes/live/pen';
import type { Places } from '../drawnPen';
import abasa from './abasa.places.json';
import adiyat from './adiyat.places.json';
import falak from './falak.places.json';
import falaq from './falaq.places.json';
import fulk from './fulk.places.json';
import habbah from './habbah.places.json';
import hashr from './hashr.places.json';
import ibrahim from './ibrahim.places.json';
import naba from './naba.places.json';
import naziat from './naziat.places.json';
import qaf from './qaf.places.json';
import qalam from './qalam.places.json';
import qamar from './qamar.places.json';
import rabwah from './rabwah.places.json';
import saba from './saba.places.json';
import sahab from './sahab.places.json';
import shams from './shams.places.json';
import duha from './duha.places.json';
import farsh from './farsh.places.json';
import inshiqaq from './inshiqaq.places.json';
import maeen from './maeen.places.json';
import mahd from './mahd.places.json';
import wadi from './wadi.places.json';
import waqiah from './waqiah.places.json';
import zill from './zill.places.json';

const PLACES = { habbah, rabwah, falaq, fulk, wadi, ibrahim, sahab, zill, saba, falak, abasa, adiyat, duha, farsh, inshiqaq, maeen, mahd, hashr, naba, naziat, qaf, qalam, qamar, shams, waqiah } as unknown as Record<string, Places[]>;
const MOMENTS = [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1];

test.each(DRAWN_SCENES.map(({ id, pages }) => ({ id, pages })))('$id: every page has its picture, and each piece of a picture is drawn, from a sheet the page loads', ({ id, pages }) => {
  const shots = LIVE_SHOTS[id];
  expect(shots.length).toBe(pages.length);
  PLACES[id].forEach((places, picture) => {
    const own = shots.filter(shot => shot.picture === picture), used = new Set<string>();
    for (const { frame, length, sheets, begin } of own) {
      const loaded = new Set<string>();
      const paint = (draw: () => void) => draw();
      const pen: Pen = {
        layer: name => { used.add(name); loaded.add(places[name]?.[0]); },
        within: (_x, _y, _sx, _sy, _skew, draw) => paint(draw), turned: (_x, _y, _angle, _size, draw) => paint(draw), clipped: (_points, draw) => paint(draw),
        shape: () => {}, ring: () => {}, glow: () => {}, shade: () => {}, dot: () => {}, streaks: () => {},
      };
      for (const share of MOMENTS) frame(pen, { grown: begin + share * length, length, clock: share * 40, wind: 0.1 });
      expect([...loaded].sort(), `${id}, from ${begin}`).toEqual([...sheets].sort());
    }
    expect([...used].sort(), `picture ${picture + 1}`).toEqual(Object.keys(places).sort());
  });
});

test.each(Object.entries(LIVE_SHOTS))('%s: a picture that goes on over several pages starts each page where the one before ended', (_, shots) => {
  shots.forEach((shot, i) => {
    const before = shots[i - 1];
    expect(shot.begin).toBeCloseTo(before?.picture === shot.picture ? before.begin + before.length : 0);
  });
});

test('a scene adds three files to the app, and its pack holds every sheet its pages load', () => {
  const app = join(__dirname, '../../../../assets/scenes');
  const ids = DRAWN_SCENES.map(({ id }) => id);
  expect(readdirSync(app).sort()).toEqual(ids.flatMap(id => [`${id}.jpg`, `${id}.m4a`, `${id}.pack`]).sort());
  for (const id of ids) {
    const packed = readFileSync(join(app, `${id}.pack`));
    const listed = [...readFileSync(join(__dirname, `${id}.ts`), 'utf8').matchAll(/(\w+): \[(\d+), (\d+)\]/g)];
    const sheets = listed.map(([, name, from, length]) => ({ name, start: packed.toString('latin1', Number(from), Number(from) + 4), size: packed.readUInt32LE(Number(from) + 4) + 8, length: Number(length) }));
    for (const { name, start, size, length } of sheets) expect({ start, size }, `${id} ${name}`).toEqual({ start: 'RIFF', size: length });
    expect(sheets.map(({ name }) => name)).toEqual(expect.arrayContaining(LIVE_SHOTS[id].flatMap(shot => [...shot.sheets])));
  }
});
