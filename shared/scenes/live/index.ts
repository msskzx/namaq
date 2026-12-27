import type { Shot } from './shots';
import { abasaShots } from './abasa';
import { adiyatShots } from './adiyat';
import { dimadShots } from './dimad';
import { falakShots } from './falak';
import { falaqShots } from './falaq';
import { fulkShots } from './fulk';
import { habbahShots } from './habbah';
import { hashrShots } from './hashr';
import { hijrShots } from './hijr';
import { hudaybiyahShots } from './hudaybiyah';
import { ibrahimShots } from './ibrahim';
import { nabaShots } from './naba';
import { naziatShots } from './naziat';
import { nightShots } from './night';
import { qafShots } from './qaf';
import { qalamShots } from './qalam';
import { qamarShots } from './qamar';
import { qiblahShots } from './qiblah';
import { rabwahShots } from './rabwah';
import { rainShots } from './rain';
import { sabaShots } from './saba';
import { sahabShots } from './sahab';
import { shamsShots } from './shams';
import { duhaShots } from './duha';
import { farshShots } from './farsh';
import { inshiqaqShots } from './inshiqaq';
import { jidhShots } from './jidh';
import { maeenShots } from './maeen';
import { mahdShots } from './mahd';
import { suraqahShots } from './suraqah';
import { trenchShots } from './trench';
import { wadiShots } from './wadi';
import { waqiahShots } from './waqiah';
import { zawraShots } from './zawra';
import { zillShots } from './zill';
import { citronShots } from './citron';
import { shipShots } from './ship';
import { ghaythShots } from './ghayth';
import { riverShots } from './river';
import { sabeelShots } from './sabeel';
import { salmanShots } from './salman';
import { itqShots } from './itq';
import { jiwarShots } from './jiwar';
import { sarghShots } from './sargh';
import { hayaShots } from './haya';
import { castleShots } from './castle';
import { hudhayfahShots } from './hudhayfah';
import { ukhdudShots } from './ukhdud';
import { qaradShots } from './qarad';
import { tabukShots } from './tabuk';
import { tasbihShots } from './tasbih';
import { fatihaShots } from './fatiha';
import { ikhlasShots } from './ikhlas';
import { nasShots } from './nas';
import { subhShots } from './subh';

export { TINTS } from './pen';
export { waqiahFrames } from './waqiah';
export * as abasa from './abasa';
export * as adiyat from './adiyat';
export * as dimad from './dimad';
export * as falak from './falak';
export * as falaq from './falaq';
export * as fulk from './fulk';
export * as habbah from './habbah';
export * as hashr from './hashr';
export * as ibrahim from './ibrahim';
export * as naba from './naba';
export * as naziat from './naziat';
export * as hijr from './hijr';
export * as hudaybiyah from './hudaybiyah';
export * as night from './night';
export * as qaf from './qaf';
export * as qalam from './qalam';
export * as qamar from './qamar';
export * as qiblah from './qiblah';
export * as rabwah from './rabwah';
export * as rain from './rain';
export * as saba from './saba';
export * as sahab from './sahab';
export * as shams from './shams';
export * as farsh from './farsh';
export * as inshiqaq from './inshiqaq';
export * as jidh from './jidh';
export * as maeen from './maeen';
export * as mahd from './mahd';
export * as suraqah from './suraqah';
export * as trench from './trench';
export * as wadi from './wadi';
export * as zawra from './zawra';
export * as zill from './zill';
export * as citron from './citron';
export * as ship from './ship';
export * as ghayth from './ghayth';
export * as river from './river';
export * as sabeel from './sabeel';
export * as salman from './salman';
export * as itq from './itq';
export * as jiwar from './jiwar';
export * as sargh from './sargh';
export * as haya from './haya';
export * as castle from './castle';
export * as hudhayfah from './hudhayfah';
export * as ukhdud from './ukhdud';
export * as qarad from './qarad';
export * as tabuk from './tabuk';
export * as tasbih from './tasbih';
export * as fatiha from './fatiha';
export * as ikhlas from './ikhlas';
export * as subh from './subh';

export type { Shot } from './shots';
export const LIVE_SHOTS: Record<string, readonly Shot[]> = {
  dimad: dimadShots,
  hudaybiyah: hudaybiyahShots,
  suraqah: suraqahShots,
  trench: trenchShots,
  rain: rainShots,
  night: nightShots,
  hijr: hijrShots,
  zawra: zawraShots,
  qiblah: qiblahShots,
  jidh: jidhShots,
  citron: citronShots,
  ship: shipShots,
  ghayth: ghaythShots,
  river: riverShots,
  sabeel: sabeelShots,
  salman: salmanShots,
  itq: itqShots,
  jiwar: jiwarShots,
  sargh: sarghShots,
  haya: hayaShots,
  tasbih: tasbihShots,
  castle: castleShots,
  hudhayfah: hudhayfahShots,
  ukhdud: ukhdudShots,
  qarad: qaradShots,
  tabuk: tabukShots,
  fatiha: fatihaShots,
  ikhlas: ikhlasShots,
  nas: nasShots,
  subh: subhShots,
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
