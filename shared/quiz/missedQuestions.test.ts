// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { answeredQuestion, dueQuestions, readMissed } from './missedQuestions';

const DAY = 86_400_000;

describe('missed feed questions', () => {
  beforeEach(() => localStorage.clear());

  const dueKeys = (now: number) => dueQuestions(readMissed(), now).map(({ kind, seed }) => `${kind}:${seed}`);

  it('brings a missed question back the next day, then after longer rests while it is answered right, then lets it go', () => {
    let now = 1_000_000;
    const rests: number[] = [];
    answeredQuestion('TAFSIR', 7, false, now);
    while (readMissed()['TAFSIR:7']) {
      const due = readMissed()['TAFSIR:7'].due;
      expect(dueKeys(due - 1)).toEqual([]);
      expect(dueKeys(due)).toEqual(['TAFSIR:7']);
      rests.push((due - now) / DAY);
      now = due;
      answeredQuestion('TAFSIR', 7, true, now);
    }
    expect(rests).toEqual([1, 3, 7, 30]);
  });

  it('starts the rests again when the question is missed again', () => {
    answeredQuestion('TAFSIR', 7, false, 0);
    answeredQuestion('TAFSIR', 7, true, DAY);
    answeredQuestion('TAFSIR', 7, false, 4 * DAY);
    expect(readMissed()['TAFSIR:7']).toMatchObject({ step: 1, due: 5 * DAY });
  });

  it('does not count a right answer before the question is due, nor one to a question never missed', () => {
    answeredQuestion('SIRA', 3, false, 0);
    const before = readMissed();
    answeredQuestion('SIRA', 3, true, 1000);
    answeredQuestion('IRAB', 1, true, DAY);
    expect(readMissed()).toEqual(before);
  });

  it('gives the question due longest first', () => {
    answeredQuestion('SIRA', 9, false, DAY);
    answeredQuestion('TAFSIR', 3, false, 0);
    expect(dueKeys(10 * DAY)).toEqual(['TAFSIR:3', 'SIRA:9']);
  });

  it('reads a broken store as empty', () => {
    localStorage.setItem('missed-questions', '{oops');
    expect(readMissed()).toEqual({});
  });
});
