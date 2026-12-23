import { describe, expect, it } from 'vitest';
import type { NasabNode } from '@shared/tarajimLine';
import { riseOf } from './nasabRise';

const node = (key: string, ...children: NasabNode[]): NasabNode => ({ key, name: key, people: [], children });

describe('riseOf', () => {
  const short = node('person');
  const deep = node('son');
  const join = node('join', node('father', deep), node('other'));
  const meeting = node('meeting', short, join);
  const { reached, length } = riseOf(meeting);

  it('starts every line at its person at once and brings them all to the meeting together', () => {
    expect([short, deep, join.children[1]].map(each => reached.get(each))).toEqual([0, 0, 0]);
    expect(reached.get(meeting)).toBe(length);
  });

  it('reaches each father after his son', () => {
    const later = (father: NasabNode): boolean => father.children.every(son => reached.get(son)! < reached.get(father)! && later(son));
    expect(later(meeting)).toBe(true);
  });
});
