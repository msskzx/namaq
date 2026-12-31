import { describe, expect, it } from 'vitest';
import { allLife, allStories } from '@shared/history';
import { battleChapter } from '@shared/stories/chapterBattles';
import type { LifeItem, SharedItem } from '@shared/events/lifeTimeline';
import { byChapter, inSiraOrder, lifePartner, lifeOf } from './life';
import { storyOrderList } from './stories';

const LIFE = allLife();
const shared = (a: string, b: string) => new Set(lifeOf(b).map(entry => entry.slug).filter(slug => lifeOf(a).some(entry => entry.slug === slug))).size;

describe('the person a life page opens beside (owner, 2026-12-18)', () => {
  const people = Object.keys(LIFE);

  it('is someone else who shares the most dated events, for every person who shares any', () => {
    let paired = 0;
    for (const slug of people) {
      const partner = lifePartner(slug);
      const most = Math.max(0, ...people.filter(other => other !== slug).map(other => shared(slug, other)));
      if (most === 0) {
        expect(partner).toBeUndefined();
        continue;
      }
      paired++;
      expect(partner).not.toBe(slug);
      expect(shared(slug, partner!)).toBe(most);
    }
    expect(paired).toBeGreaterThan(0);
  });
});

describe('what people shared, under the pictures of its chapters', () => {
  const item = (kind: 'battle' | 'story', slug: string): SharedItem => ({ item: { key: `${kind}:${slug}`, kind, name: slug, open: { to: kind, slug }, yearRefs: [], others: [], refs: [] }, who: [0, 1], disputedBy: [] });
  const badr = allStories().find(story => story.chapter === battleChapter('badr'))!;

  it('puts a battle and the stories of its chapter in one group, and what has no picture after the pictures', () => {
    const [jamal, battle, story] = [item('battle', 'jamal'), item('battle', 'badr'), item('story', badr.slug)];
    expect(byChapter([jamal, battle, story])).toEqual([{ chapter: badr.chapter, items: [battle, story] }, { chapter: undefined, items: [jamal] }]);
  });
});

describe('what is told of one person, in the order of the sira', () => {
  const [first, second, third] = storyOrderList();
  const item = (slug: string, more: Partial<LifeItem> = {}): LifeItem => ({ key: slug, kind: 'story', name: slug, open: { to: 'story', slug }, yearRefs: [], others: [], refs: [], ...more });
  const event = (key: string, more: Partial<LifeItem>): LifeItem => item(key, { kind: 'event', open: undefined, ...more });
  const ordered = (items: LifeItem[]) => inSiraOrder(items, each => each).map(({ key }) => key);

  it('follows the stories, whatever order they came in', () => {
    expect(ordered([item(third.slug), item(first.slug), item(second.slug)])).toEqual([first.slug, second.slug, third.slug]);
  });

  it('puts an event with no story before the first story of its year or later', () => {
    expect(ordered([item(third.slug, { year: -1 }), item(second.slug, { year: -3 }), item(first.slug), event('siege', { year: -3 })])).toEqual([first.slug, 'siege', second.slug, third.slug]);
  });

  it('puts the death last, and an event of no known place after the stories', () => {
    expect(ordered([event('own:death', { kind: 'own', year: 11 }), item(first.slug, { year: 11 })])).toEqual([first.slug, 'own:death']);
    expect(ordered([event('undated', {}), item(first.slug)])).toEqual([first.slug, 'undated']);
  });
});
