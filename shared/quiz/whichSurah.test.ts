import { describe, expect, it } from 'vitest';
import { whichSurah } from './whichSurah';
import { shuffle } from './random';
import { SURAHS } from '../quran/words';

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const whole = { range: null, filters: {} };

describe('which surah', () => {
  it('leaves out ayat too short or found word for word in another surah', () => {
    const keys = new Set(whichSurah.questions(whole, 'medium', seeded(1)).map(question => question.ayahKey));
    expect(keys.has('1:1')).toBe(false);
    expect(keys.has('2:1')).toBe(false);
    expect(keys.has('20:1')).toBe(false);
    expect(keys.has('2:34')).toBe(true);
    expect(keys.has('55:13')).toBe(true);
    expect(whichSurah.count(whole)).toBe(keys.size);
  });

  it('offers four surahs, the right one among them', () => {
    for (const question of whichSurah.questions(whole, 'easy', seeded(2), 50)) {
      expect(question.choices).toHaveLength(4);
      expect(new Set(question.choices.map(choice => choice.value)).size).toBe(4);
      expect(question.choices.map(choice => choice.value)).toContain(question.correctAnswer);
      expect(question.correctAnswer).toBe(question.ayahKey!.split(':')[0]);
    }
  });

  it('never offers a surah that says the whole ayah too, inside a longer one (31:2 opens 10:1) or across two (11:39 in 39:39 and 40)', () => {
    const heldIn: [string, number][] = [['31:2', 10], ['37:182', 6], ['3:2', 2], ['20:116', 2], ['7:78', 29], ['77:18', 37], ['11:39', 39]];
    for (const [key, surah] of heldIn) {
      const [own] = key.split(':');
      for (const surahs of [`${own},${surah}`, `${own},${surah},50,51,52`]) {
        const question = whichSurah.questions({ range: null, filters: { surahs } }, 'medium', seeded(6)).find(each => each.ayahKey === key)!;
        expect(question.choices).toHaveLength(4);
        expect(question.choices.map(choice => choice.value), key).not.toContain(String(surah));
      }
    }
  });

  it('asks close look-alikes when hard and offers the look-alike surah', () => {
    const hard = whichSurah.questions(whole, 'hard', seeded(3), 30);
    for (const question of hard) expect(Object.keys(question.alike ?? {}).length).toBeGreaterThan(0);
    const adam = whichSurah.questions({ range: null, filters: { surahs: '2,17,20,7' } }, 'hard', seeded(4)).find(question => question.ayahKey === '2:34')!;
    expect(adam.choices.map(choice => choice.labelArabic)).toEqual(expect.arrayContaining(['البَقَرَةْ', 'الإِسْرَاءْ', 'طه']));
    expect(adam.alike?.['17'].key).toBe('17:61');
  });

  it('asks only the range, and offers only its surahs when it has enough (owner, 2026-11-19)', () => {
    const picked = ['36', '37', '38', '39'];
    const scope = { range: null, filters: { surahs: picked.join(',') } };
    const questions = whichSurah.questions(scope, 'medium', seeded(5));
    expect(questions.length).toBeGreaterThan(0);
    for (const question of questions) {
      expect(picked).toContain(question.ayahKey!.split(':')[0]);
      for (const choice of question.choices) expect(picked).toContain(choice.value);
    }
    expect(whichSurah.count(scope)).toBe(questions.length);
    expect(whichSurah.count({ range: null, filters: { surahs: '36' } })).toBe(0);
  });

  it('still asks a range of too few surahs, filling the choices with the surahs nearest it (owner, 2026-11-20)', () => {
    for (const range of [[36, 37], [1, 2], [113, 114], [36, 37, 38], [2, 100]]) {
      const gap = (n: number) => Math.min(...range.map(r => Math.abs(r - n)));
      for (const difficulty of ['easy', 'medium', 'hard'] as const) {
        const questions = whichSurah.questions({ range: null, filters: { surahs: range.join(',') } }, difficulty, seeded(10));
        expect(questions.length).toBeGreaterThan(0);
        for (const question of questions) {
          const values = question.choices.map(choice => Number(choice.value));
          expect(new Set(values).size).toBe(values.length);
          const inside = values.filter(n => range.includes(n));
          expect(inside).toHaveLength(Math.min(range.length, values.length));
          const leftOut = Array.from({ length: SURAHS }, (_, i) => i + 1).filter(n => !values.includes(n));
          for (const n of values.filter(n => !range.includes(n))) expect(leftOut.every(other => range.includes(other) || gap(other) >= gap(n))).toBe(true);
        }
      }
    }
  });

  it('never asks an ayah that says its own surah\'s name («هودًا» in Hud, «فتحًا» in al-Fath)', () => {
    const asked = new Set(whichSurah.questions(whole, 'medium', seeded(9)).map(question => question.ayahKey));
    for (const key of ['11:50', '48:1', '98:1', '12:4']) expect(asked.has(key)).toBe(false);
    expect(asked.has('11:1')).toBe(true);
  });

  it('offers the look-alikes\' surahs when medium, then neighbours that do not give the answer away', () => {
    const medium = whichSurah.questions(whole, 'medium', seeded(8));
    const places = new Set<number>();
    for (const question of medium) {
      const values = question.choices.map(choice => Number(choice.value));
      const lookAlikes = Object.keys(question.alike ?? {}).map(Number);
      const anchors = [Number(question.correctAnswer), ...lookAlikes];
      if (!lookAlikes.length) {
        expect(Math.max(...values) - Math.min(...values)).toBe(3);
        places.add([...values].sort((x, y) => x - y).indexOf(Number(question.correctAnswer)));
      }
      if (lookAlikes.length) for (const value of values) expect(anchors.includes(value) || anchors.some(anchor => Math.abs(anchor - value) <= 4)).toBe(true);
    }
    expect([...places].sort()).toEqual([0, 1, 2, 3]);
    const adam = medium.find(question => question.ayahKey === '2:34')!;
    expect(Object.keys(adam.alike ?? {})).toHaveLength(3);
    expect(adam.choices.map(choice => choice.labelArabic)).toEqual(expect.arrayContaining(['البَقَرَةْ', 'الإِسْرَاءْ', 'طه']));
  });

  it('offers far surahs when easy', () => {
    const [easy] = shuffle(whichSurah.questions(whole, 'easy', seeded(6)).filter(question => question.correctAnswer === '50'), seeded(7));
    expect(easy.choices.filter(choice => choice.value !== '50').every(choice => Math.abs(Number(choice.value) - 50) > 10)).toBe(true);
  });
});
