import { describe, expect, it } from 'vitest';
import { labelRows, yearLine } from './yearLine';

const ROOM = 340;
const APART = 26;

describe('the line of years under a question', () => {
  it('starts at the Hijra when the choices are far apart, and closes in on them when they are near', () => {
    expect(yearLine([8, 18, 50, 91], ROOM, APART)).toMatchObject({ from: 0, to: 100 });
    const near = yearLine([57, 58, 59, 61], ROOM, APART);
    expect(near.from).toBeGreaterThan(0);
    expect(near.from).toBeLessThan(57);
    expect(near.to).toBeGreaterThan(61);
  });

  it('keeps every choice and every tick inside its ends', () => {
    for (const years of [[1, 2, 3, 4], [8, 9, 60, 61], [99, 100, 101, 110], [11, 32]]) {
      const { from, to, ticks } = yearLine(years, ROOM, APART);
      for (const year of [...years, ...ticks]) {
        expect(year).toBeGreaterThanOrEqual(from);
        expect(year).toBeLessThanOrEqual(to);
      }
    }
  });

  it('moves a label to the second row only when it would touch the one before it', () => {
    expect(labelRows([0, 100, 110, 200], APART)).toEqual([0, 0, 1, 0]);
  });
});
