import { describe, expect, it } from 'vitest';
import { bookText } from '../bookText';
import { BAYQUNIYYA, FEED_TERMS, HADITH_TERMS, termsSharingVerses, halfPassages, termsMatching, termsOfVerse, versesMatching } from './bayquniyya';
import { ASKED, bayquniyyaQuestions, rhymesOf } from '../quiz/bayquniyya';
import { rhyme } from '../tajwid/questions';

describe('منظومة البيقوني as al-Qasim printed it (owner, 2026-12-04)', () => {
  it('keeps every verse the poem counts for itself, «فوق الثلاثين بأربع»', () => {
    const counted = 30 + 4;
    expect(BAYQUNIYYA.verses.map(verse => verse.n)).toEqual([...Array(counted).keys()].map(i => i + 1));
  });

  it('ships the letters without the editor\'s vowels until the publisher permits them in writing (owner, 2026-12-31)', () => {
    expect(BAYQUNIYYA.verses.filter(verse => /[\p{M}ٱ]/u.test(verse.halves.join(' '))).map(verse => verse.n)).toEqual([]);
  });

  it('draws each verse through Preserved as its two printed halves, nothing cut or added', () => {
    for (const verse of BAYQUNIYYA.verses) expect(halfPassages(verse).map(half => bookText(half.text))).toEqual(verse.halves);
  });

  it('gives every verse between the opening and the closing a term card, and none to the opening or closing two', () => {
    const [opening, closing] = [BAYQUNIYYA.verses.slice(0, 2), BAYQUNIYYA.verses.slice(-2)];
    const inner = BAYQUNIYYA.verses.slice(opening.length, -closing.length);
    expect(inner.filter(verse => !termsOfVerse(verse.n).length).map(verse => verse.n)).toEqual([]);
    expect([...opening, ...closing].filter(verse => termsOfVerse(verse.n).length).map(verse => verse.n)).toEqual([]);
    expect(HADITH_TERMS.flatMap(term => term.verses).every(n => inner.some(verse => verse.n === n))).toBe(true);
  });

  it('finds a verse by its words whatever the marks, alif al-wasl «ٱ» included', () => {
    expect(versesMatching('اقسام الحديث').map(verse => verse.n)).toEqual([2]);
    expect(termsMatching('معضل').map(term => term.name)).toContain('المعضل');
  });
});

describe('«البيقونية: أكمل البيت»', () => {
  const questions = bayquniyyaQuestions(() => 0.5);
  it('asks each verse once, shown as the poem writes it with no words of ours before it, and its right half among real halves of the poem', () => {
    expect(questions.length).toBeGreaterThan(0);
    expect(new Set(questions.map(question => question.key)).size).toBe(ASKED.length);
    const halves = new Set(BAYQUNIYYA.verses.map(verse => verse.halves[1]));
    for (const question of questions) {
      expect(question.choices.every(choice => halves.has(choice.value)), question.key).toBe(true);
      expect(new Set(question.choices.map(choice => choice.value)).size, question.key).toBe(question.choices.length);
      expect(question.promptArabic, question.key).toBe(`${ASKED.find(verse => verse.second === question.correctAnswer)!.first} …`);
    }
  });

  it('asks every verse that teaches a term, its wrong halves rhyming with the right one as far as the poem has them (owner, 2026-12-05: a quiz is for learning)', () => {
    expect(ASKED.every(verse => termsOfVerse(verse.number).length)).toBe(true);
    expect(BAYQUNIYYA.verses.filter(verse => termsOfVerse(verse.n).length).length).toBe(ASKED.length);
    for (const question of questions) {
      const verse = ASKED.find(each => each.second === question.correctAnswer)!;
      const rhyming = question.choices.filter(choice => choice.value !== question.correctAnswer && rhyme(choice.value) === rhyme(question.correctAnswer)).length;
      expect(rhyming, question.key).toBe(Math.min(rhymesOf(verse).length, question.choices.length - 1));
    }
  });

  it('never offers the half that names the poem, which the quiz\'s own name would point to', () => {
    for (const question of questions) expect(question.choices.some(choice => /«/.test(choice.value)), question.key).toBe(false);
  });
});

describe('«من مصطلح الحديث» feed cards (owner 2026-12-13: the same verses never come twice in one day)', () => {
  it('gives terms that share their verses one card, and every term a card', () => {
    const shown = FEED_TERMS.map(term => term.verses.join(' '));
    expect(new Set(shown).size).toBe(shown.length);
    expect(FEED_TERMS.length).toBeLessThan(HADITH_TERMS.length);
    expect(new Set(FEED_TERMS.flatMap(term => termsSharingVerses(term)))).toEqual(new Set(HADITH_TERMS));
  });
});
