import { allStories } from '@shared/history';
import type { AppStory } from '@shared/stories/story';
import { storyOrder, storyPages, storyChapters } from '@shared/stories/pages';
import { once } from '@shared/once';

export { allStories };

export const storyOf = (slug: string): AppStory | undefined => allStories().find(story => story.slug === slug);

export const storyPageList = once(() => storyPages(allStories()));
export const storyChapterList = once(() => storyChapters(allStories()));
export const storyOrderList = once(() => storyOrder(storyPageList()));
