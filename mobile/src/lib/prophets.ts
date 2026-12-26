import { pageName, PROPHETS, type Prophet } from '@shared/quran/prophets';
import { toldStory, type ToldScene } from '@shared/quran/prophets/told';
import { nameSearch } from '@shared/search/names';
import { ayahMushafWords } from './mushaf';

export const LAST_PROPHET = 'muhammad';
export const HIS_LIFE = 'سيرة رسول الله ﷺ';

export const sceneTitle = ({ ayat: [surah, from], title }: ToldScene) => ayahMushafWords(`${surah}:${from}`).slice(...title).join(' ');

export const isTold = ({ slug }: Prophet) => !!toldStory(slug);
export const shownProphets = PROPHETS.filter(prophet => prophet.slug === LAST_PROPHET || isTold(prophet));
export const prophetLabel = (prophet: Prophet) => (prophet.slug === LAST_PROPHET ? HIS_LIFE : pageName(prophet));
export const storyName = (prophet: Prophet) => `قصة ${pageName({ ...prophet, name: prophet.of ?? prophet.name }).replace(' السلام', '\u00a0السلام')}`;
export const storyLabel = (prophet: Prophet) => (prophet.slug === LAST_PROPHET ? HIS_LIFE : storyName(prophet));
const named = nameSearch<Prophet>(prophet => [prophetLabel(prophet), storyLabel(prophet), toldStory(prophet.slug)?.scenes.map(sceneTitle)]);
export const prophetsNamed = (typed: string) => named(shownProphets, typed);
