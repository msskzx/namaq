import { describe, expect, it } from 'vitest';
import generated from '../data/quran/words.json';
import { lemmasAtMushafWord, type WordsData } from '../quran/words';
import { mukhtarFold, mukhtarFolded, mukhtarHeading, mukhtarOfRoot } from '../lexicon/mukhtar';
import { rootLetters as letters } from '../quran/normalize';
import { lexiconRootQuiz } from './lexiconRoot';

const words = generated as unknown as WordsData;
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const whole = { range: null, filters: {} };
const questions = lexiconRootQuiz.questions(whole, 'medium', seeded(1));

describe('«في أي مادة؟»', () => {
  it("asks for the Mukhtar heading that holds the word's root, offering four of the book's own headings", () => {
    expect(questions.length).toBeGreaterThan(0);
    for (const question of questions) {
      const [key, word] = [question.ayahKey!, question.marked![0]];
      const roots = lemmasAtMushafWord(words, key, word).map(lemma => words.lemmas[lemma][2]).filter(Boolean);
      expect(question.correctAnswer, question.key).toBe(String(mukhtarOfRoot(roots[0])!.at));
      expect(question.choices).toHaveLength(4);
      expect(question.choices.map(choice => choice.labelArabic)).toEqual(question.choices.map(choice => mukhtarHeading(Number(choice.value))));
    }
  });

  it('never asks a word that spells its root plainly («حَرَّمَ» in «ح ر م»)', () => {
    for (const question of questions) {
      const root = letters(question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic);
      const surface = letters(question.quran![question.marked![0]]);
      let at = 0;
      for (const letter of surface) if (letter === root[at]) at++;
      expect(at, question.key).toBeLessThan(root.length);
    }
  });

  it("offers no wrong heading whose entry writes the asked word, so only one choice holds it", () => {
    for (const question of questions) {
      const bare = mukhtarFold(question.quran![question.marked![0]]).replace(/^(?:و|ف)?(?:ال)?/, '');
      for (const choice of question.choices.filter(each => each.value !== question.correctAnswer)) {
        expect(mukhtarFolded(Number(choice.value)).includes(bare), `${question.key} ${choice.labelArabic}`).toBe(false);
      }
    }
  });

  it('asks each heading once in a quiz, and names the book before the answer and the page after', () => {
    const answers = questions.map(question => question.correctAnswer);
    expect(new Set(answers).size).toBe(answers.length);
    for (const question of questions) {
      expect(question.sourceAhead).toBe(true);
      expect(question.sources).toEqual([expect.objectContaining({ book: 'مختار الصحاح', at: expect.stringMatching(/^ص [٠-٩]/) })]);
    }
  });

  it('asks «يَسۡرِ» (الفجر ٤) under «س ر ا», where the book quotes the ayah, beside headings like «ي س ر»', () => {
    const fajr = lexiconRootQuiz.questions({ range: null, filters: { surahs: '89' } }, 'medium', seeded(2)).find(question => question.ayahKey === '89:4');
    expect(fajr?.choices.find(choice => choice.value === fajr.correctAnswer)?.labelArabic).toBe('س ر ا');
    expect(mukhtarFolded(Number(fajr!.correctAnswer))).toContain(mukhtarFold('وَاللَّيْلِ إِذَا يَسْرِ'));
  });
});
