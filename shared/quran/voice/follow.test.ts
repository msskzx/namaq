import { printedPages } from '../quranData';
import { describe, expect, it } from 'vitest';
import type { MushafPage } from '../readerPage';
import { ayahWordsOf, wordsOnly } from '../quranText/ayahWords';
import { follow, followRecitation } from './follow';
import { expectedSounds } from './spoken';
import recorded from './heard.fixture.json';

const pages: MushafPage[] = printedPages();
const quran = ayahWordsOf(pages);
const wordsOf = (...keys: string[]) => keys.flatMap(key => wordsOnly(quran[key]));
const heardOf = (reciter: string, ...ayat: string[]) => recorded.runs.find(run => run.reciter === reciter && run.ayat.join() === ayat.join())!.heard;
const reciters = [...new Set(recorded.runs.map(run => run.reciter))];
const verdicts = (words: string[], heard: string, finished = true) => followRecitation(words, heard, finished).map(word => word.heard);

describe('following a recitation word by word', () => {
  it('passes every word of a correct recitation', () => {
    const whole = recorded.runs.filter(run => run.ayat.length === 1);
    expect(whole.length).toBeGreaterThan(0);
    for (const run of whole) {
      const words = wordsOf(...run.ayat);
      expect(verdicts(words, run.heard), `${run.reciter} ${run.ayat}`).toEqual(words.map(() => 'right'));
    }
  });

  it('marks a skipped ayah as skipped and goes on with the next', () => {
    for (const reciter of reciters) {
      const words = wordsOf('112:1', '112:2', '112:3');
      const skipped = new Set(wordsOf('112:1').map((_, at) => at + wordsOf('112:1').length).slice(0, wordsOf('112:2').length));
      expect(verdicts(words, heardOf(reciter, '112:1', '112:3')), reciter).toEqual(words.map((_, at) => (skipped.has(at) ? 'skipped' : 'right')));
    }
  });

  it('marks the first word that differs when a look-alike ayah is recited', () => {
    for (const reciter of reciters) {
      const expected = wordsOf('67:3');
      const said = wordsOf('67:2');
      const shared = expected.findIndex((word, at) => word !== said[at]);
      const result = verdicts(expected, heardOf(reciter, '67:2'));
      expect(result.slice(0, shared), reciter).toEqual(expected.slice(0, shared).map(() => 'right'));
      expect(result[shared], reciter).toBe('wrong');
    }
  });

  it('knows a repeated ayah and goes on from the first new word', () => {
    for (const reciter of reciters) {
      const past = wordsOf('112:1', '112:2');
      const words = [...past, ...wordsOf('112:3')];
      const heard = ['112:1', '112:2', '112:1', '112:2', '112:3'].map(ayah => heardOf(reciter, ayah)).join('');
      const { followed } = follow(words, heard, { finished: true, known: past.length });
      expect(followed.map(word => word.heard), reciter).toEqual(words.map(() => 'right'));
    }
  });

  it('holds a close letter against a word only when the model is sure of it', () => {
    const heardWith = (doubt: number) => follow(['خَلَقَ'], 'حَلَكَ', { finished: true, doubt: () => doubt }).followed[0].heard;
    expect(heardWith(0.5)).toBe('right');
    expect(heardWith(Infinity)).toBe('wrong');
  });

  it('judges no word the reciter has not finished yet', () => {
    const words = wordsOf('1:7');
    const heard = heardOf(reciters[0], '1:7');
    for (let cut = 1; cut < heard.length; cut++) {
      const result = verdicts(words, heard.slice(0, cut), false);
      const open = result.findIndex(verdict => verdict === 'pending' || verdict === 'ahead');
      expect(result.slice(0, open === -1 ? result.length : open).every(verdict => verdict === 'right'), heard.slice(0, cut)).toBe(true);
      expect(result.slice(open + 1).every(verdict => verdict === 'ahead')).toBe(true);
    }
  });
});

describe('the vowels of a recitation', () => {
  const slipsOf = (words: string[], heard: string) => followRecitation(words, heard, true).flatMap(({ slips }, word) => slips.map(() => word));

  it('are all as written when a teacher recites', () => {
    for (const run of recorded.runs.filter(run => run.ayat.length === 1)) expect(slipsOf(wordsOf(...run.ayat), run.heard), `${run.reciter} ${run.ayat}`).toEqual([]);
  });

  it('give away the word where one is changed, though its letters are right', () => {
    for (const reciter of reciters) {
      const words = wordsOf('112:1');
      const changed = words.map((word, at) => (at === 0 ? word.replace('ُ', 'َ') : word));
      expect(slipsOf(changed, heardOf(reciter, '112:1')), reciter).toEqual([0]);
      expect(verdicts(changed, heardOf(reciter, '112:1')), reciter).toEqual(words.map(() => 'right'));
    }
  });

  it.each([
    ['غَفُورٞ رَّحِيمٞ', 'غَفُۥۥرُررَحِۦۦم'],
    ['مِن مَّآءٖ', 'مِممَمَااااءِ'],
  ])('are not judged where three equal letters meet, as in %s', (text, heard) => {
    expect(slipsOf(text.split(' '), heard)).toEqual([]);
  });

  it('are charged to the word that wrote them when two words share a letter', () => {
    expect(slipsOf(['مِن', 'نُّورٖ'], 'مِننَۥۥر')).toEqual([1]);
  });

  it('may be either of the two that Hafs reads in ضعف', () => {
    const word = wordsOf('30:54').find(word => word.startsWith('ضَعۡف'))!;
    expect(slipsOf([word], 'ضُعف')).toEqual([]);
  });
});

describe('the sounds a mushaf word is expected to make', () => {
  it('gives every word of the Quran a sound to listen for', () => {
    const words = [...new Set(Object.values(quran).flatMap(wordsOnly))];
    expect(words.length).toBeGreaterThan(0);
    expect(words.filter(word => !expectedSounds([word]).some(sound => !sound.soft))).toEqual([]);
  });
});
