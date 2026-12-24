import { describe, expect, it } from 'vitest';
import { allLife, allStories } from '@shared/history';
import { battleChapter } from '@shared/stories/chapterBattles';
import type { SharedItem } from '@shared/events/lifeTimeline';
import { byChapter, lifePartner, lifeOf } from './life';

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
