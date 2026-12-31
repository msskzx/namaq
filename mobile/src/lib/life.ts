import { allLife } from '@shared/history';
import type { AppLifeEntry } from '@shared/events/life';
import { personLifeItems, type LifeItem, type SharedItem } from '@shared/events/lifeTimeline';
import type { AppPerson } from '@shared/tarajim';
import { battleOf } from './battles';
import { battleChapter } from '@shared/stories/chapterBattles';
import type { AppStory } from '@shared/stories/story';
import { once } from '@shared/once';
import { storiesOfPerson } from './links';
import { storyOf, storyOrderList } from './stories';

export const lifeOf = (slug: string): AppLifeEntry[] => allLife()[slug] ?? [];

export const personLife = (person: AppPerson): LifeItem[] => personLifeItems(person, lifeOf(person.slug), battleOf);

export function personLifeAndStories(person: AppPerson): { items: LifeItem[]; undated: AppStory[] } {
  const stories = storiesOfPerson(person.slug);
  const bySlug = new Set(stories.map(story => story.slug));
  const items = personLife(person).filter(item => item.open?.to !== 'story' || item.before || item.year !== undefined || !bySlug.has(item.open.slug));
  const drawn = new Set(items.map(item => item.open?.slug));
  const rest = stories.filter(story => !drawn.has(story.slug));
  const placed = (story: AppStory) => story.when?.pages.length === 1 ? story.when.pages[0] : undefined;
  const dated = rest.flatMap((story): LifeItem[] => {
    const page = placed(story);
    if (page === undefined) return [];
    return [{
      key: `story:${story.slug}`, kind: 'story', name: story.name, open: { to: 'story', slug: story.slug },
      ...(page === 'before' ? { before: true } : { year: page }), yearRefs: story.when!.refs, others: [], refs: [],
    }];
  });
  return { items: [...items, ...dated], undated: rest.filter(story => placed(story) === undefined) };
}

export function wholeLife(person: AppPerson): LifeItem[] {
  const { items, undated } = personLifeAndStories(person);
  return [...items, ...undated.map((story): LifeItem => ({
    key: `story:${story.slug}`, kind: 'story', name: story.name, open: { to: 'story', slug: story.slug }, yearRefs: [], others: [], refs: [],
  }))];
}

export function lifePartner(slug: string): string | undefined {
  const mine = new Set(lifeOf(slug).map(entry => entry.slug));
  const shared = Object.entries(allLife()).filter(([other]) => other !== slug)
    .map(([other, entries]) => ({ other, count: new Set(entries.filter(entry => mine.has(entry.slug)).map(entry => entry.slug)).size }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count || a.other.localeCompare(b.other));
  return shared[0]?.other;
}

export const itemChapter = ({ open }: LifeItem) => open && (open.to === 'battle' ? battleChapter(open.slug) : storyOf(open.slug)?.chapter);

const siraRanks = once(() => {
  const ranks = new Map<string, number>();
  storyOrderList().forEach((story, at) => {
    ranks.set(story.slug, at);
    if (!ranks.has(story.chapter)) ranks.set(story.chapter, at);
  });
  return ranks;
});

const siraRank = ({ open }: LifeItem) => open && (siraRanks().get(open.slug) ?? siraRanks().get(battleChapter(open.slug) ?? ''));

export function inSiraOrder<T>(items: readonly T[], itemOf: (each: T) => LifeItem): T[] {
  const ranked = items.map(each => ({ each, item: itemOf(each), rank: siraRank(itemOf(each)) }));
  const rankOf = ({ item, rank }: (typeof ranked)[number]) => rank ?? (item.kind === 'own' ? Infinity : Math.min(...ranked.flatMap(other =>
    other.rank !== undefined && item.year !== undefined && other.item.year !== undefined && other.item.year >= item.year ? [other.rank - 0.5] : [])));
  const ranks = new Map(ranked.map(one => [one.each, rankOf(one)]));
  return [...items].sort((a, b) => (ranks.get(a)! === ranks.get(b)! ? 0 : ranks.get(a)! - ranks.get(b)!));
}

export function byChapter(shared: readonly SharedItem[]): { chapter?: string; items: SharedItem[] }[] {
  const groups = new Map<string, { chapter?: string; items: SharedItem[] }>();
  for (const each of shared) {
    const chapter = itemChapter(each.item);
    const key = chapter ?? each.item.key;
    const group = groups.get(key) ?? { chapter, items: [] };
    group.items.push(each);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => Number(!a.chapter) - Number(!b.chapter));
}
