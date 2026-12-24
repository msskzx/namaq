import { expect, test } from 'vitest';
import { brushed, grow, shown } from './growth';

const settle = (from: number, reach: number, held = false) => {
  let now = from;
  for (let i = 0; i < 600; i++) now = grow(now, 8, reach, 1 / 30, held);
  return now;
};

test('a picture follows the finger both ways, stays inside its page, and finishes by itself once the page has arrived', () => {
  const half = settle(0, 0.5);
  expect(half).toBeGreaterThan(0);
  expect(half).toBeLessThan(8);
  expect(settle(half, 1)).toBe(8);
  expect(settle(8, 0.5)).toBeCloseTo(half);
  expect(settle(3, 1, true)).toBe(3);
  expect(brushed(3, 8, 0.25)).toBeGreaterThan(3);
  expect(brushed(3, 8, -0.25)).toBeLessThan(3);
  expect([brushed(3, 8, -2), brushed(3, 8, 2)]).toEqual([0, 8]);
});

test('some page is always whole on the screen, under the one that is coming in', () => {
  for (let at = 0; at <= 7; at += 0.05) expect(shown(at, Math.floor(at)), `at ${at}`).toBe(1);
});
