import { allStories } from '@shared/history';
import type { AppStory } from '@shared/stories/story';
import { allPage, storyOrder, storyPages, storyChapters, type StoryChapter } from '@shared/stories/pages';
import { once } from '@shared/once';

export const storyOf = (slug: string): AppStory | undefined => allStories().find(story => story.slug === slug);

export const storyPageList = once(() => storyPages(allStories()));
export const storyTabList = once(() => [allPage(allStories()), ...storyPageList()]);
export const storyChapterList = once(() => storyChapters(allStories()));
export const storyChapterOf = (name: string) => storyChapterList().find(chapter => chapter.name === name);
export const storyOrderList = once(() => storyOrder(storyPageList()));

export function chaptersFound(hits: readonly { slug?: string; chapter?: string }[]): { chapter: StoryChapter; stories: AppStory[] }[] {
  const found = new Map<string, AppStory[]>();
  for (const hit of hits) {
    const story = hit.slug ? storyOf(hit.slug) : undefined;
    const name = story?.chapter ?? hit.chapter;
    if (!name) continue;
    const opensIt = story?.name === name && storyChapterOf(name)!.stories.length === 1;
    found.set(name, [...(found.get(name) ?? []), ...(story && !opensIt ? [story] : [])]);
  }
  return [...found].map(([name, stories]) => ({ chapter: storyChapterOf(name)!, stories }));
}
