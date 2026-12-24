import type { Shot } from './shots';
import { abasaShots } from './abasa';
import { adiyatShots } from './adiyat';
import { falakShots } from './falak';
import { falaqShots } from './falaq';
import { fulkShots } from './fulk';
import { habbahShots } from './habbah';
import { hashrShots } from './hashr';
import { ibrahimShots } from './ibrahim';
import { nabaShots } from './naba';
import { naziatShots } from './naziat';
import { qafShots } from './qaf';
import { qalamShots } from './qalam';
import { qamarShots } from './qamar';
import { rabwahShots } from './rabwah';
import { sabaShots } from './saba';
import { sahabShots } from './sahab';
import { shamsShots } from './shams';
import { duhaShots } from './duha';
import { farshShots } from './farsh';
import { inshiqaqShots } from './inshiqaq';
import { maeenShots } from './maeen';
import { mahdShots } from './mahd';
import { wadiShots } from './wadi';
import { waqiahShots } from './waqiah';
import { zillShots } from './zill';

export { TINTS } from './pen';
export { waqiahFrames } from './waqiah';
export * as abasa from './abasa';
export * as adiyat from './adiyat';
export * as falak from './falak';
export * as falaq from './falaq';
export * as fulk from './fulk';
export * as habbah from './habbah';
export * as hashr from './hashr';
export * as ibrahim from './ibrahim';
export * as naba from './naba';
export * as naziat from './naziat';
export * as qaf from './qaf';
export * as qalam from './qalam';
export * as qamar from './qamar';
export * as rabwah from './rabwah';
export * as saba from './saba';
export * as sahab from './sahab';
export * as shams from './shams';
export * as farsh from './farsh';
export * as inshiqaq from './inshiqaq';
export * as maeen from './maeen';
export * as mahd from './mahd';
export * as wadi from './wadi';
export * as zill from './zill';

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
  habbah: habbahShots,
  rabwah: rabwahShots,
  falaq: falaqShots,
  fulk: fulkShots,
  wadi: wadiShots,
  ibrahim: ibrahimShots,
  sahab: sahabShots,
  zill: zillShots,
  saba: sabaShots,
  falak: falakShots,
};
