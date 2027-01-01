import type { Move } from '@/lib/moveHints';

export const RISE = 150;
export const SWAY = 85;
export const DRAG = 130;
export const BEATS: Record<Move, number> = { up: 1600, down: 1600, side: 1600, tap: 1500, across: 2400, hold: 1700, words: 2100, twice: 1700 };
export const STILL: Record<Move, number> = { up: 0.3, down: 0.3, side: 0.3, tap: 0.36, across: 0.25, hold: 0.6, words: 0.8, twice: 0.16 };

const smooth = (from: number, length: number, at: number) => {
  'worklet';
  const t = Math.max(0, Math.min(1, (at - from) / length));
  return t * t * (3 - 2 * t);
};

const pulse = (at: number, on: number, rise: number, off: number, fall: number) => {
  'worklet';
  return smooth(on, rise, at) * (1 - smooth(off, fall, at));
};

export const rewound = (beat: number) => {
  'worklet';
  return 0.5 - 0.5 * Math.cos(beat * Math.PI * 2);
};

export const lifted = (beat: number) => {
  'worklet';
  return pulse(beat, 0, 0.55, 0.7, 0.3);
};

const ripple = (at: number, from: number, length: number) => {
  'worklet';
  const spread = Math.max(0, Math.min(1, (at - from) / length));
  return { spread: 1 - (1 - spread) ** 2, lit: at < from ? 0 : 1 - spread ** 2 };
};

const HELD = { spread: 0.6, lit: 0.9 };

export function handAt(move: Move, beat: number) {
  'worklet';
  if (move === 'tap') return { x: 0, y: 0, press: pulse(beat, 0.1, 0.1, 0.3, 0.12), ring: 0, shown: 1, ...ripple(beat, 0.18, 0.45) };
  if (move === 'up' || move === 'down') return { x: 0, y: (move === 'up' ? -RISE : RISE) * smooth(0, 0.6, beat), press: 1, ring: 0, ...HELD, shown: pulse(beat, 0, 0.12, 0.72, 0.2) };
  if (move === 'side') return { x: SWAY * (2 * smooth(0, 0.6, beat) - 1), y: 0, press: 1, ring: 0, ...HELD, shown: pulse(beat, 0, 0.12, 0.72, 0.2) };
  if (move === 'across') return { x: SWAY - 2 * SWAY * rewound(beat), y: 0, press: 1, ring: 0, ...HELD, shown: 1 };
  if (move === 'words') {
    return { x: DRAG / 2 - DRAG * smooth(0.42, 0.4, beat), y: 0, press: pulse(beat, 0.05, 0.1, 0.9, 0.08), ring: 0, spread: HELD.spread, lit: 0, shown: pulse(beat, 0, 0.06, 0.92, 0.08) };
  }
  if (move === 'twice') return { x: 0, y: 0, press: pulse(beat, 0.08, 0.06, 0.18, 0.06) + pulse(beat, 0.28, 0.06, 0.38, 0.06), ring: 0, shown: 1, ...(beat < 0.32 ? ripple(beat, 0.12, 0.2) : ripple(beat, 0.32, 0.4)) };
  const press = pulse(beat, 0.08, 0.12, 0.86, 0.12);
  return { x: 0, y: 0, press, spread: 1, lit: 0.3 * press, ring: press * Math.max(0, Math.min(1, (beat - 0.18) / 0.55)), shown: 1 };
}

export function chevronAt(index: number, beat: number) {
  'worklet';
  return 0.25 + 0.75 * Math.max(0, Math.sin((beat * 2 - index * 0.18) * Math.PI * 2));
}
