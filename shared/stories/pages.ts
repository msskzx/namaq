import { counted, num } from '../quran/arabicNumber';
import type { AppCite } from '../battles/battle';
import { PROPHET_AGENT } from '../hadith';
import { whenName, type AppStory, type StoryPage } from './story';

export type PageKey = 'all' | StoryPage | 'none';

export type StoryChapter = { name: string; stories: AppStory[] };

export type StoriesPage = {
  key: PageKey;
  label: string;
  title: string;
  chapters: StoryChapter[];
  refs: AppCite[];
};

const chaptersOf = (stories: AppStory[]): StoryChapter[] => {
  const chapters = new Map<string, AppStory[]>();
  for (const story of stories) chapters.set(story.chapter, [...(chapters.get(story.chapter) ?? []), story]);
  return [...chapters].map(([name, list]) => ({ name, stories: list }));
};

export const storyChapters = (stories: AppStory[]) => chaptersOf(stories);

export const allPage = (stories: AppStory[]): StoriesPage => ({ key: 'all', label: 'الكل', title: 'كل الأبواب', chapters: chaptersOf(stories), refs: [] });

const storiesCount = (count: number) => (count === 1 ? 'قصة واحدة' : counted(count, ['قصة', 'قصتان', 'قصص']));

const sharedYear = (stories: AppStory[]) => {
  const years = new Set(stories.map(whenName));
  return years.size === 1 ? [...years][0] : undefined;
};

export const chapterLine = ({ stories }: StoryChapter) => [sharedYear(stories), storiesCount(stories.length)].filter(Boolean).join(' · ');

const PEOPLE_SHOWN = 2;

export function storyLine(story: AppStory, chapter: StoryChapter): string {
  const others = story.people.filter(person => person.slug !== PROPHET_AGENT && !story.name.includes(person.name)).slice(0, PEOPLE_SHOWN).map(person => person.name);
  return [sharedYear(chapter.stories) ? undefined : whenName(story), others.join('، ')].filter(Boolean).join(' · ');
}

export function storyPages(stories: AppStory[]): StoriesPage[] {
  const years = [...new Set(stories.flatMap(story => story.when?.pages ?? []).filter((page): page is number => page !== 'before'))].sort((a, b) => a - b);
  const keys: Exclude<PageKey, 'all'>[] = [...(stories.some(story => story.when?.pages.includes('before')) ? ['before' as const] : []), ...years,
    ...(stories.some(story => !story.when) ? ['none' as const] : [])];
  return keys.map(key => {
    const on = stories.filter(story => (key === 'none' ? !story.when : story.when?.pages.includes(key)));
    const refs = new Map<string, AppCite>();
    for (const ref of on.flatMap(story => story.when?.refs ?? [])) refs.set(`${ref.cite}|${ref.text}`, ref);
    return {
      key,
      label: key === 'before' ? 'قبل الهجرة' : key === 'none' ? 'بلا سنة' : num(key),
      title: key === 'before' ? 'بمكة قبل الهجرة' : key === 'none' ? 'بلا سنة' : `السنة ${num(key)}`,
      chapters: chaptersOf(on),
      refs: [...refs.values()],
    };
  });
}

export const storyOrder = (pages: StoriesPage[]): AppStory[] => [...new Set(pages.flatMap(page => page.chapters.flatMap(chapter => chapter.stories)))];
