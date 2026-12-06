import { describe, expect, it } from 'vitest';
import { peoplePairs } from './peoplePairs';
import pairsJson from './peoplePairs.json';
import type { AppBattle } from './battles/battle';
import type { AppLife } from './events/life';
import type { AppPerson } from './tarajim';
import people from './data/tarajim/people.json';
import life from './data/events/life.json';
import battles from './data/battles/battles.json';

describe('peoplePairs', () => {
  it('is what the app reads from peoplePairs.json (rebuild with npm run model:people-pairs)', () => {
    expect(pairsJson).toEqual(peoplePairs(people as AppPerson[], life as AppLife, battles as AppBattle[]));
  });
});
