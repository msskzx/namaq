import { describe, expect, it } from 'vitest';
import { pool } from './quiz/poolReader';
import { feedLists } from './feedLists';

describe('feed lists', () => {
  it('match the eligible words and verses in the phone database', () => {
    expect(pool('feed')).toEqual(feedLists());
  });
});
