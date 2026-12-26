import { describe, expect, it } from 'vitest';
import { breakLines, landingPage, linesAround, MAX_ZOOM, pageHeight, settleZoom } from './pageZoom';

describe('mushaf text size', () => {
  it('snaps a pinch near the printed page back to it and stops at the biggest size', () => {
    expect(settleZoom(0.7)).toBe(1);
    expect(settleZoom(1.06)).toBe(1);
    expect(settleZoom(1.8)).toBe(1.8);
    expect(settleZoom(9)).toBe(MAX_ZOOM);
  });

  it('gives a page lying down more height than the screen, and a standing one the screen itself', () => {
    expect(pageHeight(440, 900)).toBe(900);
    expect(pageHeight(956, 440)).toBeGreaterThan(956);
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

  it('fades no line that holds a marked word, however many are marked, and shows no more lines than that takes', () => {
    const [lines, shown] = [8, 3];
    for (let marks = 1; marks < 2 ** lines; marks += 1) {
      const marked = Array.from({ length: lines }, (_, line) => line).filter(line => marks & (1 << line));
      const { top, count } = linesAround(marked.map(line => [line, line] as const), lines, shown);
      const bottom = top + count - 1;
      expect(bottom === lines - 1 || !marked.includes(bottom), `${marked}`).toBe(true);
      expect(top === 0 || !marked.includes(top), `${marked}`).toBe(true);
      for (let line = top + shown - 1; line < bottom; line += 1) expect(marked, `${marked}`).toContain(line);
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
