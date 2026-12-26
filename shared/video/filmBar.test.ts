import { describe, expect, it } from 'vitest';
import { filled, isFilmParts, partAt, timeAt } from './filmBar';

const parts = { starts: [0, 10, 14], total: 20 };

describe('the bar under a full-screen film', () => {
  it('gives every page the same length, whatever its time, and a touch lands on the time the bar shows there', () => {
    for (const share of [0, 0.2, 0.5, 0.9]) {
      const at = timeAt(parts, share);
      const shown = parts.starts.reduce((sum, _, i) => sum + filled(parts, i, at), 0) / parts.starts.length;
      expect(shown).toBeCloseTo(share);
    }
    expect(timeAt(parts, 1)).toBe(parts.total);
  });

  it('stays inside the film when the finger leaves the bar', () => {
    expect(timeAt(parts, -0.3)).toBe(0);
    expect(timeAt(parts, 1.4)).toBe(parts.total);
  });

  it('names the page a time belongs to', () => {
    expect([0, 9.9, 10, 20].map(at => partAt(parts, at))).toEqual([0, 0, 1, 2]);
  });

  it('refuses parts that do not run forward inside the film', () => {
    expect(isFilmParts(parts)).toBe(true);
    for (const bad of [{ starts: [], total: 5 }, { starts: [0, 3, 2], total: 5 }, { starts: [0, 6], total: 5 }, { starts: [1], total: 5 }]) expect(isFilmParts(bad)).toBe(false);
  });
});
