import { findProphet, pageName, PROPHETS, storyTitle, type Prophet } from '@shared/quran/prophets';
import { STORIES } from '@shared/quran/prophets/stories';
import { buildStory, type EventView, type Story } from '@shared/quran/prophets/story';
import { quranStoryText } from '@shared/quran/prophets/storyText';
import { toldStory, type ToldScene } from '@shared/quran/prophets/told';
import { nameSearch } from '@shared/search/names';
import { ayahMushafWords } from './mushaf';

export const LAST_PROPHET = 'muhammad';
export const HIS_LIFE = 'سيرة رسول الله ﷺ';

export const sceneTitle = ({ ayat: [surah, from], title }: ToldScene) => ayahMushafWords(`${surah}:${from}`).slice(...title).join(' ');

export const shownProphets = PROPHETS.filter(({ slug }) => slug === LAST_PROPHET || toldStory(slug));
export const prophetLabel = (prophet: Prophet) => (prophet.slug === LAST_PROPHET ? HIS_LIFE : pageName(prophet));
const named = nameSearch<Prophet>(prophet => [prophetLabel(prophet), toldStory(prophet.slug)?.scenes.map(sceneTitle)]);
export const prophetsNamed = (typed: string) => named(shownProphets, typed);

export type ProphetStory = { slug: string; name: string; title: string; story: Story; events: EventView[] };
const built = new Map<string, ProphetStory>();

export function prophetStory(slug: string): ProphetStory | undefined {
  const prophet = findProphet(slug);
  if (!prophet || !STORIES[slug]) return undefined;
  let found = built.get(slug);
  if (!found) {
    const story = STORIES[slug];
    found = { slug, name: prophet.name, title: storyTitle(prophet), story, events: buildStory(story.events, quranStoryText) };
    built.set(slug, found);
  }
  return found;
}
