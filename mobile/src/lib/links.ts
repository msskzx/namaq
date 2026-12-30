import { inSpan, type AyatSpan } from '@shared/quran/prophets/told';
import type { AppBattle } from '@shared/battles/battle';
import { battleChapter } from '@shared/stories/chapterBattles';
import { ayatOf, drawnRoute, reportHadith, type AppReport, type AppStory, type AppStoryAyat } from '@shared/stories/story';
import { allStories } from '@shared/history';
import { once } from '@shared/once';
import type { Dhikr } from '@shared/adhkar';
import type { FortyEntry } from '@shared/hadith';
import { mukhtarOfHeading } from '@shared/lexicon/mukhtar';
import { rahmanPlaces } from '@shared/quran/scenes/rahman';
import { linkKey, sceneLinks, type SceneLink } from '@shared/scenes/links';
import type { AppPerson } from '@shared/tarajim';
import { hasTarjama } from '@shared/tarjamaText';
import { traitWords } from '@shared/tarajimTraits';
import { storyChapterOf, storyOf } from './stories';
import { allPeople } from './tarajim';
import { words } from './words';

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

export function storyPassage(story: AppStory, ayat?: AppStoryAyat) {
  if (ayat) return { reports: ayat.reports, ranges: [ayat] };
  const reports = story.reports.slice(0, 1);
  return { reports, ranges: story.ayat.filter(range => reports.some(report => range.reports.includes(report))) };
}

export function drawnTelling(book: string, hadith: { n: number; routes: readonly { text: string }[] }): { route: number; report: AppReport; at: number; story: AppStory } | undefined {
  for (const story of storiesOfHadith(book, hadith.n)) {
    for (const [at, report] of story.reports.entries()) {
      const cited = reportHadith(report);
      const route = cited?.book === book && cited.n === hadith.n ? drawnRoute(report, hadith.routes) : -1;
      if (route >= 0) return { route, report, at, story };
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
      if (keys.length) sets.set(JSON.stringify([story.slug, ayat.from, ayat.to, ayat.kind, ayat.label]), { story, ayat, keys });
    }
  }
  return [...sets.values()].sort((a, b) => ayahOrder(a.keys[0]) - ayahOrder(b.keys[0]));
}

function gather<T>(pairs: Iterable<readonly [string | number, T]>) {
  const index = new Map<string | number, Set<T>>();
  for (const [key, item] of pairs) index.set(key, (index.get(key) ?? new Set<T>()).add(item));
  return (key: string | number): T[] => [...index.get(key) ?? []];
}

export const allScenes = once(() => sceneLinks(rahmanPlaces(words).map(place => place.key)));
const scenesByLink = once(() => gather(allScenes().flatMap(({ id, links }) => links.map(link => [linkKey(link), id] as const))));
export const scenesOf = (...links: SceneLink[]): string[] => [...new Set(links.flatMap(link => scenesByLink()(linkKey(link))))];
const scenesDrawing = once(() => gather(allScenes().flatMap(({ id, links }) => links.filter(link => !('quoted' in link)).map(link => [linkKey(link), id] as const))));
export const scenesOfStory = (story: AppStory): string[] =>
  [...new Set([...story.reports.flatMap(report => reportHadith(report) ?? []), { story: story.slug }].flatMap(link => scenesDrawing()(linkKey(link))))];
export const scenesOfBattle = ({ slug }: AppBattle): string[] =>
  [...new Set([...scenesDrawing()(linkKey({ battle: slug })), ...(storyChapterOf(battleChapter(slug) ?? '')?.stories ?? []).flatMap(scenesOfStory)])];
export const scenesOfDhikr = ({ sahih, narrations = [] }: Dhikr): string[] =>
  scenesOf(...[...(sahih ? [sahih, ...sahih.also] : []), ...narrations].flatMap(cited => ('book' in cited ? [{ book: cited.book, n: cited.n }] : [])));
export const storyDrawn = (links: readonly SceneLink[]): AppStory | undefined => links.flatMap(link =>
  ('story' in link ? storyOf(link.story) ?? [] : 'book' in link && !link.quoted ? storiesOfHadith(link.book, link.n) : []))[0];
export const scenesTelling = (places: AyatSpan[]): string[] => allScenes().filter(({ links }) => links.every(link => {
  if (!('ayah' in link)) return false;
  const [surah, ayah] = link.ayah.split(':').map(Number);
  return places.some(place => inSpan(surah, ayah, place));
})).map(({ id }) => id);
export const scenesOfForty = ({ records }: FortyEntry): string[] =>
  scenesOf(...records.flatMap(({ book, number }) => (book === 'bukhari' || book === 'muslim' || book === 'tirmidhi' ? [{ book, n: number }] : [])));

const praised = once(() => gather<AppPerson>(allPeople().flatMap(person => person.virtues.flatMap(fact => (fact.sahih ?? []).map(quote => [`${quote.book}:${quote.n}`, person] as const)))));
export const peoplePraisedIn = (book: string, numbers: number[]): AppPerson[] => [...new Set(numbers.flatMap(n => praised()(`${book}:${n}`)))];

const entered = once(() => gather<AppPerson>(allPeople().filter(person => hasTarjama(person.entry)).map(person => [`${person.entry.volume}:${Number(person.entry.from)}`, person] as const)));
export const personOfEntry = (volume: number, page: number, head = ''): AppPerson | undefined =>
  entered()(`${volume}:${page}`).find(({ entry }) => (entry.number ? head.startsWith(`${entry.number} - `) : !/^[٠-٩\d]/.test(head)));

const described = once(() => gather<AppPerson>(allPeople().flatMap(person => traitWords(person.appearance).flatMap(({ heading }) => {
  const entry = mukhtarOfHeading(heading);
  return entry ? [[entry.at, person] as const] : [];
}))));
export const peopleDescribedWith = (at: number): AppPerson[] => described()(at);

const ayahOrder = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return surah * 1000 + ayah; };

export const inAyat = (key: string, from: string, to: string) => ayahOrder(key) >= ayahOrder(from) && ayahOrder(key) <= ayahOrder(to);
