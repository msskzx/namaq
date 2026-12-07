import { describe, expect, it } from 'vitest';
import { surahOrderQuiz } from './surahOrderQuiz';
import { seededRandom } from './feedQuiz';
import { PICKS } from './choiceKinds';
import { questionPoints } from './score';
import { inJuzRange } from '../quran/juz';

const ALL = { range: null, filters: {} };
const surahs = (question: { choices: { value: string }[] }) => question.choices.map(choice => Number(choice.value));

describe('«رتّب السور»', () => {
  it('asks different surahs, four outside the whole-juz questions, never already in order, and the answer is the mushaf\'s order', () => {
    for (const question of surahOrderQuiz.questions({ range: null, filters: { apart: '1' } }, 'medium', seededRandom(3))) {
      const shown = surahs(question);
      const sorted = [...shown].sort((a, b) => a - b);
      expect(new Set(shown).size).toBe(question.promptArabic.startsWith('رتّب سور الجزء') ? shown.length : 4);
      expect(shown).not.toEqual(sorted);
      expect(question.order).toEqual(sorted.map(String));
      expect(question.correctAnswer).toBe(sorted.join(PICKS));
    }
  });

  it('asks surahs that follow each other by default, and surahs from anywhere in the range when asked apart (owner, 2026-11-20)', () => {
    const neighbours = surahOrderQuiz.questions(ALL, 'medium', seededRandom(4));
    for (const question of neighbours) {
      const order = question.order!.map(Number);
      expect(order.every((n, i) => i === 0 || n === order[i - 1] + 1)).toBe(true);
    }
    const apart = surahOrderQuiz.questions({ range: null, filters: { apart: '1' } }, 'medium', seededRandom(4));
    expect(apart.some(question => question.order!.map(Number).some((n, i, all) => i > 0 && n !== all[i - 1] + 1))).toBe(true);
  });

  it('asks only the surahs of the chosen part of the Quran', () => {
    const juz30 = { range: { from: 30, to: 30 } };
    for (const filters of [{}, { apart: '1' }]) for (const question of surahOrderQuiz.questions({ ...juz30, filters }, 'medium', seededRandom(2)))
      for (const n of surahs(question)) expect(inJuzRange(`${n}:1`, juz30.range) || inJuzRange(`${n}:2`, juz30.range)).toBe(true);
  });

  it('fills a part of fewer than four surahs with the surahs just outside it, and asks nothing of one surah', () => {
    const juz1 = surahOrderQuiz.questions({ range: { from: 1, to: 1 }, filters: {} }, 'medium', seededRandom(1));
    expect(juz1.length).toBeGreaterThan(0);
    for (const question of juz1) expect(question.order).toEqual(['1', '2', '3', '4']);
    expect(surahOrderQuiz.questions({ range: null, filters: { surahs: '2' } }, 'medium', seededRandom(1))).toEqual([]);
  });

  it('gives each surah put in its right place its share (owner: partial answers accepted)', () => {
    const question = { order: ['82', '85', '86', '88'] };
    expect(questionPoints(question, ['82', '85', '86', '88'].join(PICKS))).toEqual({ earned: 4, total: 4 });
    expect(questionPoints(question, ['82', '86', '85', '88'].join(PICKS))).toEqual({ earned: 2, total: 4 });
    expect(questionPoints(question, undefined)).toEqual({ earned: 0, total: 4 });
  });
});

describe('«رتّب السور» with whole juz (owner, 2026-12-07: one ordering kind)', () => {
  const questions = surahOrderQuiz.questions(ALL, 'medium', seededRandom(5));
  const juzOrder = (n: string) => questions.find(question => question.promptArabic === `رتّب سور الجزء ${n}`);

  it('asks every surah of each juz that holds three or more, a surah over two juz under both', () => {
    expect(juzOrder('٣٠')!.order).toEqual(Array.from({ length: 37 }, (_, i) => String(78 + i)));
    expect(juzOrder('٢٦')!.order).toContain('51');
    expect(juzOrder('٢٧')!.order).toContain('51');
  });

  it('asks no juz of one or two surahs, a coin toss rather than an order', () => {
    expect(juzOrder('٢')).toBeUndefined();
    expect(juzOrder('٩')).toBeUndefined();
    expect(questions.every(question => question.order!.length > 2)).toBe(true);
  });

  it('never asks the same surahs twice, as a juz and as a run', () => {
    const sets = questions.map(question => [...question.order!].sort((a, b) => Number(a) - Number(b)).join(','));
    expect(new Set(sets).size).toBe(sets.length);
  });

  it('asks the home card at most six surahs that follow each other', () => {
    for (const question of surahOrderQuiz.questions({ range: null, filters: { run: '1' } }, 'medium', seededRandom(6), 40)) {
      const order = question.order!.map(Number);
      expect(order.length).toBeLessThanOrEqual(6);
      expect(order.every((n, i) => i === 0 || n === order[i - 1] + 1)).toBe(true);
    }
  });

  it('gives each surah in its box its share and nothing for a box left empty', () => {
    const question = juzOrder('٣٠')!;
    const [a, b, ...rest] = question.order!;
    expect(questionPoints(question, [b, a, ...rest].join(PICKS))).toEqual({ earned: 35, total: 37 });
    expect(questionPoints(question, ['', '', ...rest].join(PICKS))).toEqual({ earned: 35, total: 37 });
  });
});
