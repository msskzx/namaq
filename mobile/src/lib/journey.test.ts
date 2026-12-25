import { describe, expect, it } from 'vitest';
import { battleStops, journeyCamera } from './journey';

const start = { x: 500, y: 500, s: 1 };
const spots = [undefined, [100, 100], [900, 300], undefined, [901, 301]] as const;
const journey = { stops: battleStops(spots, start, 2, 6, 100), focus: [200, 300] as const, both: 250 };
const seen = (at: number, [x, y]: readonly [number, number]) => { const camera = journeyCamera(journey, at); return [camera.x + x * camera.s, camera.y + y * camera.s]; };

describe('the journey between the battles of a year', () => {
  it('stands each placed battle in the middle of the open map, and stays put on one with no place', () => {
    spots.forEach((spot, i) => { if (spot) seen(i, spot).forEach((edge, axis) => expect(edge).toBeCloseTo(journey.focus[axis])); });
    expect(journey.stops[0]).toEqual({ ...start, stays: true });
    expect(journeyCamera(journey, 3)).toEqual(journeyCamera(journey, 2));
  });

  it('pulls back half way between two far battles until both can be seen', () => {
    const [from, to] = [seen(1.5, [100, 100]), seen(1.5, [900, 300])];
    expect(Math.hypot(from[0] - to[0], from[1] - to[1])).toBeLessThanOrEqual(journey.both + 1e-6);
  });

  it('comes nearer where two battles are close, and never past the limit', () => {
    expect(journey.stops[1].s).toBe(2);
    expect(journey.stops[4].s).toBe(2);
    expect(battleStops([[0, 0], [10, 0]], start, 2, 6, 100).map(stop => stop.s)).toEqual([6, 6]);
  });
});
