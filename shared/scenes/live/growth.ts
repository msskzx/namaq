import { clamp, ease } from './pen';

const ARRIVED = 0.99;
const LEAD = 0.35;
const UNDO = 3;
const CALM = 3;
const GUST = 0.12;
const FASTEST = 1600;

export function grow(now: number, length: number, reach: number, step: number, held: boolean) {
  'worklet';
  if (reach <= 0) return 0;
  if (reach < ARRIVED) {
    const led = length * LEAD * ease(reach);
    return now > led ? Math.max(led, now - step * length * UNDO) : led;
  }
  return held ? now : Math.min(length, now + step);
}

export function brushed(now: number, length: number, share: number) {
  'worklet';
  return clamp(now + share * length, 0, length);
}

export function gust(speed: number) {
  'worklet';
  return clamp(speed / FASTEST, -1, 1) * GUST;
}

export function calm(wind: number, step: number) {
  'worklet';
  return wind * Math.exp(-CALM * step);
}

export function shown(at: number, index: number) {
  'worklet';
  if (at <= index - 1 || at >= index + 1) return 0;
  if (at >= index || index === 0) return 1;
  return ease((at - index + 0.8) / 0.6);
}
