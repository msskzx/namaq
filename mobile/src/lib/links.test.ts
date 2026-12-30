import { describe, expect, it, vi } from 'vitest';
import { linkKey } from '@shared/scenes/links';
import { allStories } from '@shared/history';
import { CHAPTER_BATTLE } from '@shared/stories/chapterBattles';
import { reportHadith } from '@shared/stories/story';
import { bookPagesOf, spotOnPage, pageOfPrinted } from '@shared/bookReader';
import { headedEntries, type SiyarBookData } from '@shared/readerBooks';
import siyar from '../../../data/books/siyar.json';
import { hasTarjama } from '@shared/tarjamaText';
import { ayahSections } from './ayahPage';
import { battleOf } from './battles';
import { allScenes, ayatOf, personOfEntry, scenesOf, scenesOfBattle, scenesOfStory, storiesOfAyah, storiesOfHadith, storiesOfPerson, storyAyatOf, storyDrawn, storyPassage } from './links';
import { allPeople, findPerson } from './tarajim';

vi.mock('./books', () => ({ bookState: () => 'on' }));

describe('pages that open each other', () => {
  it('keeps verses from other reports off the feed and shows their reports on the ayah page', () => {
    const stories = allStories().filter(story => story.ayat.length);
    const ranges = stories.flatMap(story => story.ayat);
    const shown = stories.flatMap(story => storyPassage(story).ranges);
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.length).toBeLessThan(ranges.length);
    for (const story of stories) {
      const feed = storyPassage(story);
      expect(feed.reports).toEqual([story.reports[0]]);
      for (const range of story.ayat) {
        expect(feed.ranges.includes(range)).toBe(range.reports.includes(story.reports[0]));
        expect(storyPassage(story, range)).toEqual({ reports: range.reports, ranges: [range] });
      }
    }
  });


  it('every scene shows on the page of each ayah and hadith it draws', () => {
    for (const { id, links } of allScenes()) {
      expect(links.length, id).toBeGreaterThan(0);
      for (const link of links) {
        expect(scenesOf(link), `${id} ${linkKey(link)}`).toContain(id);
        if ('ayah' in link) expect(ayahSections(link.ayah).some(section => section.id === 'scene' && section.scene === id), `${id} ${link.ayah}`).toBe(true);
      }
    }
  });
  it('a story and the scene that draws it open each other, and every person and battle a scene names has a page that shows it', () => {
    let drawn = 0;
    for (const { id, links } of allScenes()) {
      for (const link of links) {
        if ('person' in link) expect(findPerson(link.person), `${id} ${link.person}`).toBeDefined();
        if ('battle' in link) expect(scenesOfBattle(battleOf(link.battle)!), id).toContain(id);
        const told = 'story' in link ? allStories().filter(story => story.slug === link.story)
          : 'book' in link && link.book !== 'tirmidhi' && !link.quoted ? storiesOfHadith(link.book, link.n) : [];
        if ('story' in link) expect(told, `${id} ${link.story}`).toHaveLength(1);
        for (const story of told) {
          drawn++;
          expect(scenesOfStory(story), `${story.slug} ${id}`).toContain(id);
          expect(storyDrawn([link]), id).toBeDefined();
          const fought = battleOf(CHAPTER_BATTLE[story.chapter] ?? '');
          if (fought) expect(scenesOfBattle(fought), `${fought.slug} ${id}`).toContain(id);
        }
      }
    }
    expect(drawn).toBeGreaterThan(0);
  });
  it("the entry a person's page opens in al-Siyar opens that person", () => {
    const book = siyar as unknown as SiyarBookData;
    const entries = headedEntries(book);
    const pages = bookPagesOf(entries, book.breaks);
    for (const person of allPeople().filter(each => hasTarjama(each.entry))) {
      const { number, volume, from } = person.entry;
      const page = pageOfPrinted(pages, volume, Number(from));
      const spot = page === null ? null : spotOnPage(entries, pages, page, number ? { head: `${number} - ` } : {});
      const entry = spot?.entry ?? pages[page!].slices.find(slice => slice.from === 0)?.entry;
      expect(entry === undefined ? undefined : personOfEntry(volume, Number(from), entries[entry].head)?.slug, person.slug).toBe(person.slug);
    }
  });
});

describe('story navigation', () => {
  it("lists a story on the page of every person in it who has a page", () => {
    const named = allStories().flatMap(story => story.people.filter(person => findPerson(person.slug)).map(person => ({ story: story.slug, person: person.slug })));
    expect(named.length).toBeGreaterThan(0);
    for (const { story, person } of named) expect(storiesOfPerson(person).map(each => each.slug), `${person} ${story}`).toContain(story);
  });

  it('links each verse back to the story including the last verse of every range', () => {
    for (const story of allStories()) {
      for (const range of story.ayat) {
        for (const key of ayatOf(range.from, range.to)) expect(storiesOfAyah(key)).toContain(story);
      }
    }
  });

  it('lists a story under every hadith of the Sahihayn that tells it', () => {
    const told = allStories().flatMap(story => story.reports.flatMap(report => {
      const hadith = reportHadith(report);
      return hadith ? [{ story: story.slug, ...hadith }] : [];
    }));
    expect(told.length).toBeGreaterThan(0);
    for (const { story, book, n } of told) expect(storiesOfHadith(book, n).map(each => each.slug), `${book}:${n} ${story}`).toContain(story);
  });

  it('gives a person every ayah a story says was revealed about him, and none his entry already gives', () => {
    const about = allStories().flatMap(story => story.ayat.flatMap(ayat => (ayat.about && findPerson(ayat.about.slug) ? [{ story, slug: ayat.about.slug, ayat }] : [])));
    expect(about.length).toBeGreaterThan(0);
    for (const { story, slug, ayat } of about) {
      const own = findPerson(slug)!.ayat.map(fact => fact.value as string);
      const shown = storyAyatOf(slug, own);
      const drawn = shown.filter(each => each.story === story && each.ayat === ayat).flatMap(each => each.keys);
      expect([...own, ...drawn].filter(key => ayatOf(ayat.from, ayat.to).includes(key)).sort(), `${slug} ${story.slug}`)
        .toEqual(expect.arrayContaining(ayatOf(ayat.from, ayat.to)));
      for (const key of shown.flatMap(each => each.keys)) expect(own, `${slug} ${key} twice`).not.toContain(key);
      expect(new Set(drawn).size, `${slug} ${story.slug} repeats`).toBe(drawn.length);
    }
  });
});
