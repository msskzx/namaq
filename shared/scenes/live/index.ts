import type { Shot } from './shots';
import { abasaShots } from './abasa';
import { adiyatShots } from './adiyat';
import { hashrShots } from './hashr';
import { nabaShots } from './naba';
import { naziatShots } from './naziat';
import { qafShots } from './qaf';
import { qalamShots } from './qalam';
import { qamarShots } from './qamar';
import { shamsShots } from './shams';
import { duhaShots } from './duha';
import { farshShots } from './farsh';
import { inshiqaqShots } from './inshiqaq';
import { maeenShots } from './maeen';
import { mahdShots } from './mahd';
import { waqiahShots } from './waqiah';

export { TINTS } from './pen';
export { waqiahFrames } from './waqiah';
export * as abasa from './abasa';
export * as adiyat from './adiyat';
export * as hashr from './hashr';
export * as naba from './naba';
export * as naziat from './naziat';
export * as qaf from './qaf';
export * as qalam from './qalam';
export * as qamar from './qamar';
export * as shams from './shams';
export * as farsh from './farsh';
export * as inshiqaq from './inshiqaq';
export * as maeen from './maeen';
export * as mahd from './mahd';

export type { Shot } from './shots';
export const LIVE_SHOTS: Record<string, readonly Shot[]> = {
  waqiah: waqiahShots.map((shot, i) => ({ ...shot, picture: i, begin: 0 })),
  qaf: qafShots,
  qamar: qamarShots,
  hashr: hashrShots,
  qalam: qalamShots,
  naba: nabaShots,
  naziat: naziatShots,
  abasa: abasaShots,
  shams: shamsShots,
  adiyat: adiyatShots,
  duha: duhaShots,
  farsh: farshShots,
  inshiqaq: inshiqaqShots,
  maeen: maeenShots,
  mahd: mahdShots,
};
