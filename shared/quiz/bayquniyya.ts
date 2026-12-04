import { num } from '../quran/arabicNumber';
import { BAYQUNIYYA } from '../hadith/bayquniyya';
import { halfChoices } from '../tajwid/questions';
import type { NumberedVerse } from '../tajwid/poem';
import type { ChoiceKind, ChoiceQuestion } from './choiceKinds';
import { shuffle, type Random } from './random';

export const BAYQUNIYYA_COMPLETE = 'BAYQUNIYYA_COMPLETE';
export const BAYQUNIYYA_COMPLETE_NAME = 'البيقونية: أكمل البيت';

const VERSES: NumberedVerse[] = BAYQUNIYYA.verses.map(({ n, halves: [first, second] }) => ({ number: n, first, second }));

export function bayquniyyaQuestions(random: Random): ChoiceQuestion[] {
  return VERSES.map(({ number, first, second }) => ({
    key: `bayquniyya:complete:${number}`,
    family: BAYQUNIYYA_COMPLETE,
    promptArabic: `أَكْمِلِ الْبَيْتَ: ${first} …`,
    choices: halfChoices(VERSES, second, number, 'second', number, random),
    correctAnswer: second,
    note: { label: `البيت ${num(number)}`, text: `${first} ۞ ${second}` },
    sources: [{ book: BAYQUNIYYA.title, author: BAYQUNIYYA.author, at: `البيت ${num(number)}`, edition: BAYQUNIYYA.edition }],
    look: { view: 'bayquniyya', mark: number },
    evidence: { claimKeys: [] },
  }));
}

export const bayquniyyaComplete: ChoiceKind = {
  id: BAYQUNIYYA_COMPLETE,
  name: BAYQUNIYYA_COMPLETE_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(bayquniyyaQuestions(random), random).slice(0, limit),
  count: () => VERSES.length,
};
