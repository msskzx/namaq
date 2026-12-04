import { describe, expect, it } from 'vitest';
import { bookText } from '../bookText';
import { BAYQUNIYYA, HADITH_TERMS, halfPassages, termsMatching, termsOfVerse, versesMatching } from './bayquniyya';
import { bayquniyyaQuestions } from '../quiz/bayquniyya';
import { givesAway } from '../quiz/giveaway';

describe('منظومة البيقوني as al-Qasim printed it (owner, 2026-12-04)', () => {
  it('keeps every verse the poem counts for itself, «فوق الثلاثين بأربع»', () => {
    expect(BAYQUNIYYA.verses.map(verse => verse.n)).toEqual([...Array(34).keys()].map(i => i + 1));
  });

  it('draws each verse through Preserved as its two printed halves, nothing cut or added', () => {
    for (const verse of BAYQUNIYYA.verses) expect(halfPassages(verse).map(half => bookText(half.text))).toEqual(verse.halves);
  });

  it('gives every verse between the opening and the closing a term card, and no term a verse outside the poem', () => {
    const inner = BAYQUNIYYA.verses.slice(2, -2);
    expect(inner.filter(verse => !termsOfVerse(verse.n).length).map(verse => verse.n)).toEqual([]);
    for (const term of HADITH_TERMS) expect(term.verses.every(n => n >= 3 && n <= BAYQUNIYYA.verses.length - 2), term.name).toBe(true);
  });

  it('finds a verse by its words whatever the marks, alif al-wasl «ٱ» included', () => {
    expect(versesMatching('اقسام الحديث').map(verse => verse.n)).toEqual([2]);
    expect(termsMatching('معضل').map(term => term.name)).toContain('المعضل');
  });
});

describe('«البيقونية: أكمل البيت»', () => {
  const questions = bayquniyyaQuestions(() => 0.5);
  it('asks every verse once, its right half among real halves of the poem, and gives nothing away', () => {
    expect(questions.length).toBe(BAYQUNIYYA.verses.length);
    const halves = new Set(BAYQUNIYYA.verses.map(verse => verse.halves[1]));
    for (const question of questions) {
      expect(question.choices.every(choice => halves.has(choice.value)), question.key).toBe(true);
      expect(new Set(question.choices.map(choice => choice.value)).size, question.key).toBe(question.choices.length);
      expect(givesAway(question), question.key).toBeNull();
    }
  });
});
