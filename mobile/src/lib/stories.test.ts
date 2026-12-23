import { describe, expect, it } from 'vitest';
import { chaptersFound, storyChapterList } from './stories';

describe('the chapters of the stories a search finds', () => {
  const chapters = storyChapterList().filter(({ name, stories }) => stories.length > 1 && stories.every(story => story.name !== name));

  it('puts the stories of a chapter under one chapter, however they were found', () => {
    expect(chapters.length).toBeGreaterThan(0);
    for (const chapter of chapters) {
      const hits = chapter.stories.map(({ slug }) => ({ slug }));
      expect(chaptersFound(hits)).toEqual([{ chapter, stories: chapter.stories }]);
      expect(chaptersFound([{ chapter: chapter.name }, ...hits])).toEqual([{ chapter, stories: chapter.stories }]);
    }
  });

  it('does not repeat under a chapter a story that has its name', () => {
    const same = storyChapterList().flatMap(chapter => chapter.stories.filter(story => story.name === chapter.name));
    for (const story of same) expect(chaptersFound([{ slug: story.slug }])[0].stories).toEqual([]);
  });

  it('keeps the order the search found them in', () => {
    const [first, second] = chapters;
    const hits = [second, first].map(({ stories }) => ({ slug: stories[0].slug }));
    expect(chaptersFound(hits).map(found => found.chapter.name)).toEqual([second.name, first.name]);
  });
});
