import { describe, expect, it } from 'vitest';
import { choiceKind } from './kinds';
import { entriesOf, findQuestions, kindCounts, kindQuestions, questionWords, rightLabels, searchedKinds, type QuestionEntry } from './questionSearch';
import { RECITE_SNIPPET } from './choiceKinds';

const kunya = choiceKind('TARAJIM_KUNYA')!;

describe('question search', () => {
  it('finds a question by the words of its right answer', () => {
    const entries = entriesOf(kunya);
    const question = kindQuestions(kunya)[0];
    const answer = rightLabels(question)[0];
    const found = findQuestions(entries, answer);
    expect(found.some(entry => entry.at === 0)).toBe(true);
  });

  it('opens the same question again from its place in the list', () => {
    expect(kindQuestions(kunya)).toBe(kindQuestions(kunya));
    expect(questionWords(kindQuestions(kunya)[3])).toBe(entriesOf(kunya)[3].words);
  });

  it('needs every typed word, and ignores vowel marks', () => {
    const entries: QuestionEntry[] = [
      { kind: 'A', at: 0, words: 'ما صله صفيه بنت عبد المطلب بالزبير' },
      { kind: 'A', at: 1, words: 'ما صله صفيه بنت حيي' },
    ];
    expect(findQuestions(entries, 'صَفِيَّة الزبير').map(entry => entry.at)).toEqual([0]);
    expect(findQuestions(entries, '   ')).toEqual([]);
  });

  it('lists each kind once with its count, most first', () => {
    const entries: QuestionEntry[] = [{ kind: 'A', at: 0, words: 'x' }, { kind: 'B', at: 0, words: 'x' }, { kind: 'B', at: 1, words: 'y' }];
    expect(kindCounts(entries)).toEqual([{ kind: 'B', count: 2 }, { kind: 'A', count: 1 }]);
  });

  it('leaves out recitation questions, which have no words to search', () => {
    expect(searchedKinds(() => true).some(kind => kind.id === RECITE_SNIPPET)).toBe(false);
  });
});
