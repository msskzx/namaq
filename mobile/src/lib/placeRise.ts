import { centreView, type LonLat, type MapWorld } from '@shared/battles/map';
import { coverCamera, type Camera } from './camera';

export const STEP = 10;
export const EDGE = 24;
const FLING = 500;
const ZOOMED_BY = 0.6;

export function zoomAtRise(rise: number, zoomed: number): number {
  'worklet';
  return Math.max(zoomed, Math.min(1, rise / ZOOMED_BY));
}

export function keepsUp(at: number, velocityY: number, least = 0.5): boolean {
  'worklet';
  if (Math.abs(velocityY) > FLING) return velocityY < 0;
  return at > least;
}

export function headCamera(world: MapWorld, at: LonLat, s: number, view: { width: number; height: number }, room: { top: number; bottom: number }): Camera {
  return coverCamera(centreView(world, [at], s, [view.width / 2, (room.top + room.bottom) / 2]), world, view, s);
}
