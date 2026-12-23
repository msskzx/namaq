import { describe, expect, it } from 'vitest';
import { allLife, allStories } from '@shared/history';

describe("a person's «حياته»", () => {
  const life = allLife();

  it('holds only what places the person with its quotes, dated ones by year and undated stories last', () => {
    for (const entries of Object.values(life)) {
      for (const entry of entries) expect(entry.refs.length).toBeGreaterThan(0);
      const years = entries.flatMap(entry => (entry.year ? [entry.year.value] : []));
      expect(years).toEqual([...years].sort((a, b) => a - b));
      const firstUndated = entries.findIndex(entry => !entry.year && !entry.before);
      if (firstUndated >= 0) expect(entries.slice(firstUndated).every(entry => entry.kind === 'story' && !entry.year && !entry.before)).toBe(true);
    }
  });

  it('dates a story by the year its «قصص السيرة» page gives it', () => {
    const stories = new Map(allStories().map(story => [story.slug, story]));
    for (const entry of Object.values(life).flat().filter(entry => entry.kind === 'story')) {
      const pages = stories.get(entry.slug)?.when?.pages ?? [];
      if (pages.length !== 1) continue;
      if (pages[0] === 'before') expect(entry.before ?? (entry.year !== undefined && entry.year.value < 1)).toBe(true);
      else expect(entry.year?.value).toBe(pages[0]);
    }
  });

  it('keeps an event with no cited year off the timeline', () => {
    const slugs = Object.values(life).flat().map(entry => entry.slug);
    expect(slugs).not.toContain('hajjat-al-wada');
  });

  it('shows a disputed year with its other reading (the Isra)', () => {
    const isra = life['prophet-muhammad'].find(entry => entry.slug === 'al-isra-wal-miraj');
    expect(isra?.year?.value).toBe(-1);
    expect(isra?.year?.others?.[0].text).toMatch(/ابن سعد/);
  });

  it('says who was martyred in a battle', () => {
    expect(life['hamzah-ibn-abd-al-muttalib'].find(entry => entry.slug === 'uhud')?.role).toBe('استشهد فيها');
  });

  it('counts a man killed at a battle only where the book says he was killed there', () => {
    expect(life['saad-ibn-muadh'].find(entry => entry.slug === 'banu-qurayzah')?.role).toBe('شهدها');
  });

  it('marks an attendance the reports disagree on, and leaves out one whose book says he stayed behind', () => {
    expect(life['jabir-ibn-abdullah'].find(entry => entry.slug === 'badr')?.disputed).toBe(true);
    expect(life['uthman-ibn-affan'].map(entry => entry.slug)).not.toContain('ghazwah-dhi-amar');
  });

  it('puts the people of a sira story in it', () => {
    expect(life['utbah-ibn-rabiah'].map(entry => entry.slug)).toContain('utbah-offers-and-hears-fussilat');
  });
});
