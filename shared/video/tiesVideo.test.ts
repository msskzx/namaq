import { describe, expect, it } from 'vitest';
import { TIES_HOLD, tiesTimeline, type TiesLine, type TiesStep } from './tiesVideo';

const line = (who: string, of: string): TiesLine => ({ pair: [who, of].sort().join('|'), who, of, word: 'أخت', doubt: '', colour: '#ffffff', dashed: false, along: 0.5 });
const place = (...slugs: string[]) => Object.fromEntries(slugs.map((slug, i) => [slug, { x: i, y: i }]));
const steps: TiesStep[] = [
  { place: place('a'), enters: ['a'], brings: [], lines: [] },
  { place: place('a', 'b'), enters: ['b'], brings: [], lines: [line('b', 'a')] },
  { place: place('a', 'b', 'c', 'd'), enters: ['c'], brings: ['d'], lines: [line('b', 'a'), line('c', 'a'), line('d', 'b'), line('d', 'c')] },
];

describe('when each person and tie comes into a relations video (owner, 2026-12-23)', () => {
  const { clocks } = tiesTimeline(steps);

  it('brings a person in before the ties to them are drawn, and draws no tie twice', () => {
    expect(clocks[1].pops.b).toBeLessThan(clocks[1].draws['a|b']);
    expect(Object.keys(clocks[2].draws).sort()).toEqual(['a|c', 'b|d', 'c|d']);
  });

  it('brings the person the drawing adds by itself after the one who needed them', () => {
    expect(clocks[2].pops.d).toBeGreaterThan(clocks[2].draws['a|c']);
    expect(clocks[2].draws['b|d']).toBeGreaterThan(clocks[2].pops.d);
  });

  it('stretches only the waits at a slower pace, and keeps the logo ending the same (owner, 2026-12-21)', () => {
    const slow = tiesTimeline(steps, 0.5);
    expect(slow.clocks.map(({ pops, draws }) => ({ pops, draws }))).toEqual(clocks.map(({ pops, draws }) => ({ pops, draws })));
    expect(slow.end).toBeGreaterThan(tiesTimeline(steps).end);
    expect(slow.total - slow.end).toBe(TIES_HOLD.outro);
  });
});
