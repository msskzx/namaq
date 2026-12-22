import dataFile from '@shared/data/events/stories.json';
import type { AppStory } from '@shared/stories/story';
import { storyOrder, storyPages, storyChapters } from '@shared/stories/pages';
import { dataOf } from '@shared/appData';
import { once } from '@shared/once';

export const allStories = once(() => dataOf(dataFile) as AppStory[]);

export const storyOf = (slug: string): AppStory | undefined => allStories().find(story => story.slug === slug);

export const storyPageList = once(() => storyPages(allStories()));
export const storyChapterList = once(() => storyChapters(allStories()));
export const storyOrderList = once(() => storyOrder(storyPageList()));
