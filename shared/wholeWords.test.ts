import { describe, expect, it } from 'vitest';
import { keepWords, wordCount } from './wholeWords';

describe('a clamp keeps whole words only', () => {
  const texts = ['اللَّهُمَّ بِكَ أمْسَيْنا، وَبِكَ نَحْيا', 'وَبِكَ نَمُوتُ'];

  it('counts the words across pieces', () => {
    expect(wordCount(texts)).toBe(7);
  });

  it('keeps every word whole and in order, across pieces', () => {
    for (let keep = 1; keep <= wordCount(texts); keep++) {
      const kept = keepWords(texts, keep);
      expect(wordCount(kept)).toBe(keep);
      const joined = kept.join(' ').split(/\s+/);
      expect(joined).toEqual(texts.join(' ').split(/\s+/).slice(0, keep));
    }
  });

  it('gives the texts back unchanged when all words are kept', () => {
    expect(keepWords(texts, wordCount(texts))).toEqual(texts);
  });
});
