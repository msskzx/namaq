import { describe, expect, it } from 'vitest';
import { breakLines, landingPage, linesAround, MAX_ZOOM, settleZoom } from './pageZoom';

describe('mushaf text size', () => {
  it('snaps a pinch near the printed page back to it and stops at the biggest size', () => {
    expect(settleZoom(0.7)).toBe(1);
    expect(settleZoom(1.06)).toBe(1);
    expect(settleZoom(1.8)).toBe(1.8);
    expect(settleZoom(9)).toBe(MAX_ZOOM);
  });

  it('wraps whole words onto lines no wider than the page', () => {
    expect(breakLines([30, 30, 30, 30], 100, 5)).toEqual([0, 3]);
    expect(breakLines([30, 30, 30], 100, 5)).toEqual([0]);
    expect(breakLines([40, 120, 40], 100, 5)).toEqual([0, 1, 2]);
    expect(breakLines([], 100, 5)).toEqual([]);
  });

  it.each([1, 2, 3])('cuts a text to a few lines with a marked phrase of %i lines in none of the faded ones', long => {
    const shown = 3;
    for (let lines = shown + 1; lines < 20; lines += 1) {
      for (let from = 0; from + long <= lines; from += 1) {
        const to = from + long - 1;
        const { top, count } = linesAround([[from, to]], lines, shown);
        const bottom = top + count - 1;
        expect(count).toBeGreaterThanOrEqual(shown);
        expect(count).toBeLessThanOrEqual(Math.max(shown, long + 2));
        expect(from).toBeGreaterThanOrEqual(top > 0 ? top + 1 : top);
        expect(to).toBeLessThanOrEqual(bottom < lines - 1 ? bottom - 1 : bottom);
        expect(top).toBeGreaterThanOrEqual(0);
        expect(bottom).toBeLessThan(lines);
      }
    }
  });

  it('keeps a second marked word that follows the first closely out of the faded line too', () => {
    const [lines, shown] = [20, 3];
    for (let first = 0; first < lines; first += 1) for (let second = first + 1; second < Math.min(first + shown, lines); second += 1) {
      const { top, count } = linesAround([[first, first], [second, second]], lines, shown);
      const bottom = top + count - 1;
      expect(second === bottom && bottom < lines - 1, `${first} ${second}`).toBe(false);
      expect(first > top || top === 0, `${first} ${second}`).toBe(true);
    }
  });

  it('turns the page only on a far drag or a flick, and not past the ends', () => {
    expect(landingPage(5, 50, 0, 400, 604)).toBe(5);
    expect(landingPage(5, 100, 0, 400, 604)).toBe(6);
    expect(landingPage(5, -100, 0, 400, 604)).toBe(4);
    expect(landingPage(5, 10, 800, 400, 604)).toBe(6);
    expect(landingPage(0, -300, 0, 400, 604)).toBe(0);
    expect(landingPage(603, 300, 0, 400, 604)).toBe(603);
  });
});
