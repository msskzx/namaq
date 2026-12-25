import { describe, expect, it } from 'vitest';
import { LANDS } from './lands';
import { freeSpot, lastYear, ownersIn, ownersLine, ringOf, stateRefs, statesIn, type NameBox } from './states';

const YEARS = Array.from({ length: lastYear(LANDS) }, (_, i) => i + 1);
const owners = (slug: string, year: number) => ownersIn(LANDS.lands.find(land => land.slug === slug)!, year);

describe('the lands of the Romans, the Persians and the Muslims', () => {
  it('names a source for every owner and every city taken, in every year', () => {
    for (const { slug, held, taken } of LANDS.lands) {
      for (const each of held) expect(each.refs.length, slug).toBeGreaterThan(0);
      for (const { ref } of taken) expect(ref.text && ref.url, slug).toBeTruthy();
    }
    for (const year of YEARS) expect(stateRefs(LANDS, year).length, String(year)).toBeGreaterThan(0);
  });

  it('stripes a land from its first city to its last, then gives it to the Muslims', () => {
    expect([5, 6, 12, 13, 20, 21].map(year => owners('sham', year).join('+')))
      .toEqual(['persia', 'rome', 'rome', 'rome+muslims', 'rome+muslims', 'muslims']);
    expect([5, 6, 19, 20, 22, 23].map(year => owners('misr', year).join('+')))
      .toEqual(['rome+persia', 'rome', 'rome', 'rome+muslims', 'rome+muslims', 'muslims']);
    expect(owners('arab', 10)).toEqual([]);
    expect(YEARS.every(year => owners('rum', year).join() === 'rome')).toBe(true);
  });

  it('says the owners of the year in one line', () => {
    expect(ownersLine(LANDS, 5)).toBe('الشام والعراق لفارس، ومصر بين الروم وفارس');
    expect(ownersLine(LANDS, 15)).toBe('مصر للروم، والمسلمون يفتحون الشام والعراق');
    expect(ownersLine(LANDS, 41)).toBe('الشام ومصر والعراق وبلاد فارس للمسلمين');
  });

  it('closes every ring, and draws a border only where the owner changes', () => {
    for (const { slug, rings } of LANDS.lands) for (const ring of rings) {
      const ends = ring.map(i => (i < 0 ? [...LANDS.arcs[~i]].reverse() : LANDS.arcs[i]));
      ends.forEach((arc, i) => expect(arc[arc.length - 1], slug).toEqual(ends[(i + 1) % ends.length][0]));
      expect(ringOf(LANDS, ring).length, slug).toBeGreaterThan(2);
    }
    const muslims = statesIn(LANDS, 41).find(area => area.by.join() === 'muslims')!;
    const uses = muslims.lands.flatMap(land => land.rings.flat()).map(i => (i < 0 ? ~i : i));
    const inner = uses.filter((arc, i) => uses.indexOf(arc) !== i);
    expect(inner.length).toBeGreaterThan(0);
    expect(muslims.edge.some(arc => inner.includes(arc))).toBe(false);
  });

  it('moves a name to its next spot when a pin holds the first, and leaves it out when none is free', () => {
    const flat = ([lon, lat]: readonly [number, number]) => [lon * 10, -lat * 10] as const;
    const room: NameBox = [0, -1000, 1000, 0];
    const first = freeSpot('persia', flat, [], room, [20, 10])!;
    const [x, y] = flat(first);
    const next = freeSpot('persia', flat, [[x - 1, y - 1, x + 1, y + 1]], room, [20, 10]);
    expect(next).toBeDefined();
    expect(next).not.toEqual(first);
    expect(freeSpot('persia', flat, [room], room, [20, 10])).toBeUndefined();
  });
});
