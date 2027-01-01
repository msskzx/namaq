import { describe, expect, it } from 'vitest';
import { inJuzRange } from '../quran/juz';
import bank from '../data/quran/ayahQuizzes.json';
import { balaghaQuiz, irabQuiz, qiraatQuiz, qiraatWhoQuiz, tafsirQuiz, type AyahQuizzes } from './ayahQuizzes';
import { hideQuotes, quotesOf, stem } from './ayahQuizText';
import { irabWordsAt } from '../quran/irabData';
import { corpusWords } from '../quran/words';
import { num } from '../quran/arabicNumber';
import { qiraatOf } from '../quran/qiraatData';
import { READERS, RIWAYAT, wholeReaders } from '../quran/qiraat';

const data = bank as AyahQuizzes;
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const whole = { range: null, filters: {} };

describe('the four ayah quizzes', () => {
  it('ask every question of the built bank over the whole Quran', () => {
    expect(tafsirQuiz.count(whole)).toBe(data.tafsir.length);
    expect(balaghaQuiz.count(whole)).toBe(data.balagha.questions.length);
    expect(irabQuiz.count(whole)).toBe(data.irab.questions.length);
    expect(qiraatQuiz.count(whole)).toBe(qiraatQuiz.questions(whole, 'medium', seeded(1)).length);
    for (const kind of [tafsirQuiz, balaghaQuiz, irabQuiz, qiraatQuiz]) expect(kind.count(whole)).toBeGreaterThan(0);
  });

  it('every question has its right answer among distinct choices, and an ayah to open', () => {
    for (const kind of [tafsirQuiz, balaghaQuiz, irabQuiz, qiraatQuiz, qiraatWhoQuiz]) {
      for (const question of kind.questions(whole, 'medium', seeded(1), 80)) {
        const values = question.choices.map(choice => choice.value);
        expect(new Set(values).size).toBe(values.length);
        expect(new Set(question.choices.map(choice => choice.labelArabic)).size).toBe(values.length);
        expect(values).toContain(question.correctAnswer);
        expect(question.choices.every(choice => choice.labelArabic.trim())).toBe(true);
        expect(question.ayahKey).toMatch(/^\d+:\d+$/);
      }
    }
  });

  it('«لأي آية هذا التفسير؟» shows the passage with the ayah hidden, al-Sa\'di\'s whole text once answered (owner, 2026-12-06), and three whole ayat, each naming its place once answered', () => {
    const questions = tafsirQuiz.questions(whole, 'medium', seeded(2));
    expect(questions.some(question => question.wholePassage)).toBe(true);
    for (const question of questions) {
      expect(question.passage).toBeTruthy();
      const hidden = data.tafsir.find(row => row[0] === question.ayahKey)![3];
      if (question.wholePassage) expect(hideQuotes(question.wholePassage, hidden), question.key).toBe(question.passage);
      else expect(hidden, question.key).toEqual([]);
      expect(question.quran).toBeUndefined();
      expect(question.quranChoices).toBe(true);
      expect(question.choices).toHaveLength(3);
      expect(Object.keys(question.whereOf!).sort()).toEqual(question.choices.map(choice => choice.value).sort());
      for (const choice of question.choices) expect(choice.labelArabic).toMatch(new RegExp(` ${num(Number(choice.value.split(':')[1]))}$`));
    }
  });

  it('«ما إعرابها؟» offers the noun or predicate of «كان», «إنّ» or «أنّ» only when the ayah has that word', () => {
    const verb = (key: string) => irabWordsAt(key).some(line => line.morph.split(' · ').some(part => part.startsWith('فعل') && part.includes('من الأفعال الناقصة')));
    const particle = (key: string, words: string[], letter: string) => words.some((word, at) => new RegExp(`^(?:[وفبل][\u064B-\u0652]*)?${letter}[\u064B-\u0652]*ن`).test(word)
      && corpusWords(key, at).some(i => irabWordsAt(key)[i].morph.includes('الحروف الناسخة')));
    for (const question of irabQuiz.questions(whole, 'medium', seeded(4))) {
      const offered = question.choices.map(choice => choice.labelArabic).join();
      if (offered.includes('كان')) expect(verb(question.ayahKey!), question.key).toBe(true);
      if (offered.includes('إن')) expect(particle(question.ayahKey!, question.quran!, 'إ'), question.key).toBe(true);
      if (offered.includes('أن')) expect(particle(question.ayahKey!, question.quran!, 'أ'), question.key).toBe(true);
    }
  });

  it('«ما إعرابها؟» never offers «تمييز» for the noun after a number («أَلۡفَ سَنَةٖ»), which is its تمييز too, nor calls an adverb of time an object («قُمِ ٱلَّيۡلَ»)', () => {
    const questions = irabQuiz.questions(whole, 'medium', seeded(6));
    const numbers = new Set(['ثلاث', 'ثلاثه', 'اربع', 'اربعه', 'خمس', 'خمسه', 'ست', 'سته', 'سبع', 'سبعه', 'ثمانيه', 'تسع', 'تسعه', 'بضع', 'مايه', 'الف', 'عشر']);
    const counted = questions.filter(question => numbers.has(stem(question.quran![question.marked![0] - 1] ?? '').replace(/^ب(?=ثلاث|خمس)|^ك(?=الف)/u, '')));
    expect(counted.map(question => question.ayahKey)).toEqual(expect.arrayContaining(['25:59', '12:42']));
    for (const question of counted) expect(question.choices.filter(choice => choice.value !== question.correctAnswer).map(choice => choice.labelArabic), question.key).not.toContain('تمييز');
    for (const key of ['21:20', '73:2']) expect(questions.some(question => question.ayahKey === key), key).toBe(false);
  });

  it('«ما إعرابها؟» never offers «فاعل» for the noun of «كان», which may be read as a complete verb, nor calls an adjective or a joined noun a مضاف إليه', () => {
    const questions = irabQuiz.questions(whole, 'medium', seeded(7));
    const nouns = questions.filter(question => question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic === 'اسم كان');
    expect(nouns.length).toBeGreaterThan(5);
    for (const question of nouns) expect(question.choices.map(choice => choice.labelArabic), question.key).not.toContain('فاعل');
    for (const key of ['9:16', '50:1']) expect(questions.some(question => question.ayahKey === key), key).toBe(false);
  });

  it('«ما إعرابها؟» never offers «مفعول مطلق» for the object of a verb of making, doing or saying («خَلَقَ ٱلۡإِنسَٰنَ»), which some grammarians call one', () => {
    const made = irabQuiz.questions(whole, 'medium', seeded(9)).filter(question => {
      const lines = irabWordsAt(question.ayahKey!);
      const head = lines[corpusWords(question.ayahKey!, question.marked![0])[0]].head;
      return question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic === 'مفعول به' && head !== null && /الجذر \((?:خلق|بدأ|نشأ|صنع|جعل|عمل|فعل|أتي|قول|فري|فطر|كسب)\)/.test(lines[head].morph);
    });
    expect(made.map(question => question.ayahKey)).toEqual(expect.arrayContaining(['55:14', '6:1', '11:38', '98:7', '22:77', '10:34', '13:12', '7:80', '3:78', '10:69', '30:30', '10:27']));
    for (const question of made) expect(question.choices.map(choice => choice.labelArabic), question.key).not.toContain('مفعول مطلق');
  });

  it('«ما إعرابها؟» never calls a word the subject of a passive verb', () => {
    for (const question of irabQuiz.questions(whole, 'medium', seeded(5))) {
      const right = question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic;
      const lines = irabWordsAt(question.ayahKey!);
      const head = lines[corpusWords(question.ayahKey!, question.marked![0])[0]].head;
      if (right === 'فاعل' && head !== null) expect(lines[head].morph, question.key).not.toContain('لم يُسمَّ فاعلُه');
    }
  });

  it('balagha, i\'rab and readings colour words of the ayah shown', () => {
    for (const kind of [balaghaQuiz, irabQuiz, qiraatQuiz]) {
      for (const question of kind.questions(whole, 'medium', seeded(3), 60)) {
        expect(question.marked!.length).toBeGreaterThan(0);
        expect(question.marked!.every(at => question.quran![at])).toBe(true);
      }
    }
  });

  it('«كيف يقرؤها؟» names every reader, never «الباقون»', () => {
    for (const question of qiraatQuiz.questions(whole, 'medium', seeded(4), 100)) {
      expect(question.quranChoices).toBe(true);
      expect(Object.values(question.whereOf!).join(' ')).not.toContain('الباقون');
    }
  });

  it('«كيف يقرؤها؟» asks only a reader whose riwayat all read one way', () => {
    for (const [key, at, reader] of data.qiraat) {
      const own = RIWAYAT.flatMap((riwaya, n) => (riwaya.reader === READERS[reader].id ? [n + 1] : []));
      const holding = qiraatOf(key)[at].readings.filter(reading => own.some(n => reading.rawis.includes(n)));
      expect(holding).toHaveLength(1);
      expect(own.every(n => holding[0].rawis.includes(n))).toBe(true);
    }
  });

  it('keeps to the scope', () => {
    for (const kind of [tafsirQuiz, balaghaQuiz, irabQuiz, qiraatQuiz, qiraatWhoQuiz]) {
      for (const question of kind.questions({ range: { from: 30, to: 30 }, filters: {} }, 'medium', seeded(5))) {
        expect(inJuzRange(question.ayahKey!, { from: 30, to: 30 }), question.key).toBe(true);
      }
    }
  });

  it('each looks its answer up in the reader\'s sheet of the ayah, the tafsir in al-Sa\'di on every offered ayah in the choices\' order', () => {
    for (const question of tafsirQuiz.questions(whole, 'medium', seeded(5), 60)) {
      expect(question.look).toEqual({ view: 'tafsir', keys: question.choices.map(choice => choice.value), mark: question.correctAnswer });
    }
    expect(new Set(tafsirQuiz.questions(whole, 'medium', seeded(6), 60).map(question => question.choices[0].value === question.correctAnswer)).size).toBe(2);
    for (const question of balaghaQuiz.questions(whole, 'medium', seeded(7), 20)) expect(question.look).toEqual({ view: 'balagha', key: question.ayahKey });
    for (const question of irabQuiz.questions(whole, 'medium', seeded(8), 20)) expect(question.look).toEqual({ view: 'irab', key: question.ayahKey, word: question.marked![0] });
    for (const question of qiraatQuiz.questions(whole, 'medium', seeded(9), 20)) expect(question.look).toEqual({ view: 'qiraat', key: question.ayahKey });
  });

});

