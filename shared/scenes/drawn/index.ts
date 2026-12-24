import { num } from '../../quran/arabicNumber';
import { surahName } from '../../quran/surahNames';
import abasa from './abasa.json';
import adiyat from './adiyat.json';
import falak from './falak.json';
import falaq from './falaq.json';
import fulk from './fulk.json';
import habbah from './habbah.json';
import hashr from './hashr.json';
import ibrahim from './ibrahim.json';
import naba from './naba.json';
import naziat from './naziat.json';
import qaf from './qaf.json';
import qalam from './qalam.json';
import qamar from './qamar.json';
import rabwah from './rabwah.json';
import saba from './saba.json';
import sahab from './sahab.json';
import shams from './shams.json';
import duha from './duha.json';
import farsh from './farsh.json';
import inshiqaq from './inshiqaq.json';
import maeen from './maeen.json';
import mahd from './mahd.json';
import wadi from './wadi.json';
import waqiah from './waqiah.json';
import zill from './zill.json';

export type DrawnMeaning = { ayah: number; word: number; phrase: string; meaning: string };
export type DrawnPage = { from: number; to: number; skip?: number; until?: number; start: number; stop: number; darkInk: boolean; meanings: DrawnMeaning[] };
export type DrawnScene = { id: string; surah: number; pages: DrawnPage[] };

export const DRAWN_SCENES: DrawnScene[] = [habbah, rabwah, falaq, fulk, wadi, ibrahim, sahab, zill, saba, falak, mahd, qaf, farsh, qamar, waqiah, hashr, maeen, qalam, naba, naziat, abasa, inshiqaq, shams, duha, adiyat];
export const drawnScene = (id?: string) => DRAWN_SCENES.find(scene => scene.id === id);

const range = (from: number, to: number) => (from === to ? num(from) : `${num(from)} إلى ${num(to)}`);
export const drawnRange = ({ pages }: DrawnScene) => range(pages[0].from, pages[pages.length - 1].to);
export const drawnName = (scene: DrawnScene) => `${surahName(scene.surah)} ${drawnRange(scene)}`;
const ayatName = ({ from, to }: DrawnPage) => (from === to ? `الآية ${num(from)}` : `الآيات ${range(from, to)}`);
export const pageNames = ({ pages }: DrawnScene) => pages.map(page => {
  const same = pages.filter(each => each.from === page.from && each.to === page.to);
  return same.length > 1 ? `${ayatName(page)}، ${num(same.indexOf(page) + 1)} من ${num(same.length)}` : ayatName(page);
});
export const pageKeys = (scene: DrawnScene, { from, to }: DrawnPage) => Array.from({ length: to - from + 1 }, (_, i) => `${scene.surah}:${from + i}`);
export const pageAyat = (scene: DrawnScene, page: DrawnPage) => pageKeys(scene, page).map((key, i, keys) => {
  const whole = i < keys.length - 1 || page.until === undefined;
  return { key, skip: i ? 0 : page.skip ?? 0, until: whole ? undefined : page.until, ends: whole };
});
