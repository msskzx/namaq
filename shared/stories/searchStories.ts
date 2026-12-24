import { nameSearch } from '../search/names';
import type { AppStory } from './story';
import { placeQuery } from './storyMatch';

const momentsOf = (story: AppStory) => story.reports[0]?.moments ?? [];

export const searchStories = nameSearch<AppStory>(story => [
  story.name, story.chapter, [story.place?.value ?? '', placeQuery(JSON.stringify(['EVENT', story.slug])) ?? ''],
  momentsOf(story).map(({ title }) => title), momentsOf(story).map(({ text }) => text),
]);
