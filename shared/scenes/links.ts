import { DARK_SEA_KEY } from '../quran/scenes/darkSea';
import { blockAyat, RAHMAN_KEY, rahmanSections, SCENE_HADITH_BY_ID, type HadithRef, type RahmanBlock } from '../quran/scenes/rahman';
import { CALIPH_TEXTS, CALIPHS, type CaliphPage } from './caliphs';
import { DRAWN_SCENES, ofBook, ofSurah, pageKeys, type DrawnScene } from './drawn';
import { surahHadith, surahKeys } from './drawn/surah';
import type { SceneSource } from './sceneSlice';
import { LATER, UMAR_KEY, UMAR_PAGES, UMAR_TEXTS, type UmarTextKey } from './umar';

export type SceneHadithLink = HadithRef | { book: 'tirmidhi'; n: number };
export type SceneLink = { ayah: string } | { person: string } | SceneHadithLink;

const ayah = (key: string): SceneLink => ({ ayah: key });
const report = ({ book, n }: Pick<SceneSource, 'book' | 'n'>): SceneLink[] => (book === 'siyar' ? [] : [{ book, n }]);

export const DARK_SEA_LINKS: SceneLink[] = [ayah(DARK_SEA_KEY)];

export const drawnPageLinks = (scene: DrawnScene, at: number): SceneLink[] => (ofSurah(scene) ? [...surahKeys(scene, scene.pages[at]).map(ayah), ...surahHadith(scene.pages[at])] : !ofBook(scene) ? pageKeys(scene, scene.pages[at]).map(ayah) : scene.book === 'siyar' ? [{ person: scene.person }] : [{ book: scene.book, n: scene.hadith }]);

export const rahmanBlockLinks = (block: RahmanBlock): SceneLink[] => {
  if (block.kind !== 'hadith') return blockAyat(block).map(ayah);
  const { book, n, also = [] } = SCENE_HADITH_BY_ID[block.id];
  return [{ book, n }, ...also].flatMap(report);
};

export const caliphPageLinks = (page: CaliphPage): SceneLink[] => [...(page.ayah ? [ayah(page.ayah.key)] : []), ...report(CALIPH_TEXTS[page.text])];

const UMAR_PAGE_TEXTS: (UmarTextKey | undefined)[] = ['companion' as const, ...LATER.map(({ key }) => (key in UMAR_TEXTS ? key as UmarTextKey : undefined))];
export const umarPageLinks = (page: number): SceneLink[] => {
  const text = UMAR_PAGE_TEXTS[page - (UMAR_PAGES.length - UMAR_PAGE_TEXTS.length)];
  return text ? report(UMAR_TEXTS[text]) : [];
};

export type SceneLinks = { id: string; links: SceneLink[] };

export function sceneLinks(rahmanKeys: string[]): SceneLinks[] {
  const [first, ...rest] = CALIPHS.map(caliph => ({ id: caliph.key as string, links: caliph.pages.flatMap(caliphPageLinks) }));
  return [
    { id: DARK_SEA_KEY, links: DARK_SEA_LINKS },
    ...DRAWN_SCENES.map(scene => ({ id: scene.id, links: scene.pages.flatMap((_, at) => drawnPageLinks(scene, at)) })),
    { id: RAHMAN_KEY, links: rahmanSections(rahmanKeys).flatMap(section => section.blocks.flatMap(rahmanBlockLinks)) },
    first,
    { id: UMAR_KEY, links: UMAR_PAGES.flatMap((_, page) => umarPageLinks(page)) },
    ...rest,
  ];
}

export const linkKey = (link: SceneLink) => ('ayah' in link ? link.ayah : 'person' in link ? `person:${link.person}` : `${link.book}:${link.n}`);
