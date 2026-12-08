import { describe, expect, it } from 'vitest';
import data from '../data/lexicon/mukhtar';
import { markless, vowelOf } from '../quran/normalize';
import { seededRandom } from './feedQuiz';
import { lexiconVowelQuiz, vowelPairs, vowelsSaid } from './lexiconVowel';

const ALL = { range: null, filters: {} };
const asked = [1, 2, 3].flatMap(seed => lexiconVowelQuiz.questions(ALL, 'medium', seededRandom(seed)));

describe('vowelling questions from Mukhtar al-Sihah (owner, 2026-12-07)', () => {
  it("quotes one unbroken piece of al-Razi's entry: the word as printed, his vowelling, then a meaning that runs to the end of its clause", () => {
    for (const pair of vowelPairs()) {
      expect(data.entries[pair.at][4].includes(pair.quote), pair.quote).toBe(true);
      expect(pair.quote.startsWith(`(${pair.word})`), pair.quote).toBe(true);
      expect(pair.quote.endsWith(pair.other), pair.quote).toBe(true);
    }
  });

  it('asks only where the printed word agrees with what al-Razi says of its first letter, so the book never answers two ways', () => {
    for (const pair of vowelPairs()) expect(vowelsSaid(markless(pair.said).bare), pair.quote).toContain(vowelOf(pair.word, 2));
  });

  it('gives nothing away: the word is shown bare, without its hamza letter, and the meaning holds no vowelling, no spelling note («بالحاء») and not the word itself', () => {
    expect(asked.length).toBeGreaterThan(0);
    for (const question of asked) {
      const [word, meaning] = [...question.promptArabic.matchAll(/«([^»]+)»/gu)].map(match => match[1]);
      expect(markless(word).bare, question.key).toBe(word);
      expect(/^[أإآءؤئ]/u.test(word), question.key).toBe(false);
      expect(/(?:^|\s)و?(?:بال|ب|ال)(?:فتح|كسر|ضم)/u.test(markless(meaning).bare), question.key).toBe(false);
      expect(markless(meaning).bare.includes(word), question.key).toBe(false);
    }
  });

  it('takes every reading al-Razi gives as right: «بِفَتْحِ الْجِيمِ وَكَسْرِهَا» asks for both', () => {
    const two = vowelPairs().filter(pair => vowelsSaid(markless(pair.said).bare).length === 2);
    expect(two.length).toBeGreaterThan(0);
    const question = lexiconVowelQuiz.questions(ALL, 'medium', seededRandom(1)).find(each => each.correctAnswers!.length === 2) ?? asked.find(each => each.correctAnswers!.length === 2);
    expect(question?.choices.map(choice => choice.value)).toEqual(['بالفتح', 'بالكسر', 'بالضم']);
  });
});
