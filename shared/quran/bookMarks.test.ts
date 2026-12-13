import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { bookMarkRuns } from './bookMarks';

describe('bookMarkRuns', () => {
  it('splits the editor\'s comma between two quoted ayat out of the Quran words, keeping every letter', () => {
    const quote = 'وَاللَّهُ يَدْعُوا إِلى دارِ السَّلامِ، وَيَسْتَجِيبُ الَّذِينَ آمَنُوا';
    const runs = bookMarkRuns(quote);
    expect(runs.map(run => run.text).join('')).toBe(quote);
    expect(runs.filter(run => run.mark).map(run => run.text)).toEqual(['،']);
  });

  it('leaves a quote with no punctuation as one Quran run', () => {
    expect(bookMarkRuns('﴿وَإِذا كالُوهُمْ﴾')).toEqual([{ text: '﴿وَإِذا كالُوهُمْ﴾', mark: false }]);
  });

  it('takes every punctuation mark the Kashshaf prints inside its Quran quotes out of the Quran font', () => {
    const book = readFileSync(new URL('../../data/books/kashshaf.json', import.meta.url), 'utf8');
    const quotes = book.match(/﴿[^﴾]*﴾/g) ?? [];
    const left = quotes.flatMap(quote => bookMarkRuns(quote).filter(run => !run.mark).map(run => run.text)).join('');
    expect(left).not.toMatch(/[،؛؟.:!?,;()]/);
  });
});
