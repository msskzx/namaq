import dataFile from '@shared/data/events/life.json';
import type { AppLife, AppLifeEntry } from '@shared/events/life';
import { personLifeItems, type LifeItem } from '@shared/events/lifeTimeline';
import type { AppPerson } from '@shared/tarajim';
import { battleOf } from './battles';
import { dataOf } from '@shared/appData';
import type { AppStory } from '@shared/stories/story';
import { storiesOfPerson } from './links';

const data = dataOf(dataFile);

const LIFE = data as AppLife;

export const lifeOf = (slug: string): AppLifeEntry[] => LIFE[slug] ?? [];

export const personLife = (person: AppPerson): LifeItem[] => personLifeItems(person, lifeOf(person.slug), battleOf);

export function personLifeAndStories(person: AppPerson): { items: LifeItem[]; undated: AppStory[] } {
  const items = personLife(person);
  const drawn = new Set(items.map(item => item.open?.slug));
  const rest = storiesOfPerson(person.slug).filter(story => !drawn.has(story.slug));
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

export function lifePartner(slug: string): string | undefined {
  const mine = new Set(lifeOf(slug).map(entry => entry.slug));
  const shared = Object.entries(LIFE).filter(([other]) => other !== slug)
    .map(([other, entries]) => ({ other, count: new Set(entries.filter(entry => mine.has(entry.slug)).map(entry => entry.slug)).size }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count || a.other.localeCompare(b.other));
  return shared[0]?.other;
}
