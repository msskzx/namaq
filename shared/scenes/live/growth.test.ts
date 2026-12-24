import { expect, test } from 'vitest';
import { brushed, calm, grow, gust, shown } from './growth';

const FRAME = 1 / 30;
const settle = (from: number, reach: number, held = false, seconds = 20) => {
  let now = from;
  for (let i = 0; i < seconds / FRAME; i++) now = grow(now, 8, reach, FRAME, held);
  return now;
};

test('the picture follows the finger into a page, and finishes by itself once the page has arrived', () => {
  const half = settle(0, 0.5), nearly = settle(0, 0.9);
  expect(half).toBeGreaterThan(0);
  expect(nearly).toBeGreaterThan(half);
  expect(nearly).toBeLessThan(8);
  expect(settle(nearly, 1)).toBe(8);
  expect(settle(nearly, 0.9999)).toBe(8);
});

test('dragging back undoes the picture without a jump, and leaving the page starts it again', () => {
  const back = grow(8, 8, 0.9, FRAME, false);
  expect(back).toBeLessThan(8);
  expect(8 - back).toBeLessThan(1);
  expect(settle(8, 0.5)).toBeCloseTo(settle(0, 0.5));
  expect(grow(8, 8, 0, FRAME, false)).toBe(0);
});

test('a finger on the picture holds it, moves it both ways and never past its ends', () => {
  expect(settle(3, 1, true)).toBe(3);
  expect(brushed(3, 8, 0.25)).toBe(5);
  expect(brushed(3, 8, -0.25)).toBe(1);
  expect(brushed(3, 8, -2)).toBe(0);
  expect(brushed(3, 8, 2)).toBe(8);
});

test('the wind follows the finger, has a limit and dies down', () => {
  expect(gust(400)).toBeCloseTo(-gust(-400));
  expect(gust(1e6)).toBe(gust(1e7));
  expect(calm(gust(400), 5)).toBeLessThan(0.001);
});

test('some page is always whole on the screen, under the one that is coming in', () => {
  for (let at = 0; at <= 7; at += 0.05) expect(shown(at, Math.floor(at)), `at ${at}`).toBe(1);
  expect(shown(3, 4)).toBe(0);
});
