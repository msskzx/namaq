import { num } from '../../quran/arabicNumber';
import { surahName } from '../../quran/surahNames';
import abasa from './abasa.json';
import adiyat from './adiyat.json';
import dimad from './dimad.json';
import falak from './falak.json';
import falaq from './falaq.json';
import fulk from './fulk.json';
import habbah from './habbah.json';
import hashr from './hashr.json';
import hijr from './hijr.json';
import hudaybiyah from './hudaybiyah.json';
import ibrahim from './ibrahim.json';
import naba from './naba.json';
import naziat from './naziat.json';
import night from './night.json';
import qaf from './qaf.json';
import qalam from './qalam.json';
import qamar from './qamar.json';
import qiblah from './qiblah.json';
import rabwah from './rabwah.json';
import rain from './rain.json';
import saba from './saba.json';
import sahab from './sahab.json';
import shams from './shams.json';
import duha from './duha.json';
import farsh from './farsh.json';
import inshiqaq from './inshiqaq.json';
import jidh from './jidh.json';
import maeen from './maeen.json';
import mahd from './mahd.json';
import suraqah from './suraqah.json';
import trench from './trench.json';
import wadi from './wadi.json';
import waqiah from './waqiah.json';
import zawra from './zawra.json';
import zill from './zill.json';

export type DrawnMeaning = { ayah: number; word: number; phrase: string; meaning: string };
type Shown = { start: number; stop: number; darkInk: boolean; veil: number[] };
export type DrawnPage = Shown & { from: number; to: number; skip?: number; until?: number; meanings: DrawnMeaning[] };
export type HadithPage = Shown & { words: number[]; isnad: boolean };
export type AyatScene = { id: string; surah: number; pages: DrawnPage[] };
export type HadithScene = { id: string; title: string; book: 'bukhari' | 'muslim'; hadith: number; whole: boolean; pages: HadithPage[] };
export type DrawnScene = AyatScene | HadithScene;

const SAHIH = { bukhari: { book: 'صحيح البخاري', author: 'البخاري' }, muslim: { book: 'صحيح مسلم', author: 'مسلم' } };

export const AYAT_SCENES: AyatScene[] = [habbah, rabwah, falaq, fulk, wadi, ibrahim, sahab, zill, saba, falak, mahd, qaf, farsh, qamar, waqiah, hashr, maeen, qalam, naba, naziat, abasa, inshiqaq, shams, duha, adiyat];
export const HADITH_SCENES = [dimad, hudaybiyah, trench, suraqah, rain, night, hijr, zawra, qiblah, jidh] as HadithScene[];
export const DRAWN_SCENES: DrawnScene[] = [...HADITH_SCENES, ...AYAT_SCENES];
export const ofHadith = (scene: DrawnScene): scene is HadithScene => 'hadith' in scene;
export const drawnScene = (id?: string) => DRAWN_SCENES.find(scene => scene.id === id);

const range = (from: number, to: number) => (from === to ? num(from) : `${num(from)} إلى ${num(to)}`);
export const drawnRange = ({ pages }: AyatScene) => range(pages[0].from, pages[pages.length - 1].to);
export const hadithBook = ({ book }: HadithScene) => SAHIH[book];
export const hadithPlace = ({ book, hadith }: HadithScene) => `${SAHIH[book].book} ${num(hadith)}`;
export const drawnName = (scene: DrawnScene) => (ofHadith(scene) ? scene.title : `${surahName(scene.surah)} ${drawnRange(scene)}`);
const ayatName = ({ from, to }: DrawnPage) => (from === to ? `الآية ${num(from)}` : `الآيات ${range(from, to)}`);
export const pageNames = (scene: DrawnScene) => (ofHadith(scene) ? scene.pages.map((_, i) => `الصفحة ${num(i + 1)} من ${num(scene.pages.length)}`) : scene.pages.map(page => {
  const same = scene.pages.filter(each => each.from === page.from && each.to === page.to);
  return same.length > 1 ? `${ayatName(page)}، ${num(same.indexOf(page) + 1)} من ${num(same.length)}` : ayatName(page);
}));
export const pageKeys = (scene: AyatScene, { from, to }: DrawnPage) => Array.from({ length: to - from + 1 }, (_, i) => `${scene.surah}:${from + i}`);
export const pageAyat = (scene: AyatScene, page: DrawnPage) => pageKeys(scene, page).map((key, i, keys) => {
  const whole = i < keys.length - 1 || page.until === undefined;
  return { key, skip: i ? 0 : page.skip ?? 0, until: whole ? undefined : page.until, ends: whole };
});
