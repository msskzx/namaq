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

  it('leaves out a story with its chapter\'s name only when the chapter\'s picture opens that story', () => {
    const same = storyChapterList().flatMap(chapter => chapter.stories.filter(story => story.name === chapter.name).map(story => ({ story, alone: chapter.stories.length === 1 })));
    expect(new Set(same.map(({ alone }) => alone)).size).toBe(2);
    for (const { story, alone } of same) expect(chaptersFound([{ slug: story.slug }])[0].stories).toEqual(alone ? [] : [story]);
  });

  it('keeps the order the search found them in', () => {
    const [first, second] = chapters;
    const hits = [second, first].map(({ stories }) => ({ slug: stories[0].slug }));
    expect(chaptersFound(hits).map(found => found.chapter.name)).toEqual([second.name, first.name]);
  });
});
