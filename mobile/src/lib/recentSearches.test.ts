import { describe, expect, it } from 'vitest';
import { RECENT_KEPT, withSearch } from './recentSearches';

describe('recent searches', () => {
  it('puts the latest search first and keeps each search once', () => {
    expect(withSearch(['غزوة أحد', 'آية الكرسي'], ' آية   الكرسي ')).toEqual(['آية الكرسي', 'غزوة أحد']);
  });

  it('never keeps an empty search', () => {
    expect(withSearch(['غزوة أحد'], '   ')).toEqual(['غزوة أحد']);
  });

  it('keeps only the latest ones, dropping the oldest', () => {
    const many = Array.from({ length: RECENT_KEPT }, (_, at) => `بحث ${at}`);
    const next = withSearch(many, 'جديد');
    expect(next).toHaveLength(RECENT_KEPT);
    expect(next[0]).toBe('جديد');
    expect(next).not.toContain(many[many.length - 1]);
  });
});
