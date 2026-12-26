import { describe, expect, it, vi } from 'vitest';
import { Platform } from 'react-native';
import { cardCap, COLUMN, isWide, pageRoom, SIDE_LIST, showsSpread, spreadPairs, spreadStart } from './column';

vi.mock('react-native', () => ({ Platform: { OS: 'ios', isPad: true }, useWindowDimensions: () => ({ width: 0, height: 0 }) }));


describe('wide landscape', () => {
  it('holds for a wide screen lying down, not standing or a phone lying down', () => {
    expect(isWide(1180, 820)).toBe(true);
    expect(isWide(820, 1180)).toBe(false);
    expect(isWide(852, 393)).toBe(false);
  });

  it('shows two facing pages on a tablet lying down only, never on a phone (owner, 2026-12-20)', () => {
    expect(showsSpread(1180, 820)).toBe(true);
    expect(showsSpread(820, 1180)).toBe(false);
    Object.assign(Platform, { isPad: false });
    expect(showsSpread(956, 440)).toBe(false);
    Object.assign(Platform, { isPad: true });
  });

  it('fills a tablet: the whole width standing, all of it beside the list lying down (owner, 2026-12-26)', () => {
    expect(pageRoom(820, 1180)).toBe(820);
    expect(pageRoom(1180, 820)).toBe(1180 - SIDE_LIST);
    Object.assign(Platform, { isPad: false });
    expect(pageRoom(440, 956)).toBe(440);
    expect(pageRoom(956, 440)).toBe(COLUMN);
    Object.assign(Platform, { isPad: true });
  });

  it('leaves a card room for its head and its buttons on every iPad, both ways (owner, 2026-12-26)', () => {
    const around = 330;
    for (const [short, long] of [[744, 1133], [820, 1180], [1032, 1376]]) {
      expect(cardCap(long, short) + around).toBeLessThan(short);
      expect(cardCap(short, long) + around).toBeLessThan(long);
    }
  });

  it('pairs pages from the first, leaving a lone last page single', () => {
    expect(spreadPairs([1, 2, 3, 4, 5])).toEqual([[1, 2], [3, 4], [5]]);
    expect(spreadPairs([])).toEqual([]);
  });

  it('finds the first page of the pair a page sits in', () => {
    expect([0, 1, 2, 3].map(spreadStart)).toEqual([0, 0, 2, 2]);
  });
});
