import { gharibData, gharibMarks } from '../quran/quranData';
import { describe, expect, it } from 'vitest';
import { inJuzRange } from '../quran/juz';
import { meaningQuiz } from './meaning';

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

  it('marks the words his meaning explains wherever two readers found them', () => {
    const marks = gharibMarks();
    for (const question of meaningQuiz.questions(whole, 'medium', seeded(3))) {
      const ayah = Number(question.ayahKey!.split(':')[1]);
      const explained = (marks.words[question.correctAnswer] ?? []).filter(([of]) => of === ayah).map(([, word]) => word);
      if (explained.length) expect(explained, question.key).toEqual(expect.arrayContaining(question.marked!));
    }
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
