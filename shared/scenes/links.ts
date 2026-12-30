import { DARK_SEA_KEY } from '../quran/scenes/darkSea';
import { blockAyat, RAHMAN_KEY, rahmanSections, SCENE_HADITH_BY_ID, type HadithRef, type RahmanBlock } from '../quran/scenes/rahman';
import { CALIPH_TEXTS, CALIPHS, type Caliph } from './caliphs';
import { DRAWN_SCENES, ofBook, ofSurah, pageKeys, type DrawnScene } from './drawn';
import { surahHadith, surahKeys } from './drawn/surah';
import type { SceneSource } from './sceneSlice';
import { LATER, UMAR_KEY, UMAR_PAGES, UMAR_TEXTS, type UmarTextKey } from './umar';

export type SceneHadithLink = HadithRef | { book: 'tirmidhi'; n: number };
export type SceneLink = { ayah: string } | { person: string } | { story: string } | { battle: string } | (SceneHadithLink & { quoted?: true });

const ayah = (key: string): SceneLink => ({ ayah: key });
const quoted = (hadith: SceneHadithLink): SceneLink => ({ ...hadith, quoted: true });

const ABOUT: Readonly<Record<string, readonly SceneLink[]>> = {
  trench: [{ person: 'jabir-ibn-abdullah' }],
  night: [{ person: 'abu-hurayrah' }],
  jiwar: [{ person: 'abu-bakr-as-siddiq' }],
  sargh: [{ person: 'umar-ibn-al-khattab' }],
  haya: [{ person: 'uthman-ibn-affan' }],
  tasbih: [{ person: 'fatimah-bint-muhammad' }, { person: 'ali-ibn-abi-talib' }],
  hudhayfah: [{ person: 'hudhayfah-ibn-al-yaman' }],
  qarad: [{ person: 'salamah-ibn-al-akwa' }],
  tabuk: [{ battle: 'tabuk' }],
  salman: [{ story: 'islam-of-salman-al-farisi' }],
  itq: [{ story: 'islam-of-salman-al-farisi' }],
};
const CALIPH_PERSON = { 'abu-bakr': 'abu-bakr-as-siddiq', uthman: 'uthman-ibn-affan', ali: 'ali-ibn-abi-talib' } as const satisfies Record<Caliph['key'], string>;
const UMAR: SceneLink = { person: 'umar-ibn-al-khattab' };
const report = ({ book, n }: Pick<SceneSource, 'book' | 'n'>): SceneLink[] => (book === 'siyar' ? [] : [{ book, n }]);

export const DARK_SEA_LINKS: SceneLink[] = [ayah(DARK_SEA_KEY)];

export function drawnPageLinks(scene: DrawnScene, at: number): SceneLink[] {
  if (ofSurah(scene)) return [...surahKeys(scene, scene.pages[at]).map(ayah), ...surahHadith(scene.pages[at]).map(quoted)];
  if (!ofBook(scene)) return pageKeys(scene, scene.pages[at]).map(ayah);
  return [scene.book === 'siyar' ? { person: scene.person } : { book: scene.book, n: scene.hadith }, ...(ABOUT[scene.id] ?? [])];
}

export const rahmanBlockLinks = (block: RahmanBlock): SceneLink[] => {
  if (block.kind !== 'hadith') return blockAyat(block).map(ayah);
  const { book, n, also = [] } = SCENE_HADITH_BY_ID[block.id];
  return [{ book, n }, ...also].flatMap(report).map(link => ('book' in link ? quoted(link) : link));
};

export function caliphPageLinks(caliph: Caliph, at: number): SceneLink[] {
  const page = caliph.pages[at];
  return [...(page?.ayah ? [ayah(page.ayah.key)] : []), ...(page ? report(CALIPH_TEXTS[page.text]) : []), { person: CALIPH_PERSON[caliph.key] }];
}

const UMAR_PAGE_TEXTS: (UmarTextKey | undefined)[] = ['companion' as const, ...LATER.map(({ key }) => (key in UMAR_TEXTS ? key as UmarTextKey : undefined))];
export const umarPageLinks = (page: number): SceneLink[] => {
  const text = UMAR_PAGE_TEXTS[page - (UMAR_PAGES.length - UMAR_PAGE_TEXTS.length)];
  return [...(text ? report(UMAR_TEXTS[text]) : []), UMAR];
};

export type SceneLinks = { id: string; links: SceneLink[] };

export function sceneLinks(rahmanKeys: string[]): SceneLinks[] {
  const [first, ...rest] = CALIPHS.map(caliph => ({ id: caliph.key as string, links: caliph.pages.flatMap((_, at) => caliphPageLinks(caliph, at)) }));
  return [
    { id: DARK_SEA_KEY, links: DARK_SEA_LINKS },
    ...DRAWN_SCENES.map(scene => ({ id: scene.id, links: scene.pages.flatMap((_, at) => drawnPageLinks(scene, at)) })),
    { id: RAHMAN_KEY, links: rahmanSections(rahmanKeys).flatMap(section => section.blocks.flatMap(rahmanBlockLinks)) },
    first,
    { id: UMAR_KEY, links: UMAR_PAGES.flatMap((_, page) => umarPageLinks(page)) },
    ...rest,
  ];
}

export const linkKey = (link: SceneLink) => ('ayah' in link ? link.ayah : 'person' in link ? `person:${link.person}` : 'story' in link ? `story:${link.story}` : 'battle' in link ? `battle:${link.battle}` : `${link.book}:${link.n}`);
