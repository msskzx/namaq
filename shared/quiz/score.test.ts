import { describe, expect, it } from 'vitest';
import { branchesCorrect, emptyBranchAnswers } from './score';

const tree = {
  words: ['يَطُوفُ', 'عَلَيْهِمْ'], ayat: [], children: [
    { words: ['غِلْمَانٌ', 'لَهُمْ'], ayat: ['52:24'], children: [] },
    { words: ['وِلْدَانٌ', 'مُخَلَّدُونَ'], ayat: [], children: [
      { words: ['بِأَكْوَابٍ'], ayat: ['56:17'], children: [] },
      { words: ['إِذَا', 'رَأَيْتَهُمْ'], ayat: ['76:19'], children: [] },
    ] },
  ],
};
const question = { tree, phrase: 'يطوف عليهم', branches: [{ words: [], ayat: [{ key: '52:24', page: 524, words: [] }, { key: '56:17', page: 535, words: [] }, { key: '76:19', page: 579, words: [] }] }] };
const typed = ['غلمان لهم', 'ولدان مخلدون', 'بأكواب', 'إذا رأيتهم'];

describe('branchesCorrect', () => {
  it('requires intermediate nodes and every leaf, with every word in each node', () => {
    expect(emptyBranchAnswers(question)).toEqual(['', '', '', '']);
    expect(branchesCorrect(question, typed)).toBe(true);
    expect(branchesCorrect(question, ['غلمان لهم', 'ولدان مخلدون'])).toBe(false);
    expect(branchesCorrect(question, ['', ...typed.slice(1)])).toBe(false);
    expect(branchesCorrect(question, [typed[0], typed[1], '', typed[3]])).toBe(false);
    expect(branchesCorrect(question, ['غلمان', ...typed.slice(1)])).toBe(false);
    expect(branchesCorrect(question, [])).toBe(false);
    expect(branchesCorrect(question, [...typed, 'extra'])).toBe(false);
  });
  it('grades each leaf against its own ayah, so swapped sibling answers are wrong (owner, 2026-12-05)', () => {
    expect(branchesCorrect(question, typed)).toBe(true);
    expect(branchesCorrect(question, [typed[0], typed[1], typed[3], typed[2]])).toBe(false);
  });
});
