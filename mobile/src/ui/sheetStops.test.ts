import { describe, expect, it } from 'vitest';
import { stopAfter } from './sheetStops';

const STOPS = [280, 550, 940];
const SMALL = 0, HALF = 1, WHOLE = 2, CLOSED = null;
const UP = -900, DOWN = 900, STILL = 0;

describe('the height a pulled sheet rests at', () => {
  it('goes on the way a quick pull was going, from where the finger let go', () => {
    expect(stopAfter(STOPS, 300, UP)).toBe(HALF);
    expect(stopAfter(STOPS, 780, UP)).toBe(WHOLE);
    expect(stopAfter(STOPS, 500, DOWN)).toBe(SMALL);
    expect(stopAfter(STOPS, 320, DOWN)).toBe(SMALL);
    expect(stopAfter(STOPS, 240, DOWN)).toBe(CLOSED);
  });

  it('rests at the nearest height after a slow pull, and closes only from well under the smallest', () => {
    expect(stopAfter(STOPS, 600, STILL)).toBe(HALF);
    expect(stopAfter(STOPS, 240, STILL)).toBe(SMALL);
    expect(stopAfter(STOPS, 120, STILL)).toBe(CLOSED);
  });
});
