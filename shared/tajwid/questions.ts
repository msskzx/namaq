import { num } from '../quran/arabicNumber';
import { GOES_ON, type ChoiceQuestion } from '../quiz/choiceKinds';
import type { QuizSource } from '../quiz/sources';
import { fixedOrder, shuffle, type Random } from '../quiz/random';
import { numberVerses, type NumberedVerse, type Poem } from './poem';
import poemData from './tuhfat-al-atfal.json';
import { TUHFA_JOIN, tuhfaHalves, tuhfaPieces } from './tuhfaText';

export const TUHFA_COMPLETE = 'TUHFA_COMPLETE';
export const TUHFA_NEXT = 'TUHFA_NEXT';
export const TUHFA_RULE = 'TUHFA_RULE';

export const verses: NumberedVerse[] = numberVerses(poemData as Poem).flatMap(chapter => chapter.verses);
const verse = (number: number) => verses[number - 1];
const whole = (number: number) => `${verse(number).first}${TUHFA_JOIN}${verse(number).second}`;
const noteOf = (number: number) => ({ label: `البيت ${num(number)}`, text: whole(number) });
const sourcesOf = (number: number): QuizSource[] => [{ book: 'تحفة الأطفال', author: 'سليمان الجمزوري', at: `البيت ${num(number)}` }];

export const NOON_RULES = [
  { rule: 'الْإِظْهَارُ', letters: 'ءهعحغخ', verse: 8 },
  { rule: 'إِدْغَامٌ بِغُنَّةٍ', letters: 'ينمو', verse: 10 },
  { rule: 'إِدْغَامٌ بِغَيْرِ غُنَّةٍ', letters: 'لر', verse: 12 },
  { rule: 'الْإِقْلَابُ', letters: 'ب', verse: 13 },
  { rule: 'الْإِخْفَاءُ', letters: 'صذثكجشقسدطزفتضظ', verse: 16 },
] as const;
export const MEEM_RULES = [
  { rule: 'الْإِخْفَاءُ الشَّفْوِيُّ', letters: 'ب', verse: 20 },
  { rule: 'إِدْغَامٌ صَغِيرٌ', letters: 'م', verse: 21 },
  { rule: 'الْإِظْهَارُ الشَّفْوِيُّ', letters: 'ءتثجحخدذرزسشصضطظعغفقكلنهوي', verse: 22 },
] as const;
export const LAM_RULES = [
  { rule: 'إِظْهَارٌ، وَاللَّامُ قَمْرِيَّةٌ', letters: 'ءبغحجكوخفعقيمه', verse: 25 },
  { rule: 'إِدْغَامٌ، وَاللَّامُ شَمْسِيَّةٌ', letters: 'طثصرتضذندسظزشل', verse: 27 },
] as const;

type Rules = readonly { rule: string; letters: string; verse: number }[];

export const rhyme = (text: string) => {
  const bare = text.replace(/[ً-ْٰ«»]/g, '').trim();
  return (bare.length > 1 ? bare.replace(/[اىوي]$/, '') : bare).slice(-1);
};

export function halfChoices(poem: readonly NumberedVerse[], right: string, near: number, half: 'first' | 'second', shown: number, random: Random) {
  const pool = poem.filter(item => item[half] !== right && item.number !== shown);
  const inOrder = (from: NumberedVerse[]) => fixedOrder(from, `${half}:${shown}`, item => item[half]);
  const rhyming = inOrder(pool.filter(item => rhyme(item[half]) === rhyme(right)));
  const nearest = inOrder([...pool].sort((a, b) => Math.abs(a.number - near) - Math.abs(b.number - near)).slice(0, 6));
  const wrong = [...new Set([...rhyming, ...nearest].map(item => item[half]))].slice(0, 3);
  return shuffle([right, ...wrong], random).map(text => ({ value: text, labelArabic: text }));
}

export function completeQuestions(random: Random): ChoiceQuestion[] {
  return verses.map(verse => ({ ...verse, opening: tuhfaHalves(verse)[0] })).map(({ number, first, second, opening }) => ({
    key: `tuhfa:complete:${number}`,
    family: TUHFA_COMPLETE,
    promptArabic: `${first}${GOES_ON}`,
    promptWords: [{ words: opening }, { mark: GOES_ON }],
    choices: halfChoices(verses, second, number, 'second', number, random),
    correctAnswer: second,
    note: noteOf(number),
    sources: sourcesOf(number),
    look: { view: 'tuhfa', mark: number },
    evidence: { claimKeys: [] },
  }));
}

export function nextQuestions(random: Random): ChoiceQuestion[] {
  return verses.slice(0, -1).map(({ number }) => ({
    key: `tuhfa:next:${number}`,
    family: TUHFA_NEXT,
    promptArabic: 'مَا الْبَيْتُ الَّذِي بَعْدَهُ؟',
    passage: whole(number),
    passageWords: tuhfaPieces(verse(number)),
    choices: halfChoices(verses, verse(number + 1).first, number + 1, 'first', number, random),
    correctAnswer: verse(number + 1).first,
    note: noteOf(number + 1),
    sources: sourcesOf(number + 1),
    look: { view: 'tuhfa', mark: number + 1 },
    evidence: { claimKeys: [] },
  }));
}

function letterQuestions(name: string, rules: Rules, prompt: (letter: string) => string, random: Random): ChoiceQuestion[] {
  return rules.flatMap(({ rule, letters, verse: number }) => [...letters].map(letter => {
    const others = fixedOrder(rules.filter(item => item.rule !== rule), `${name}:${letter}`, item => item.rule).slice(0, 3).map(item => item.rule);
    return {
      key: `tuhfa:${name}:${letter}`,
      family: TUHFA_RULE,
      promptArabic: prompt(letter),
      choices: shuffle([rule, ...others], random).map(text => ({ value: text, labelArabic: text })),
      correctAnswer: rule,
      note: noteOf(number),
      sources: sourcesOf(number),
      look: { view: 'tuhfa', mark: number },
      evidence: { claimKeys: [] },
    };
  }));
}

const shown = (letter: string) => (letter === 'ء' ? 'الْهَمْزَةُ' : `«${letter}»`);

export function ruleQuestions(random: Random): ChoiceQuestion[] {
  return [
    ...letterQuestions('noon', NOON_RULES, letter => `نُونٌ سَاكِنَةٌ أَوْ تَنْوِينٌ فِي آخِرِ كَلِمَةٍ، وَأَوَّلُ الَّتِي بَعْدَهَا ${shown(letter)}: مَا حُكْمُهَا؟`, random),
    ...letterQuestions('meem', MEEM_RULES, letter => `مِيمٌ سَاكِنَةٌ بَعْدَهَا ${shown(letter)}: مَا حُكْمُهَا؟`, random),
    ...letterQuestions('lam', LAM_RULES, letter => `لَامُ «أَلْ» قَبْلَ ${shown(letter)}: مَا حُكْمُهَا؟`, random),
  ];
}
