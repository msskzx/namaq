import type { Layer } from '@shared/quran/scenes/darkSea';
import { parseHex } from '../../lib/contrast';
import { SEA_ART } from '../../lib/palette';

export type Shot = { water: number; depth: number; swell: number; rows2: number; cloud: number; night: number; topdown: number; zoom: number;
  internal: number; light: number; span: number; wind: number; deck: number };
export const SHOT_KEYS = ['water', 'depth', 'swell', 'rows2', 'cloud', 'night', 'topdown', 'zoom', 'internal', 'light', 'span', 'wind', 'deck'] as const;

export const SHOTS: Shot[] = [
  { water: 0.64, depth: 0, swell: 0.55, rows2: 0.45, cloud: 0.25, night: 0, topdown: 0, zoom: 1, internal: 0.6, light: 1, span: 40, wind: 0, deck: 0 },
  { water: 0.64, depth: 0, swell: 0.5, rows2: 0, cloud: 0.2, night: 0, topdown: 1, zoom: 1.2, internal: 1, light: 1, span: 40, wind: 0.4, deck: 0 },
  { water: 0.36, depth: 0, swell: 0.85, rows2: 0, cloud: 0.5, night: 0, topdown: 0, zoom: 1, internal: 0.3, light: 0.8, span: 26, wind: 0.3, deck: 0 },
  { water: 0.44, depth: 0, swell: 1, rows2: 1, cloud: 0.7, night: 0, topdown: 0, zoom: 1, internal: 1, light: 0.68, span: 24, wind: 1, deck: 0.15 },
  { water: 0.5, depth: 0, swell: 1, rows2: 1, cloud: 1, night: 0, topdown: 0, zoom: 1, internal: 0.6, light: 0.55, span: 40, wind: 0.6, deck: 1 },
  { water: 0.1, depth: 0.25, swell: 1, rows2: 1, cloud: 1, night: 1, topdown: 0, zoom: 1, internal: 0.4, light: 0.12, span: 40, wind: 0, deck: 1 },
  { water: -0.05, depth: 0.7, swell: 1, rows2: 1, cloud: 1, night: 1, topdown: 0, zoom: 1, internal: 0, light: 0.03, span: 40, wind: 0, deck: 1 },
  { water: -0.05, depth: 1, swell: 1, rows2: 1, cloud: 1, night: 1, topdown: 0, zoom: 1, internal: 0, light: 0, span: 40, wind: 0, deck: 1 },
];
export const LOOK: Record<Layer, number> = { surface: 0, sea: 1, wave: 2, wave2: 3, cloud: 4, night: 4, hand: 6, end: 7, meaning: 7 };
export const NIGHT_STEP = 1;
export const CLOUD_START = 0.018;
export function cloudSpeed(wind: number): number {
  'worklet';
  return 0.006 + 0.02 * wind;
}
const RECITED: Partial<Shot> = { swell: 0.4, rows2: 0.5, cloud: 0.6, night: 0.35, light: -0.4 };

export function shotAt(look: number, recited = 0): Shot {
  'worklet';
  const at = Math.max(0, Math.min(SHOTS.length - 1, look));
  const i = Math.min(SHOTS.length - 2, Math.floor(at)), f = at - i, a = SHOTS[i], b = SHOTS[i + 1];
  const shot = { ...a };
  for (const key of SHOT_KEYS) shot[key] = a[key] + (b[key] - a[key]) * f + (RECITED[key] ?? 0) * recited * (1 - Math.min(1, at));
  return shot;
}

export function ambience(look: number): number {
  'worklet';
  const shot = shotAt(look);
  return (0.25 + 0.75 * shot.wind) * (1 - shot.night);
}

type SeaColour = keyof typeof SEA_ART.sea;
export const SEA_COLOURS = Object.fromEntries(Object.entries(SEA_ART.sea).map(([name, hex]) => {
  const { r, g, b } = parseHex(hex);
  return [name, [r / 255, g / 255, b / 255]];
})) as Record<SeaColour, number[]>;
