import { num } from '../quran/arabicNumber';
import { BAYQUNIYYA, termsOfVerse } from '../hadith/bayquniyya';
import { halfChoices, rhyme } from '../tajwid/questions';
import type { NumberedVerse } from '../tajwid/poem';
import type { ChoiceKind, ChoiceQuestion } from './choiceKinds';
import { shuffle, type Random } from './random';

export const BAYQUNIYYA_COMPLETE = 'BAYQUNIYYA_COMPLETE';
export const BAYQUNIYYA_COMPLETE_NAME = 'البيقونية: أكمل البيت';

const VERSES: NumberedVerse[] = BAYQUNIYYA.verses.map(({ n, halves: [first, second] }) => ({ number: n, first, second }));
export const CHOICE_POOL = VERSES.filter(verse => !/[«»]/.test(verse.second));
const rhymesOf = (verse: NumberedVerse) => CHOICE_POOL.filter(other => other.number !== verse.number && rhyme(other.second) === rhyme(verse.second));
export const ASKED = VERSES.filter(verse => termsOfVerse(verse.number).length && rhymesOf(verse).length >= 3);

export function bayquniyyaQuestions(random: Random): ChoiceQuestion[] {
  return ASKED.map(({ number, first, second }) => ({
    key: `bayquniyya:complete:${number}`,
    family: BAYQUNIYYA_COMPLETE,
    promptArabic: `أَكْمِلِ الْبَيْتَ: ${first} …`,
    choices: halfChoices(CHOICE_POOL, second, number, 'second', number, random),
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
  count: () => ASKED.length,
};
