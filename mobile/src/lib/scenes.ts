import { once } from '@shared/once';
import { num } from '@shared/quran/arabicNumber';
import { DARK_SEA_KEY, darkSeaTitle } from '@shared/quran/scenes/darkSea';
import { RAHMAN_KEY, RAHMAN_NAME } from '@shared/quran/scenes/rahman';
import { plainSpelling } from '@shared/quran/searchText';
import { CALIPHS, caliphOf } from '@shared/scenes/caliphs';
import { DRAWN_SCENES, drawnName, ofBook, ofSurah, sceneKeys } from '@shared/scenes/drawn';
import { shownText } from '@shared/scenes/drawn/words';
import { SCENES_NEWEST_FIRST } from '@shared/scenes/added';
import { PICKED_SCENES } from '@shared/scenes/picked';
import { UMAR_KEY, UMAR_NAME } from '@shared/scenes/umar';
import { type Game, type GameId } from '@shared/play/games';
import { nameSearch } from '@shared/search/names';
import { ayahOf, surahNames } from './branches';
import { heroWords } from './coverWords';
import { drawnText } from './drawnText';
import { shownGames } from './games';
import { allScenes } from './links';
import { prophetsNamed, shownProphets, isTold } from './prophets';
import { openedScenes } from './settings';

type NamedScene = { id: string; name: string; text: string; ofSurah?: true };

const wordsOf = (keys: string[]) => keys.flatMap(key => ayahOf(key)?.words ?? []).map(plainSpelling).join(' ');

const ayatShown = (scene: string) => [...new Set(allScenes().find(({ id }) => id === scene)!.links.flatMap(link => ('ayah' in link ? [link.ayah] : [])))];

const namedScenes = once((): NamedScene[] => [
  { id: DARK_SEA_KEY, name: darkSeaTitle(surahNames[Number(DARK_SEA_KEY.split(':')[0])]), text: wordsOf([DARK_SEA_KEY]), ofSurah: true },
  { id: RAHMAN_KEY, name: RAHMAN_NAME, text: wordsOf(ayatShown(RAHMAN_KEY)), ofSurah: true },
  { id: UMAR_KEY, name: UMAR_NAME, text: UMAR_NAME },
  ...CALIPHS.map(({ key, name, about }) => ({ id: key, name, text: `${name} ${about}` })),
  ...DRAWN_SCENES.map(scene => (ofBook(scene)
    ? { id: scene.id, name: scene.title, text: plainSpelling(`${heroWords(scene.id)} ${shownText(scene, drawnText)}`) }
    : { id: scene.id, name: drawnName(scene), text: wordsOf(sceneKeys(scene)), ...(ofSurah(scene) ? {} : { ofSurah: true as const }) })),
]);

const scenesNamed = nameSearch<NamedScene>(({ name, text, ofSurah }) => [`مشهد ${ofSurah ? 'سورة ' : ''}${name}`, 'مشاهد', text]);

export const scenesFound = (typed: string) => scenesNamed(namedScenes(), plainSpelling(typed).replace(/\d+/g, digits => num(Number(digits))));

const SECTIONS = [{ id: 'quran', name: 'القرآن' }, { id: 'hadith', name: 'الحديث والسير' }, { id: 'prophets', name: 'الأنبياء' }, { id: 'kids', name: 'للأطفال' }] as const;
export type SceneSection = (typeof SECTIONS)[number]['id'];

const sections = once(() => new Map(allScenes().map(({ id, links }): [string, SceneSection] =>
  [id, id !== UMAR_KEY && !caliphOf(id) && links[0] && 'ayah' in links[0] ? 'quran' : 'hadith'])));

export const heldSections = () => SECTIONS.filter(({ id }) => id === 'prophets' || (id === 'kids' && shownGames().length > 0) || [...sections().values()].includes(id));

export function noteSceneOpened(id: string) {
  const opened = openedScenes.get();
  if (SCENES_NEWEST_FIRST.includes(id) && !opened.includes(id)) openedScenes.set([...opened, id]);
}

export const unopenedFirst = (opened: readonly string[]) =>
  [...SCENES_NEWEST_FIRST.filter(id => !opened.includes(id)), ...SCENES_NEWEST_FIRST.filter(id => opened.includes(id))];

const listed = once(() => unopenedFirst(openedScenes.get()));

export const shownScenes = (query: string, section?: SceneSection): string[] =>
  (query.trim() ? scenesFound(query).map(({ id }) => id) : listed()).filter(id => !section || sections().get(id) === section);

export type SceneItem = { scene: string } | { prophet: string } | { game: GameId };

export const itemKey = (item: SceneItem) => ('scene' in item ? item.scene : 'game' in item ? `game-${item.game}` : `prophet-${item.prophet}`);

const SCENES_BETWEEN = 2;

const storiesShown = (query: string) => (query.trim() ? prophetsNamed(query) : shownProphets).filter(isTold).map(({ slug }): SceneItem => ({ prophet: slug }));

const gamesNamed = nameSearch<Game>(({ name, about }) => [name, about]);
const gamesShown = (query: string) => (query.trim() ? gamesNamed(shownGames(), plainSpelling(query)) : shownGames()).map(({ id }): SceneItem => ({ game: id }));

export const pickedItems = (): SceneItem[] => PICKED_SCENES.map(scene => ({ scene }));

export function shownItems(query: string, section?: SceneSection): SceneItem[] {
  if (section === 'kids') return gamesShown(query);
  const scenes = shownScenes(query, section).map((scene): SceneItem => ({ scene }));
  if (section && section !== 'prophets') return scenes;
  const stories = storiesShown(query);
  const placed = Math.ceil(scenes.length / SCENES_BETWEEN);
  return [
    ...Array.from({ length: placed }, (_, at) => [...scenes.slice(at * SCENES_BETWEEN, (at + 1) * SCENES_BETWEEN), ...stories.slice(at, at + 1)]).flat(),
    ...stories.slice(placed),
    ...(section ? [] : gamesShown(query)),
  ];
}
