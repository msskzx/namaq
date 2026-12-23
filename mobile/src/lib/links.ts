import { ayatOf, drawnRoute, reportHadith, type AppReport, type AppStory, type AppStoryAyat } from '@shared/stories/story';
import { allStories } from '@shared/history';
import { once } from '@shared/once';

export { ayatOf };

export function storiesOfPerson(slug: string): AppStory[] {
  return [...references().people.get(slug) ?? []];
}

const references = once(() => {
  const people = new Map<string, Set<AppStory>>();
  const reports = new Map<string, Set<AppStory>>();
  const verses = new Map<string, Set<AppStory>>();
  const add = (index: Map<string, Set<AppStory>>, key: string, story: AppStory) => {
    if (!index.has(key)) index.set(key, new Set());
    index.get(key)!.add(story);
  };
  for (const story of allStories()) {
    for (const person of story.people) add(people, person.slug, story);
    for (const report of story.reports) {
      const source = reportHadith(report);
      if (source) add(reports, source.book + ':' + source.n, story);
    }
    for (const range of story.ayat) {
      for (const key of ayatOf(range.from, range.to)) add(verses, key, story);
    }
  }
  return { people, reports, verses };
});

export const storiesOfHadith = (book: string, n: number): AppStory[] =>
  [...references().reports.get(book + ':' + n) ?? []];

export const storiesOfAyah = (key: string): AppStory[] => [...references().verses.get(key) ?? []];

export function drawnTelling(book: string, hadith: { n: number; routes: readonly { text: string }[] }): { route: number; report: AppReport; story: AppStory } | undefined {
  for (const story of storiesOfHadith(book, hadith.n)) {
    for (const report of story.reports) {
      const cited = reportHadith(report);
      const route = cited?.book === book && cited.n === hadith.n ? drawnRoute(report, hadith.routes) : -1;
      if (route >= 0) return { route, report, story };
    }
  }
  return undefined;
}

export function storyAyatOf(slug: string, given: readonly string[] = []): { story: AppStory; ayat: AppStoryAyat; keys: string[] }[] {
  const sets = new Map<string, { story: AppStory; ayat: AppStoryAyat; keys: string[] }>();
  for (const story of allStories()) {
    for (const ayat of story.ayat) {
      if (ayat.about?.slug !== slug) continue;
      const keys = ayatOf(ayat.from, ayat.to).filter(each => !given.includes(each));
      if (keys.length) sets.set(JSON.stringify([story.slug, ayat.from, ayat.to, ayat.label]), { story, ayat, keys });
    }
  }
  return [...sets.values()].sort((a, b) => ayahOrder(a.keys[0]) - ayahOrder(b.keys[0]));
}

const ayahOrder = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return surah * 1000 + ayah; };

export const inAyat = (key: string, from: string, to: string) => ayahOrder(key) >= ayahOrder(from) && ayahOrder(key) <= ayahOrder(to);
