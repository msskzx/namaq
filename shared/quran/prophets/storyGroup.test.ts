import { describe, expect, it } from 'vitest';
import { STORIES } from './stories';
import { STORY_CARD_EVENTS, STORY_GROUPS } from './storyGroup';

describe('the prophets card', () => {
  it('takes only groups that fit a card', () => {
    expect(STORY_GROUPS.length).toBeGreaterThan(0);
    for (const { slug, phase } of STORY_GROUPS) {
      const count = STORIES[slug].events.filter(event => event.phase === phase).length;
      expect(count).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(STORY_CARD_EVENTS);
    }
  });

  it('leaves out only the parts of a story with one event or too many', () => {
    const taken = new Set(STORY_GROUPS.map(({ slug, phase }) => `${slug}/${phase}`));
    for (const [slug, story] of Object.entries(STORIES)) story.phases.forEach((_, phase) => {
      const count = story.events.filter(event => event.phase === phase).length;
      if (!taken.has(`${slug}/${phase}`)) expect(count < 2 || count > STORY_CARD_EVENTS, `${slug}/${phase}`).toBe(true);
    });
  });
});