describe('hiding the quotes', () => {
  it('writes the hidden quotes «…» and keeps the others', () => {
    const text = 'قال ﴿ٱلۡحَمۡدُ لِلَّهِ﴾ ثم ﴿رَبِّ ٱلۡعَٰلَمِينَ﴾.';
    expect(quotesOf(text)).toEqual(['ٱلۡحَمۡدُ لِلَّهِ', 'رَبِّ ٱلۡعَٰلَمِينَ']);
    expect(hideQuotes(text, [0])).toBe('قال «…» ثم ﴿رَبِّ ٱلۡعَٰلَمِينَ﴾.');
  });

  it('compares words without marks, «ال» or a joined و', () => {
    expect(stem('وَٱلۡكِتَٰبِ')).toBe('كتب');
    expect(stem('بِٱلۡحَقِّ')).toBe('');
    expect(stem('في')).toBe('');
  });

  it('«مَن يقرأ هكذا؟» names one reading of the coloured word and lists every way; the right reader reads it so, every wrong one wholly another way', () => {
    expect(qiraatWhoQuiz.count(whole)).toBeGreaterThan(0);
    for (const question of qiraatWhoQuiz.questions(whole, 'medium', seeded(5), 200)) {
      const { texts, asked: shown, key, at } = question.ways!;
      expect(key).toBe(question.ayahKey);
      const readings = qiraatOf(key!)[at!].readings;
      expect(texts).toEqual(readings.map(way => way.text.trim()));
      const [count, ask] = question.promptArabic.split('. ');
      expect(count).toMatch(readings.length === 2 ? /^تُقرأ بوجهين من طريقي الشاطبية والدرة$/ : /^تُقرأ ب\S+ أوجه من طريقي الشاطبية والدرة$/);
      expect(ask).toBe(`مَن يقرأ ﴿${texts[shown]}﴾؟`);
      const whole = wholeReaders(readings);
      for (const choice of question.choices) {
        const reads = whole.find(w => w.reader === Number(choice.value))?.reading;
        expect(reads === shown).toBe(choice.value === question.correctAnswer);
        expect(reads).toBeDefined();
      }
      expect(question.choices.length).toBeGreaterThanOrEqual(2);
      expect(question.choices.length).toBeLessThanOrEqual(4);
      expect(READERS[Number(question.correctAnswer)].name).toBe(question.choices.find(c => c.value === question.correctAnswer)!.labelArabic);
    }
  });

  it('«مَن يقرأ هكذا؟» never offers Hamza as wrong for a word read without its hamza, since he drops it when he stops', () => {
    const asked = qiraatWhoQuiz.questions(whole, 'medium', seeded(6)).filter(question => question.ways!.texts[question.ways!.asked].startsWith('فَسَل'));
    expect(asked.length).toBeGreaterThan(0);
    for (const question of asked) expect(question.choices.map(choice => choice.labelArabic)).not.toContain('حمزة');
  });

  it('never asks how \'Asim reads a word, nor offers him: the Hafs page shows his reading', () => {
    for (const question of qiraatQuiz.questions(whole, 'medium', seeded(2))) expect(question.promptArabic).not.toContain('عاصم');
    for (const question of qiraatWhoQuiz.questions(whole, 'medium', seeded(3))) expect(question.choices.map(choice => choice.labelArabic)).not.toContain('عاصم');
  });
});
