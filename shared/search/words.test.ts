import { describe, expect, it } from 'vitest';
import { wordForms } from './words';

describe('word forms of a printed word', () => {
  it('does not crash when the printed letters are fewer than the word (owner, 2026-12-24)', () => {
    expect(() => wordForms({ word: 'والكتاب', printed: 'ﷺ' })).not.toThrow();
    expect(() => wordForms({ word: 'الكتاب', printed: '' })).not.toThrow();
    expect(() => wordForms({ word: 'للكتاب', printed: 'ل' })).not.toThrow();
  });
});
