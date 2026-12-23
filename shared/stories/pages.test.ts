import { describe, expect, it } from 'vitest';
import { allStories, BATTLES } from '../history';
import { CHAPTER_BATTLE } from './chapterBattles';
import { allPage, chapterLine, storyChapters, storyLine, storyOrder, storyPages } from './pages';

const stories = allStories();
const pages = storyPages(stories);

describe('the year pages of the sira stories', () => {
  it('runs from before the hijra through the years to the undated, with no empty page', () => {
    expect(pages[0].key).toBe('before');
    expect(pages.at(-1)!.key).toBe('none');
    const years = pages.slice(1, -1).map(page => page.key as number);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(pages.filter(page => !page.chapters.length)).toEqual([]);
  });

  it('holds every story on each of its years, or on «بلا سنة»', () => {
    for (const story of stories) {
      const on = pages.filter(page => page.chapters.some(chapter => chapter.stories.includes(story))).map(page => page.key);
      expect(on).toEqual(story.when?.pages ?? ['none']);
    }
  });

  it('gives every year page the quotes for its year, and the page before the hijra none', () => {
    expect(pages.filter(page => typeof page.key === 'number' && !page.refs.length).map(page => page.key)).toEqual([]);
    expect(pages[0].refs).toEqual([]);
  });

  it('lists every chapter once in «الفهرس», with all its stories', () => {
    const chapters = storyChapters(stories);
    expect(chapters.map(chapter => chapter.name)).toEqual([...new Set(stories.map(story => story.chapter))]);
    expect(chapters.flatMap(chapter => chapter.stories)).toHaveLength(stories.length);
  });

  it('opens on «الكل», every chapter in the order of «الفهرس» (owner, 2026-12-23)', () => {
    expect(allPage(stories).chapters).toEqual(storyChapters(stories));
  });

  it('gives a chapter a year only when all its stories are in it, and else says the year on the story', () => {
    const chapter = (name: string) => storyChapters(stories).find(each => each.name === name)!;
    expect(chapterLine(chapter('غزوة حنين'))).toBe('السنة ٨ · ٨ قصص');
    expect(chapterLine(chapter('انشقاق القمر'))).toBe('قبل الهجرة · قصة واحدة');
    const badr = chapter('غزوة بدر');
    expect(chapterLine(badr)).not.toContain('السنة');
    const line = (dated: boolean) => storyLine(badr.stories.find(story => Boolean(story.when) === dated)!, badr);
    expect(line(true)).toMatch(/^السنة ٢ · /);
    expect(line(false)).not.toContain('السنة');
  });

  it('links every chapter named after a battle to that battle', () => {
    const plain = (name: string) => name.replace(/^(غزوة|سرية|معركة)\s+/, '');
    for (const { name } of storyChapters(stories)) {
      const battle = BATTLES.find(each => plain(each.name) === plain(name));
      if (battle) expect(CHAPTER_BATTLE[name], name).toBe(battle.slug);
    }
  });

  it('swipes through every story exactly once (owner, 2026-12-04)', () => {
    const order = storyOrder(pages);
    expect([...order].sort((a, b) => a.slug.localeCompare(b.slug))).toEqual([...stories].sort((a, b) => a.slug.localeCompare(b.slug)));
  });
});
