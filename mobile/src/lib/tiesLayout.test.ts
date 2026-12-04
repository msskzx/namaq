import { describe, expect, it } from 'vitest';
import { arrange, crossings, relax } from './tiesLayout';

const square = new Map([['a', { x: 0, y: 0 }], ['b', { x: 100, y: 100 }], ['c', { x: 100, y: 0 }], ['d', { x: 0, y: 100 }]]);

describe('crossings', () => {
  it('counts two lines that cross, and not two that only share a person', () => {
    expect(crossings([{ a: 'a', b: 'b' }, { a: 'c', b: 'd' }], square)).toBe(1);
    expect(crossings([{ a: 'a', b: 'c' }, { a: 'c', b: 'b' }], square)).toBe(0);
  });
});

describe('arrange', () => {
  const size = { w: 120, h: 44, width: 360, link: 110 };
  const nodes = ['a', 'b', 'c', 'd', 'e', 'f'];
  const chain = [{ a: 'a', b: 'b' }, { a: 'b', b: 'c' }, { a: 'c', b: 'd' }, { a: 'd', b: 'e' }, { a: 'e', b: 'f' }];
  const row = new Map(nodes.map((id, i) => [id, { x: 60 + ((i * 2) % 5) * 140, y: (i % 2) * 120 }]));

  it('keeps the rows when they fit and nothing crosses (owner, 2026-12-04)', () => {
    const rows = new Map([['a', { x: 60, y: 0 }], ['b', { x: 60, y: 100 }]]);
    expect(arrange(['a', 'b'], [{ a: 'a', b: 'b' }], rows, true, size)).toEqual({ at: rows, relaxed: false });
  });

  it('lets the ties pull people together when the rows are too wide or tangled, inside the width', () => {
    expect(crossings(chain, row)).toBeGreaterThan(0);
    const { at, relaxed } = arrange(nodes, chain, row, false, size);
    expect(relaxed).toBe(true);
    expect(crossings(chain, at)).toBeLessThan(crossings(chain, row));
    for (const p of at.values()) {
      expect(p.x - size.w / 2).toBeGreaterThanOrEqual(-0.5);
      expect(p.x + size.w / 2).toBeLessThanOrEqual(size.width + 0.5);
    }
  });

  it('never trades fitting rows for a drawing with as many crossings', () => {
    const x = [{ a: 'a', b: 'b' }, { a: 'c', b: 'd' }];
    expect(arrange(['a', 'b', 'c', 'd'], x, square, true, size).relaxed).toBe(crossings(x, relax(['a', 'b', 'c', 'd'], x, square, size)) < 1);
  });

  it('never lets two people cover each other, even when many crowd a narrow card', () => {
    const many = Array.from({ length: 15 }, (_, i) => `p${i}`);
    const ties = many.slice(1).map((id, i) => ({ a: many[(i * 7) % (i + 1)], b: id }));
    const start = new Map(many.map((id, i) => [id, { x: 60 + (i % 3) * 120, y: Math.floor(i / 3) * 100 }]));
    const placed = [...relax(many, ties, start, size).values()];
    placed.forEach((p, i) => placed.slice(i + 1).forEach((q) => {
      expect(Math.abs(p.x - q.x) >= size.w || Math.abs(p.y - q.y) >= size.h).toBe(true);
    }));
  });

  it('gives the same picture for the same people every time', () => {
    expect([...arrange(nodes, chain, row, false, size).at]).toEqual([...arrange(nodes, chain, row, false, size).at]);
  });
});
