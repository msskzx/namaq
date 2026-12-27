import { num } from '../../quran/arabicNumber';
import { surahName } from '../../quran/surahNames';
import { volumeLabel } from '../../tarajim';
import abasa from './abasa.json';
import adiyat from './adiyat.json';
import dimad from './dimad.json';
import fatiha from './fatiha.json';
import falak from './falak.json';
import falaq from './falaq.json';
import fulk from './fulk.json';
import habbah from './habbah.json';
import hashr from './hashr.json';
import hijr from './hijr.json';
import hudaybiyah from './hudaybiyah.json';
import ibrahim from './ibrahim.json';
import ikhlas from './ikhlas.json';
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
import citron from './citron.json';
import ship from './ship.json';
import ghayth from './ghayth.json';
import river from './river.json';
import sabeel from './sabeel.json';
import salman from './salman.json';
import itq from './itq.json';
import jiwar from './jiwar.json';
import sargh from './sargh.json';
import haya from './haya.json';
import tasbih from './tasbih.json';
import castle from './castle.json';
import hudhayfah from './hudhayfah.json';
import ukhdud from './ukhdud.json';
import qarad from './qarad.json';
import tabuk from './tabuk.json';
import nas from './nas.json';
import subh from './subh.json';
import { surahKeys, type SurahScene } from './surah';
import type { Explainer } from './words';

export type DrawnMeaning = { ayah: number; word: number; phrase: string; meaning: string };
export type Shown = { start: number; stop: number; darkInk: boolean; veil: number[] };
export type DrawnPage = Shown & { from: number; to: number; skip?: number; until?: number; meanings: DrawnMeaning[]; explains?: 'meanings' | number };
export type BookMeaning = { phrase: string; meaning: string; book: Explainer; at: string; url: string };
export type BookPage = Shown & { words: number[]; isnad: number; meanings?: BookMeaning[] };
export type AyatScene = { id: string; surah: number; topic?: number; pages: DrawnPage[] };
export type HadithScene = { id: string; title: string; book: 'bukhari' | 'muslim'; hadith: number; whole: boolean; pages: BookPage[] };
export type SiyarScene = { id: string; title: string; book: 'siyar'; person: string; volume: number; printed: [from: number, to: number]; whole: boolean; pages: BookPage[] };
export type BookScene = HadithScene | SiyarScene;
export type DrawnScene = AyatScene | BookScene | SurahScene;

const SAHIH = { bukhari: { book: 'صحيح البخاري', author: 'البخاري' }, muslim: { book: 'صحيح مسلم', author: 'مسلم' } };

export const AYAT_SCENES: AyatScene[] = [habbah, rabwah, falaq, fulk, wadi, ibrahim, sahab, zill, saba, falak, mahd, qaf, farsh, qamar, waqiah, hashr, maeen, qalam, naba, naziat, abasa, inshiqaq, shams, duha, adiyat];
export const HADITH_SCENES = [dimad, hudaybiyah, trench, suraqah, rain, night, hijr, zawra, qiblah, jidh, citron, ship, ghayth, river, sabeel, jiwar, sargh, haya, tasbih, castle, hudhayfah, ukhdud, qarad, tabuk] as HadithScene[];
export const BOOK_SCENES = [...HADITH_SCENES, salman as SiyarScene, itq as SiyarScene];
export const SURAH_SCENES = [fatiha, ikhlas, subh, nas] as SurahScene[];
export const DRAWN_SCENES: DrawnScene[] = [...SURAH_SCENES, ...BOOK_SCENES, ...AYAT_SCENES];
export const ofBook = (scene: DrawnScene): scene is BookScene => 'book' in scene;
export const ofSurah = (scene: DrawnScene): scene is SurahScene => 'kind' in scene;
export const drawnScene = (id?: string) => DRAWN_SCENES.find(scene => scene.id === id);

const range = (from: number, to: number) => (from === to ? num(from) : `${num(from)} إلى ${num(to)}`);
export const topicOf = <Scene extends AyatScene | SurahScene>(scene: Scene): Scene => ('topic' in scene ? { ...scene, pages: scene.pages.filter(page => 'from' in page && page.from >= scene.topic!) } : scene);
export const shownRange = ({ pages }: AyatScene) => range(pages[0].from, pages[pages.length - 1].to);
export function bookSource(scene: BookScene): { book: string; author: string; at: string } {
  if (scene.book !== 'siyar') return { ...SAHIH[scene.book], at: num(scene.hadith) };
  const { book, part } = volumeLabel(scene.volume);
  return { book, author: 'الذهبي', at: `${part === undefined ? '' : `${num(part)}/`}${range(...scene.printed)}` };
}
export const bookPlace = (scene: BookScene) => {
  const { book, at } = bookSource(scene);
  return `${book} ${at}`;
};
export const drawnName = (scene: DrawnScene) => (ofBook(scene) ? scene.title : ofSurah(scene) ? `سورة ${surahName(scene.surah)}` : `${surahName(scene.surah)} ${shownRange(topicOf(scene))}`);
const ayatName = ({ from, to, explains }: DrawnPage) => {
  const ayat = from === to ? `الآية ${num(from)}` : `الآيات ${range(from, to)}`;
  if (explains === undefined) return ayat;
  return explains === 'meanings' ? `معاني ${ayat}` : `تفسير ${ayat}`;
};
const countedNames = <Page>(pages: readonly Page[], nameOf: (page: Page) => string) => {
  const names = pages.map(nameOf);
  return names.map((name, i) => {
    const same = names.filter(each => each === name).length;
    return same > 1 ? `${name}، ${num(names.slice(0, i + 1).filter(each => each === name).length)} من ${num(same)}` : name;
  });
};
export const pageNames = (scene: DrawnScene) => (ofBook(scene) ? scene.pages.map((_, i) => `الصفحة ${num(i + 1)} من ${num(scene.pages.length)}`)
  : ofSurah(scene) ? countedNames(scene.pages, page => page.name) : countedNames(scene.pages, ayatName));
export const sceneKeys = (scene: AyatScene | SurahScene): string[] => [...new Set(ofSurah(scene) ? scene.pages.flatMap(page => surahKeys(scene, page)) : scene.pages.flatMap(page => pageKeys(scene, page)))];
export const pageKeys = (scene: Pick<AyatScene, 'surah'>, { from, to }: Pick<DrawnPage, 'from' | 'to'>) => Array.from({ length: to - from + 1 }, (_, i) => `${scene.surah}:${from + i}`);
export const pageAyat = (scene: Pick<AyatScene, 'surah'>, page: Pick<DrawnPage, 'from' | 'to' | 'skip' | 'until'>) => pageKeys(scene, page).map((key, i, keys) => {
  const whole = i < keys.length - 1 || page.until === undefined;
  return { key, skip: i ? 0 : page.skip ?? 0, until: whole ? undefined : page.until, ends: whole };
});
