import { describe, expect, it } from 'vitest';
import { peoplePairs } from './peoplePairs';
import { pool } from './quiz/poolReader';
import type { AppBattle } from './battles/battle';
import type { AppLife } from './events/life';
import type { AppPerson } from './tarajim';
import { allPeople } from './peopleDirectory';
const people = allPeople();
import { allLife } from './history';
const life = allLife();
import { BATTLES } from './history';
const battles = BATTLES;

describe('peoplePairs', () => {
  it('offers the comparisons supported by the phone timelines and lineages', () => {
    expect(pool('pairs')).toEqual(peoplePairs(people as AppPerson[], life as AppLife, battles as AppBattle[]));
  });
});
