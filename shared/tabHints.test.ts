import { describe, expect, it } from 'vitest';
import { hintOfPath, parseHintsSeen } from './tabHints';

describe('hintOfPath', () => {
  it('names the tip of each page that has one', () => {
    expect(['/quran/read', '/quran/branches', '/quran/compare', '/quran/prophets/musa', '/utilities'].map(hintOfPath)).toEqual(['read', 'branches', 'compare', 'prophets', 'utilities']);
    expect(hintOfPath('/quran/reader')).toBeNull();
  });

  it('reads a broken stored list as nothing seen', () => {
    expect(parseHintsSeen('{oops')).toEqual([]);
    expect(parseHintsSeen('["read","nope"]')).toEqual(['read']);
  });
});
