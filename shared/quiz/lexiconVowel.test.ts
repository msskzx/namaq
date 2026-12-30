import { describe, expect, it } from 'vitest';
import { mukhtarDirectory } from '../lexicon/directory';
import { markless, vowelOf } from '../quran/normalize';
import { seededRandom } from './feedQuiz';
import { mukhtarFold } from '../lexicon/mukhtar';
import { otherReading, spellsRoot, vowelsSaid } from './lexiconScan';
import { lexiconVowelQuiz, vowelPairs } from './lexiconVowel';

const ALL = { range: null, filters: {} };
const asked = [1, 2, 3].flatMap(seed => lexiconVowelQuiz.questions(ALL, 'medium', seededRandom(seed)));

describe('vowelling questions from Mukhtar al-Sihah (owner, 2026-12-07)', () => {
  it("quotes one unbroken piece of al-Razi's entry: the word as printed, his vowelling, then a meaning that runs to the end of its clause", () => {
    for (const pair of vowelPairs()) {
      expect(mukhtarDirectory().entry(pair.at).raw.includes(pair.quote), pair.quote).toBe(true);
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

  it('takes every reading al-Razi gives as right: «بِفَتْحِ الْجِيمِ وَكَسْرِهَا» asks for both, in the fixed order فتح، كسر، ضم', () => {
    const two = vowelPairs().filter(pair => vowelsSaid(markless(pair.said).bare).length === 2);
    expect(two.length).toBeGreaterThan(0);
    const everything = lexiconVowelQuiz.questions(ALL, 'medium', seededRandom(1));
    for (const pair of two) {
      const question = everything.find(each => each.key === `LEXICON_VOWEL:${pair.at}:${pair.word}:${pair.other}`)!;
      expect(question.correctAnswers, pair.quote).toEqual(vowelsSaid(markless(pair.said).bare).map(vowel => `بال${vowel}`));
      expect(question.choices.map(choice => choice.value)).toEqual(['بالفتح', 'بالكسر', 'بالضم']);
    }
  });

  it('gives every question its own key', () => {
    const keys = lexiconVowelQuiz.questions(ALL, 'medium', seededRandom(1)).map(question => question.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("knows a meaning spells the root also when the root doubles its last letter or starts with «و»", () => {
    expect(spellsRoot('الْحُبُّ', mukhtarFold('حبب'))).toBe(true);
    expect(spellsRoot('ضِدُّ الْجِدِّ', mukhtarFold('جدد'))).toBe(true);
    expect(spellsRoot('وَجَدَ الشَّيْءَ', mukhtarFold('وجد'))).toBe(true);
    expect(spellsRoot('مُنْعَطَفُ الْوَادِي', mukhtarFold('جزع'))).toBe(false);
  });

  it("never shows a meaning that spells the entry's root (al-Razi's «الْجِدُّ ضِدُّ الْهَزْلِ» under جدد would hand over the word), nor a note of his («لُغَةٌ», «اسْمُ جِنْسٍ», «قَالَ»)", () => {
    for (const pair of vowelPairs()) {
      const meaning = markless(pair.other).bare;
      expect(spellsRoot(meaning, mukhtarFold(mukhtarDirectory().entry(pair.at).heading)), pair.quote).toBe(false);
      expect(/(?:^|\s)(?:لغة|اسم\s+جنس|و?قال)(?:\s|$)/u.test(meaning), pair.quote).toBe(false);
    }
  });

  it("stops a meaning before a report or a verse («قِيلَ», «وَحَكَى», «وَرَوَى», «وَأَنْشَدَ», «فَإِذَا»)", () => {
    for (const pair of vowelPairs()) expect(/(?:^|\s)(?:و?قيل|قالوا|حتى|أي|أيضا|وحكى|وروى|وأنشد|فإذا|وإذا)$/u.test(markless(pair.other).bare), pair.quote).toBe(false);
  });

  it('asks only with a sense of the word, not with what kind of word it is («الزلزال» بالفتح الاسم)', () => {
    const asked = new Set(vowelPairs().map(pair => markless(pair.word).bare));
    for (const word of ['الزلزال', 'التلعاب', 'الديباج', 'الحدور']) expect(asked, word).not.toContain(word);
  });

  it('does not ask a word when al-Razi gives it another vowel in the same sense elsewhere in the entry', () => {
    const asks = (line: string, word: string, answers: ('فتح' | 'كسر' | 'ضم')[]) => !otherReading(line, word, line.slice(line.indexOf(')') + 1), answers);
    expect(asks('(الدف) بالضم الذي يضرب به، والفتح لغة فيه.', 'الدف', ['ضم'])).toBe(false);
    expect(asks('(السحر) بالضم الرئة والجمع (أسحار) كبرد وأبراد وكذا (السحر) بالفتح', 'السحر', ['ضم'])).toBe(false);
    expect(asks('(المهنة) بالفتح الخدمة وحكى أبو زيد والكسائي: المهنة بالكسر وأنكره الأصمعي.', 'المهنة', ['فتح'])).toBe(false);
    expect(asks('(السدى) بالضم المهمل. وبعضهم يقول: (سدى) بالفتح.', 'السدى', ['ضم'])).toBe(false);
    expect(asks('(الرحب) بالضم السعة. و(الرحب) بالفتح الواسع', 'الرحب', ['ضم'])).toBe(true);
    expect(asks('(الرصاص) بالفتح معروف والعامة تقوله بالكسر.', 'الرصاص', ['فتح'])).toBe(true);
  });
});
