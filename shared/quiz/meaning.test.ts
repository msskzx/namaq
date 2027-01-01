import { gharibData, gharibMarks } from '../quran/quranData';
import { describe, expect, it } from 'vitest';
import { inJuzRange } from '../quran/juz';
import { meaningQuiz } from './meaning';
import { WORDS_OF_THE_ANSWER } from './meaningPool';

const gharib = gharibData();

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const whole = { range: null, filters: {} };

describe('«ما المعنى؟»', () => {
  it('asks every question of the bank over the whole Quran but those whose ayah says the meaning («هذا عذب فرات»)', () => {
    const asked = new Set(meaningQuiz.questions(whole, 'medium', seeded(1)).map(question => Number(question.correctAnswer)));
    expect(asked.size).toBe(meaningQuiz.count(whole));
    const furat = gharib.questions.find(([at]) => gharib.entries[at][0] === 25 && gharib.entries[at][4][0][0] === 53 && gharib.entries[at][4][0][1] === 6)!;
    expect(furat).toBeDefined();
    expect(asked.has(furat[0])).toBe(false);
  });

  it("offers his meaning of the word and three of his others, each wrong one naming its word, the asked word marked", () => {
    for (const question of meaningQuiz.questions(whole, 'medium', seeded(1), 60)) {
      expect(question.choices).toHaveLength(4);
      expect(question.choices.map(choice => choice.value)).toContain(question.correctAnswer);
      const wrong = question.choices.filter(choice => choice.value !== question.correctAnswer);
      expect(Object.keys(question.explains ?? {}).sort()).toEqual(wrong.map(choice => choice.value).sort());
      for (const choice of wrong) {
        expect(question.explains![choice.value].quote).toBeTruthy();
        expect(question.explains![choice.value].where).toMatch(/ [٠-٩]+$/);
      }
      expect(question.marked!.length).toBeGreaterThan(0);
      expect(question.marked!.every(at => question.quran![at])).toBe(true);
      expect(question.sources).toEqual([expect.objectContaining({ book: 'تفسير غريب القرآن', quote: question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic })]);
    }
  });

  it('marks every word two readers found his meaning explains, the whole phrase only where they agreed it is explained whole', () => {
    const marks = gharibMarks();
    const phrases = new Set(marks.phrases);
    for (const question of meaningQuiz.questions(whole, 'medium', seeded(3))) {
      const entry = gharib.entries[Number(question.correctAnswer)];
      const [ayah, from, to] = entry[4][0];
      const quoted = Array.from({ length: to - from + 1 }, (_, i) => from + i);
      const explained = (marks.words[question.correctAnswer] ?? []).filter(([of]) => of === ayah).map(([, word]) => word);
      const found = quoted.filter(word => explained.includes(word));
      const expected = WORDS_OF_THE_ANSWER[`${entry[0]}:${ayah}:${from}`] ?? (found.length ? found : from === to || phrases.has(Number(question.correctAnswer)) ? quoted : undefined);
      expect(question.marked, question.key).toEqual(expected);
    }
  });

  it.each([
    ['7:57', 'كأنها تبشر.', 'بُشۡرَۢا'],
    ['16:52', 'أي: دائما.', 'وَاصِبًاۚ'],
    ['55:24', 'السفن.', 'ٱلۡجَوَارِ'],
    ['68:45', 'أي شديد.', 'مَتِينٌ'],
    ['6:136', 'أي: مما خلق من الحرث وهو الزرع.', 'ذَرَأَ ٱلۡحَرۡثِ'],
  ])('leaves out of %s a word he explains only after the answer «%s»', (ayah, answer, marked) => {
    const question = meaningQuiz.questions({ range: null, filters: { surahs: ayah.split(':')[0] } }, 'medium', seeded(4))
      .find(item => item.ayahKey === ayah && item.choices.find(choice => choice.value === item.correctAnswer)!.labelArabic.normalize('NFC') === answer.normalize('NFC'));
    expect(question?.marked!.map(at => question.quran![at]).join(' ').normalize('NFC')).toBe(marked.normalize('NFC'));
  });

  it('names under a wrong choice only the words that choice explains', () => {
    const named = meaningQuiz.questions(whole, 'medium', seeded(5)).flatMap(question => Object.entries(question.explains ?? {}));
    const masjur = gharib.entries.findIndex(entry => entry[0] === 52 && entry[4][0]?.[0] === 6);
    const quotes = named.filter(([at]) => Number(at) === masjur).map(([, { quote }]) => quote.normalize('NFC'));
    expect(quotes.length).toBeGreaterThan(0);
    expect(new Set(quotes)).toEqual(new Set(['ٱلۡمَسۡجُورِ'.normalize('NFC')]));
  });

  it("marks only the word he explains: of «مَآءٗ ثَجَّاجٗا» the second, with his «أي سَيَّالا.»", () => {
    const naba = meaningQuiz.questions({ range: null, filters: { surahs: '78' } }, 'medium', seeded(2));
    const question = naba.find(item => item.ayahKey === '78:14');
    expect(question?.marked!.map(at => question.quran![at]).join(' ').normalize('NFC')).toBe('ثَجَّاجٗا'.normalize('NFC'));
    expect(question?.choices.find(choice => choice.value === question.correctAnswer)?.labelArabic.normalize('NFC')).toBe('أي سَيَّالا.'.normalize('NFC'));
  });

  it('keeps to the scope', () => {
    const juz30 = meaningQuiz.questions({ range: { from: 30, to: 30 }, filters: {} }, 'medium', seeded(3));
    expect(juz30.length).toBeGreaterThan(0);
    for (const question of juz30) expect(inJuzRange(question.ayahKey!, { from: 30, to: 30 }), question.key).toBe(true);
  });

  it('looks the word up in the meaning books, at the first word asked', () => {
    for (const question of meaningQuiz.questions(whole, 'medium', seeded(2), 40)) {
      expect(question.look).toEqual({ view: 'word', key: question.ayahKey, word: question.marked![0] });
    }
  });

});
