import type { Camera } from '@/lib/camera';

export type Stop = { x: number; y: number; s: number; stays: boolean };
export type Journey = { stops: readonly Stop[]; focus: readonly [number, number]; both: number };

export function journeyCamera({ stops, focus, both }: Journey, at: number): Camera {
  'worklet';
  const here = Math.max(0, Math.min(stops.length - 1, at));
  const i = Math.floor(here);
  const from = stops[i];
  const to = stops[Math.min(stops.length - 1, i + 1)];
  const t = here - i;
  const k = t * t * (3 - 2 * t);
  const apart = Math.hypot(from.x - to.x, from.y - to.y);
  const straight = from.s * Math.pow(to.s / from.s, k);
  const showsBoth = Math.min(1, both / Math.max(1, apart * Math.min(from.s, to.s)));
  const s = straight * Math.pow(showsBoth, Math.sin(Math.PI * k));
  return { s, x: focus[0] - (from.x + (to.x - from.x) * k) * s, y: focus[1] - (from.y + (to.y - from.y) * k) * s };
}

export function battleStops(spots: readonly (readonly [number, number] | undefined)[], start: Omit<Stop, 'stays'>, near: number, most: number, clear: number): Stop[] {
  const stops: Stop[] = [];
  spots.forEach((spot, i) => {
    if (!spot) { stops.push({ ...(stops[i - 1] ?? start), stays: true }); return; }
    const gaps = [spots[i - 1], spots[i + 1]].flatMap(other => (other ? [Math.hypot(other[0] - spot[0], other[1] - spot[1])] : [])).filter(gap => gap > 0);
    stops.push({ x: spot[0], y: spot[1], stays: false, s: gaps.length ? Math.min(most, Math.max(near, clear / Math.min(...gaps))) : near });
  });
  return stops;
}
