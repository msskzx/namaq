import { describe, expect, it } from 'vitest';
import { TIES_HOLD, TIES_SAFE, TIES_SIZES, tiesTimeline, tiesView, type TiesLine, type TiesStep } from './tiesVideo';

const line = (who: string, of: string): TiesLine => ({ pair: [who, of].sort().join('|'), who, of, word: 'أخت', doubt: '', colour: '#ffffff', dashed: false, along: 0.5 });
const place = (...slugs: string[]) => Object.fromEntries(slugs.map((slug, i) => [slug, { x: i, y: i }]));
const steps: TiesStep[] = [
  { view: { k: 1, x: 0, y: 0 }, place: place('a'), enters: ['a'], brings: [], lines: [] },
  { view: { k: 1, x: 0, y: 0 }, place: place('a', 'b'), enters: ['b'], brings: [], lines: [line('b', 'a')] },
  { view: { k: 1, x: 0, y: 0 }, place: place('a', 'b', 'c', 'd'), enters: ['c'], brings: ['d'], lines: [line('b', 'a'), line('c', 'a'), line('d', 'b'), line('d', 'c')] },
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

describe('where a drawing sits in the frame (owner, 2026-12-24)', () => {
  const beside = TIES_SAFE.beside!;
  const seen = (boxes: { x: number; y: number; w: number; h: number }[]) => {
    const { k, x, y } = tiesView(boxes, TIES_SAFE);
    return { k, boxes: boxes.map(box => ({ left: x + (box.x - box.w / 2) * k, right: x + (box.x + box.w / 2) * k, top: y + (box.y - box.h / 2) * k, bottom: y + (box.y + box.h / 2) * k })) };
  };

  it('uses the free width above the buttons, and narrows only beside them', () => {
    const tall = 440;
    const above = seen([{ x: 170, y: 0, w: 330, h: 42 }, { x: 170, y: tall, w: 120, h: 42 }]);
    const below = seen([{ x: 170, y: 0, w: 120, h: 42 }, { x: 170, y: tall, w: 330, h: 42 }]);
    expect(above.k).toBeGreaterThan(below.k);
    for (const box of [...above.boxes, ...below.boxes]) {
      const row = box.bottom > beside.top ? beside : TIES_SAFE;
      expect(box.left).toBeGreaterThanOrEqual(row.left - 0.01);
      expect(box.right).toBeLessThanOrEqual(row.right + 0.01);
      expect(box.top).toBeGreaterThanOrEqual(TIES_SAFE.top - 0.01);
      expect(box.bottom).toBeLessThanOrEqual(TIES_SAFE.bottom - TIES_SIZES.foot + 0.01);
    }
  });
});
