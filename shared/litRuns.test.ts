import { describe, expect, it } from 'vitest';
import { litRuns } from './litRuns';

describe('litRuns marks the words a reader says inside a report without adding or dropping a letter', () => {
  it('joins back to the text and marks each phrase where it stands', () => {
    const text = 'قال: قُلْ هُوَ اللَّهُ أحَدٌ حِينَ تُمْسِي';
    const runs = litRuns(text, ['قُلْ هُوَ اللَّهُ أحَدٌ']);
    expect(runs.map(run => run.text).join('')).toBe(text);
    expect(runs.filter(run => run.lit).map(run => run.text)).toEqual(['قُلْ هُوَ اللَّهُ أحَدٌ']);
  });

  it('leaves the text whole when a phrase is not in it', () => {
    expect(litRuns('نص', ['غيره'])).toEqual([{ text: 'نص', lit: false }]);
  });
});
