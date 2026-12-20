import { describe, expect, it, vi } from 'vitest';
import { Platform } from 'react-native';
import { feedColumn, isWide, showsSpread, spreadPairs, spreadStart } from './column';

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

  it('keeps the feed column at 680 standing and narrows it lying down', () => {
    expect(feedColumn(820, 1180)).toBe(680);
    expect(feedColumn(1180, 820)).toBe(592);
    expect(feedColumn(390, 844)).toBe(390);
  });

  it('pairs pages from the first, leaving a lone last page single', () => {
    expect(spreadPairs([1, 2, 3, 4, 5])).toEqual([[1, 2], [3, 4], [5]]);
    expect(spreadPairs([])).toEqual([]);
  });

  it('finds the first page of the pair a page sits in', () => {
    expect([0, 1, 2, 3].map(spreadStart)).toEqual([0, 0, 2, 2]);
  });
});
