import { expect, test } from 'vitest';
import { DRAWN_SCENES } from '@shared/scenes/drawn';
import { LIVE_SHOTS } from '@shared/scenes/live';
import type { Pen } from '@shared/scenes/live/pen';
import type { Places } from '../drawnPen';
import waqiah from './waqiah.places.json';

const PLACES: Record<string, Places[]> = { waqiah: waqiah as unknown as Places[] };
const MOMENTS = [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1];

test.each(DRAWN_SCENES.map(({ id, pages }) => ({ id, pages })))('$id: every page has its picture, and each piece of it is drawn, from a sheet the page loads', ({ id, pages }) => {
  const shots = LIVE_SHOTS[id];
  expect(shots.length).toBe(pages.length);
  expect(PLACES[id].length).toBe(pages.length);
  shots.forEach(({ frame, length, sheets }, page) => {
    const places = PLACES[id][page], used = new Set<string>(), loaded = new Set<string>();
    const pen: Pen = {
      layer: name => { used.add(name); loaded.add(places[name]?.[0]); },
      within: (_x, _y, _sx, _sy, _skew, paint) => paint(), glow: () => {}, shade: () => {}, dot: () => {}, streaks: () => {},
    };
    for (const share of MOMENTS) frame(pen, { grown: share * length, length, clock: share * 40, wind: 0.1 });
    expect([...used].sort(), `page ${page + 1}`).toEqual(Object.keys(places).sort());
    expect([...loaded].sort(), `page ${page + 1}`).toEqual([...sheets].sort());
  });
});
