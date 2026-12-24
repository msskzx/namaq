import { once } from '@shared/once';
import { num } from '@shared/quran/arabicNumber';
import { DARK_SEA_KEY, darkSeaTitle } from '@shared/quran/scenes/darkSea';
import { RAHMAN_KEY, RAHMAN_NAME } from '@shared/quran/scenes/rahman';
import { plainSpelling } from '@shared/quran/searchText';
import { CALIPHS, caliphOf } from '@shared/scenes/caliphs';
import { DRAWN_SCENES, drawnName, drawnScene, ofBook, pageKeys } from '@shared/scenes/drawn';
import { shownText } from '@shared/scenes/drawn/words';
import { UMAR_KEY, UMAR_NAME } from '@shared/scenes/umar';
import { nameSearch } from '@shared/search/names';
import { ayahOf, surahNames } from './branches';
import { drawnText } from './drawnText';
import { allScenes } from './links';

type NamedScene = { id: string; name: string; text: string; ofSurah?: true };

const wordsOf = (keys: string[]) => keys.flatMap(key => ayahOf(key)?.words ?? []).map(plainSpelling).join(' ');

const ayatShown = (scene: string) => [...new Set(allScenes().find(({ id }) => id === scene)!.links.flatMap(link => ('ayah' in link ? [link.ayah] : [])))];

const namedScenes = once((): NamedScene[] => [
  { id: DARK_SEA_KEY, name: darkSeaTitle(surahNames[Number(DARK_SEA_KEY.split(':')[0])]), text: wordsOf([DARK_SEA_KEY]), ofSurah: true },
  { id: RAHMAN_KEY, name: RAHMAN_NAME, text: wordsOf(ayatShown(RAHMAN_KEY)), ofSurah: true },
  { id: UMAR_KEY, name: UMAR_NAME, text: UMAR_NAME },
  ...CALIPHS.map(({ key, name, about }) => ({ id: key, name, text: `${name} ${about}` })),
  ...DRAWN_SCENES.map(scene => (ofBook(scene)
    ? { id: scene.id, name: scene.title, text: plainSpelling(shownText(scene, drawnText)) }
    : { id: scene.id, name: drawnName(scene), text: wordsOf([...new Set(scene.pages.flatMap(page => pageKeys(scene, page)))]), ofSurah: true as const })),
]);

const scenesNamed = nameSearch<NamedScene>(({ name, text, ofSurah }) => [`مشهد ${ofSurah ? 'سورة ' : ''}${name}`, 'مشاهد', text]);

export const scenesFound = (typed: string) => scenesNamed(namedScenes(), plainSpelling(typed).replace(/\d+/g, digits => num(Number(digits))));

const SECTIONS = [{ id: 'quran', name: 'القرآن' }, { id: 'hadith', name: 'الحديث والسيرة' }, { id: 'people', name: 'الأعلام' }] as const;
export type SceneSection = (typeof SECTIONS)[number]['id'];

const ofPerson = (id: string) => {
  const scene = drawnScene(id);
  return id === UMAR_KEY || !!caliphOf(id) || (!!scene && 'person' in scene);
};

const sections = once(() => new Map(allScenes().map(({ id, links }): [string, SceneSection] =>
  [id, ofPerson(id) ? 'people' : links[0] && !('ayah' in links[0]) ? 'hadith' : 'quran'])));

export const heldSections = once(() => SECTIONS.filter(({ id }) => [...sections().values()].includes(id)));

export const shownScenes = (query: string, section?: SceneSection): string[] =>
  (query.trim() ? scenesFound(query) : allScenes()).map(({ id }) => id).filter(id => !section || sections().get(id) === section);
