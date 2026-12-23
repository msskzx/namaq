import { allStories } from '@shared/history';
import type { AppStory } from '@shared/stories/story';
import { allPage, storyOrder, storyPages, storyChapters } from '@shared/stories/pages';
import { once } from '@shared/once';

export const storyOf = (slug: string): AppStory | undefined => allStories().find(story => story.slug === slug);

export const storyPageList = once(() => storyPages(allStories()));
export const storyTabList = once(() => [allPage(allStories()), ...storyPageList()]);
export const storyChapterList = once(() => storyChapters(allStories()));
export const storyChapterOf = (name: string) => storyChapterList().find(chapter => chapter.name === name);
export const storyOrderList = once(() => storyOrder(storyPageList()));
