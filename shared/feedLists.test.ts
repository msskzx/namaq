import { describe, expect, it } from 'vitest';
import listsJson from './feedLists.json';
import { feedLists } from './feedLists';

describe('feed lists', () => {
  it('are what the home feed reads from feedLists.json (rebuild with npm run model:quiz-pools)', () => {
    expect(listsJson).toEqual(feedLists());
  });
});
