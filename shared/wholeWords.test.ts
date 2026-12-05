import { describe, expect, it } from 'vitest';
import { keepRuns, textRuns, wordCount } from './wholeWords';

const joined = (runs: { text: string }[][]) => runs.map(text => text.map(run => run.text).join('')).join(' ');

describe('a clamp keeps whole words only', () => {
  const texts = ['قال: ﴿قُلْ هُوَ اللَّهُ أَحَدٌ﴾ حين يمسي', 'وَبِكَ نَمُوتُ'];

  it('keeps every word whole and in order, across pieces', () => {
    for (let keep = 1; keep <= wordCount(texts); keep++) {
      const kept = keepRuns(texts, keep);
      expect(joined(kept).split(/\s+/)).toEqual(texts.join(' ').split(/\s+/).slice(0, keep));
    }
  });

  it('keeps an ayah cut in its middle drawn as Quran', () => {
    const kept = keepRuns(texts, 3);
    expect(kept[0]).toEqual([{ text: 'قال: ', quran: false }, { text: '﴿قُلْ هُوَ', quran: true }]);
  });

  it('gives the runs back unchanged when all words are kept, also where a bracket touches a word', () => {
    for (const some of [texts, ['قال: ﴿قُلْ هُوَ اللَّهُ أَحَدٌ﴾، ثم سكت'], ['وقرأ:﴿الم﴾ في الركعة']]) {
      expect(keepRuns(some, wordCount(some))).toEqual(textRuns(some));
      expect(joined(keepRuns(some, wordCount(some)))).toBe(some.join(' '));
    }
  });
});
