import type { Shot } from './shots';
import { abasaShots } from './abasa';
import { adiyatShots } from './adiyat';
import { nabaShots } from './naba';
import { naziatShots } from './naziat';
import { qafShots } from './qaf';
import { qalamShots } from './qalam';
import { shamsShots } from './shams';
import { waqiahShots } from './waqiah';

export { TINTS } from './pen';
export { waqiahFrames } from './waqiah';
export * as abasa from './abasa';
export * as adiyat from './adiyat';
export * as naba from './naba';
export * as naziat from './naziat';
export * as qaf from './qaf';
export * as qalam from './qalam';
export * as shams from './shams';

export type { Shot } from './shots';
export const LIVE_SHOTS: Record<string, readonly Shot[]> = {
  waqiah: waqiahShots.map((shot, i) => ({ ...shot, picture: i, begin: 0 })),
  qaf: qafShots,
  qalam: qalamShots,
  naba: nabaShots,
  naziat: naziatShots,
  abasa: abasaShots,
  shams: shamsShots,
  adiyat: adiyatShots,
};
