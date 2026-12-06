import { describe, expect, it } from 'vitest';
import { referenceGroups } from '../quiz/sources';
import { STORIES } from './prophets/stories';
import { storySources } from './pieceSources';

describe('storySources', () => {
  it('gives each place of a story phase its own piece, so the source line can stop after whole places', () => {
    const { events, phases } = STORIES.yusuf;
    const phase = phases.indexOf('بيت العزيز والسجن');
    const places = events.filter(event => event.phase === phase).flatMap(event => event.segments);
    const [group] = referenceGroups(storySources(events, phase));
    expect(group.fit).toHaveLength(places.length);
    expect(group.fit!.join('، ')).toBe(group.title);
  });
});
