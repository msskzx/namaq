import { wordData } from '../quran/quranData';
import { describe, expect, it } from 'vitest';
import { lemmasAtMushafWord } from '../quran/words';
import { mukhtarFold, mukhtarFolded, mukhtarHeading, mukhtarOfRoot, spelledHeading, LETTER_GAP } from '../lexicon/mukhtar';
import { rootLetters } from '../quran/normalize';
import { spelledIn } from './lexiconScan';
import { lexiconRootQuiz } from './lexiconRoot';
import { lexiconWordForms } from './lexiconRootPool';


const words = wordData();
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const whole = { range: null, filters: {} };
const questions = lexiconRootQuiz.questions(whole, 'medium', seeded(1));
const asked = (question: (typeof questions)[number]) => {
  const [key, word] = [question.ayahKey!, question.marked![0]];
  const root = words.lemmas[lemmasAtMushafWord(words, key, word).find(lemma => words.lemmas[lemma][2])!];
  return { text: question.quran![word], lemma: root[0] };
};

describe('«في أي مادة؟»', () => {
  it("asks for the Mukhtar heading that holds the word's root, offering four of the book's own headings spelled letter by letter as the dictionary card writes them (set apart by a wide space, never «ر وأ» whose و seems to join the أ)", () => {
    expect(questions.length).toBeGreaterThan(0);
    for (const question of questions) {
      const [key, word] = [question.ayahKey!, question.marked![0]];
      const roots = lemmasAtMushafWord(words, key, word).map(lemma => words.lemmas[lemma][2]).filter(Boolean);
      expect(question.correctAnswer, question.key).toBe(String(mukhtarOfRoot(roots[0])!.at));
      expect(question.choices).toHaveLength(4);
      expect(question.choices.map(choice => choice.labelArabic)).toEqual(question.choices.map(choice => spelledHeading(mukhtarHeading(Number(choice.value))!)));
      for (const choice of question.choices) expect(choice.labelArabic.split(LETTER_GAP).every(part => /^[ء-ي]ـ?$/u.test(part)), choice.labelArabic).toBe(true);
    }
  });

  it('never asks a word that spells its heading plainly («حَرَّمَ» in «ح ر م»)', () => {
    for (const question of questions) {
      const heading = mukhtarHeading(Number(question.correctAnswer))!;
      expect(spelledIn(rootLetters(heading), rootLetters(asked(question).text)), question.key).toBe(false);
    }
    const baqara = lexiconRootQuiz.questions({ range: null, filters: { surahs: '2' } }, 'medium', seeded(3));
    expect(baqara.length).toBeGreaterThan(0);
    expect(baqara.map(question => question.quran![question.marked![0]])).not.toContain('حَرَّمَ');
  });

  it('offers four different headings, and no wrong one whose entry writes the word or its lemma («يَصِلُونَ» is never offered «ص ل ل», which has «يَصِلُّ»)', () => {
    for (const question of questions) {
      expect(new Set(question.choices.map(choice => choice.labelArabic)).size, question.key).toBe(4);
      const { text, lemma } = asked(question);
      const forms = lexiconWordForms(text, lemma);
      for (const choice of question.choices.filter(each => each.value !== question.correctAnswer)) {
        expect(forms.filter(form => mukhtarFolded(Number(choice.value)).includes(form)), `${question.key} ${choice.labelArabic}`).toEqual([]);
      }
    }
    const nisa = lexiconRootQuiz.questions({ range: null, filters: { surahs: '4' } }, 'medium', seeded(5)).find(question => question.ayahKey === '4:90' && question.quran![question.marked![0]] === 'يَصِلُونَ');
    expect(nisa).toBeDefined();
    expect(nisa!.choices.map(choice => choice.labelArabic)).not.toContain(['ص', 'ل', 'ل'].join(LETTER_GAP));
  });

  it('asks each heading once in a quiz, never more questions than it counts, and names the book before the answer and the page after', () => {
    const answers = questions.map(question => question.correctAnswer);
    expect(new Set(answers).size).toBe(answers.length);
    expect(answers.length).toBeLessThanOrEqual(lexiconRootQuiz.count(whole));
    for (const question of questions) {
      expect(question.sourceAhead).toBe(true);
      expect(question.sources).toEqual([expect.objectContaining({ book: 'مختار الصحاح', at: expect.stringMatching(/^ص [٠-٩]/) })]);
    }
  });

  it('never offers «ل ي هـ» or «أل ل» as wrong for the name «الله», since the book gives both for it', () => {
    const fath = lexiconRootQuiz.questions({ range: null, filters: { surahs: '48' } }, 'medium', () => 0).filter(question => mukhtarHeading(Number(question.correctAnswer)) === 'أل هـ');
    expect(fath).toHaveLength(1);
    const offered = fath[0].choices.map(choice => rootLetters(mukhtarHeading(Number(choice.value))!));
    expect(offered).not.toContain('ليه');
    expect(offered).not.toContain('ءلل');
  });

  it('asks «يَسۡرِ» (الفجر ٤) under «س ر ا», where the book quotes the ayah, beside headings like «ي س ر»', () => {
    const fajr = lexiconRootQuiz.questions({ range: null, filters: { surahs: '89' } }, 'medium', seeded(2)).find(question => question.ayahKey === '89:4');
    expect(fajr?.choices.find(choice => choice.value === fajr.correctAnswer)?.labelArabic).toBe(['س', 'ر', 'ا'].join(LETTER_GAP));
    expect(mukhtarFolded(Number(fajr!.correctAnswer))).toContain(mukhtarFold('وَاللَّيْلِ إِذَا يَسْرِ'));
  });
});
