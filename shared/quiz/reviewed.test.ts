import { describe, expect, it } from 'vitest';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { branchQuestions } from './branchQuestions';
import { compareQuestions, compareQuiz } from './compareQuiz';
import { REVIEWED, printOf } from './reviewed';
import { quizTrees } from './treeScope';

const ayat = corpus.ayat as BranchAyah[];
const read = (questions: { key: string; print: string }[]) => questions.map(({ key, print }) => ({ key, print }));
const treeText = (range: Parameters<typeof quizTrees>[0] = null) => branchQuestions(ayat, range, quizTrees(range)).map(question => ({ key: question.key.replace('AYAH_BRANCH:', ''), print: printOf(question) }));

describe('reviewed questions', () => {
  it('asks every mutashabihat question exactly as its readers saw it, and no other', () => {
    expect(treeText()).toEqual(read(REVIEWED.BRANCHES));
  });

  it('asks them unchanged in one juz, and only when all their ayat are in it', () => {
    const juz = treeText({ from: 30, to: 30 });
    const whole = read(REVIEWED.BRANCHES);
    expect(juz.length).toBeGreaterThan(0);
    for (const question of juz) expect(whole).toContainEqual(question);
  });

  it('asks every comparison exactly as its readers saw it, and no other', () => {
    const built = new Map(compareQuestions().map(({ key, question }) => [key, { key, print: printOf(question) }]));
    expect(REVIEWED.COMPARE.map(({ key }) => built.get(key))).toEqual(read(REVIEWED.COMPARE));
    const cards = new Set(REVIEWED.COMPARE.map(({ key }) => key.split(' ').slice(0, 2).sort().join()));
    const asked = compareQuiz.questions({ range: null, filters: {} }, 'medium', () => 0);
    expect(new Set(asked.map(question => [question.compare!.shown.key, question.compare!.asked.key].sort().join()))).toEqual(cards);
  });

  it('leaves out two ayat a book says are not alike: al-Ahzab 28 and 59', () => {
    expect(REVIEWED.BRANCHES.some(({ key }) => key === '33:28 33:59')).toBe(false);
  });
});
