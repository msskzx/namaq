import { yearsName } from './yearsName';
import { rangeName } from '../stories/story';
import { SURAH_NAMES } from '../quran/surahNames';
import { momentPiece } from '../hadith/reportText';
import type { BookPiece } from '../bookText';
import { shuffle, type Random } from './random';
import { GOES_ON, type ChoiceQuestion, type QuizLook } from './choiceKinds';
import { uniqueSources, type QuizSource } from './sources';
import { storyNamed } from './quoted';

export const SIRA = 'SIRA';
const CHOICES = 4;

function siraChoice(key: string, promptArabic: string, right: string, wrong: string[], sources: QuizSource[], look: QuizLook, random: Random): ChoiceQuestion | null {
  const others = [...new Set(wrong.filter(label => label !== right))];
  if (others.length < CHOICES - 1) return null;
  const choices = shuffle([right, ...shuffle(others, random).slice(0, CHOICES - 1)], random);
  return {
    key: `${SIRA}:${key}`,
    family: SIRA,
    promptArabic,
    choices: choices.map((label, i) => ({ value: String(i), labelArabic: label })),
    correctAnswer: String(choices.indexOf(right)),
    sources: uniqueSources(sources),
    look,
    evidence: { claimKeys: [] },
  };
}

const bareWord = (word: string) => word.replace(/[ً-ْٰـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/^ال/, '');

const PAUSE = /[،.:؟!]$/;
const OPENING_FROM = 6;
const OPENING_MOST = 16;
const OPENING_PLAIN = 12;
const TAIL_FROM = 6;
const TAIL_LETTERS = 150;

const wordEnds = (text: string) => [...text.matchAll(/\S+/g)].map(match => ({ from: match.index, to: match.index + match[0].length, word: match[0] }));

const quranSpans = (text: string) => [...text.matchAll(/﴿[^﴾]*(?:﴾|$)/g)].map(match => ({ from: match.index, to: match.index + match[0].length }));
const quoteAround = (text: string, at: number) => quranSpans(text).find(span => at > span.from && at < span.to);

export function openingCut(text: string): string {
  const whole = text.trim();
  const words = wordEnds(whole);
  if (words.length <= OPENING_MOST) return whole;
  const pause = words.findIndex((word, i) => i + 1 >= OPENING_FROM && i < OPENING_MOST && PAUSE.test(word.word));
  const end = words[pause >= 0 ? pause : OPENING_PLAIN - 1].to;
  const quote = quoteAround(whole, end);
  return whole.slice(0, quote ? (words.find(word => word.to >= quote.to)?.to ?? whole.length) : end);
}

export function tailCut(text: string): string {
  const whole = text.trimEnd();
  const words = wordEnds(whole);
  let length = 0;
  const lengths = words.map(() => 0);
  for (let i = words.length - 1; i >= 0; i--) {
    length += words[i].word.length + (i === words.length - 1 ? 0 : 1);
    lengths[i] = length;
  }
  const fits = (i: number) => lengths[i] <= TAIL_LETTERS;
  const outside = (i: number) => !quoteAround(whole, words[i].from);
  if (fits(0)) return whole.trimStart();
  const after = words.findIndex((_, i) => i > 0 && fits(i) && outside(i) && words.length - i >= TAIL_FROM && PAUSE.test(words[i - 1].word));
  const plain = words.findIndex((_, i) => fits(i) && outside(i));
  const start = after >= 0 ? after : plain >= 0 && words.length - plain >= TAIL_FROM ? plain : words.findLastIndex((word, i) => i <= plain && outside(i));
  return whole.slice(words[Math.max(start, 0)].from);
}

const bareText = (text: string) => text.split(/\s+/).map(bareWord).join(' ').replace(/[^ء-ي ]/g, '');

export function sequenceQuestions(name: string, key: string, moments: readonly { text: string }[], source: QuizSource & { url: string }, random: Random) {
  const report = { moments, url: source.url };
  const openings = moments.map(moment => openingCut(moment.text));
  const shown = (opening: string, text: string) => (opening === text.trim() ? opening : `${opening}${GOES_ON}`);
  const labels = moments.map((moment, i) => shown(openings[i], moment.text));
  return moments.slice(0, -1).map((moment, i) => {
    const tail = tailCut(moment.text);
    const lead = tail === moment.text.trim() ? '' : '… ';
    const said = bareText(tail);
    const seen = new Set([bareText(openings[i + 1])]);
    const wrong = labels.filter((label, at) => at !== i && at !== i + 1 && !said.includes(bareText(openings[at])) && !seen.has(bareText(openings[at])) && !!seen.add(bareText(openings[at])));
    const question = siraChoice(`next:${key}:${i}`, `${lead}${tail}\nفي ${storyNamed(name)}، ما الذي جاء بعد هذا مباشرة؟`, labels[i + 1], wrong, [source], { view: 'story', slug: key }, random);
    const words = (value: string): BookPiece[] => {
      const at = labels.indexOf(question!.choices.find(choice => choice.value === value)!.labelArabic);
      return [{ words: momentPiece(report, at, openings[at]) }, ...(labels[at] === openings[at] ? [] : [{ mark: GOES_ON }])];
    };
    return question && { ...question, promptWords: [...(lead ? [{ mark: lead }] : []), { words: momentPiece(report, i, tail) }],
      choiceWords: Object.fromEntries(question.choices.map(choice => [choice.value, words(choice.value)])) };
  });
}

type Recitation = {
  slug: string;
  name: string;
  start: string;
  end: string;
  reading: string;
  others: string[];
  sources: QuizSource[];
};

export function recitationQuestion({ slug, name, start, end, reading, others, sources }: Recitation,
  eligible: (surah: number, from: number, to: number) => boolean, random: Random) {
  const [surah, from] = start.split(':').map(Number);
  const to = Number(end.split(':')[1]);
  const named = new Set(name.split(/\s+/).map(bareWord));
  if (SURAH_NAMES[surah].split(/\s+/).some(word => named.has(bareWord(word)))) return null;
  const openings = from === 1 && others.length > 0;
  const label = (n: number) => (openings ? `أوائل سورة ${SURAH_NAMES[n]}` : rangeName(`${n}:${from}`, `${n}:${to}`));
  const wrong = Object.keys(SURAH_NAMES).map(Number).filter(n => n > 0 && n !== surah && eligible(n, from, to)).map(label);
  const question = siraChoice(`recited:${slug}:${start}`, `أي آيات قُرئت في ${storyNamed(name)}؟`, label(surah), wrong, sources, { view: 'story', slug }, random);
  const told = [`${rangeName(start, end)}${reading ? ` ${reading}` : ''}`, ...others].join('، ');
  return question && { ...question, note: { label: 'في القصة', text: told } };
}

const was = (name: string) => (/^(غزوة|سرية|معركة|بدر|وقعة)/.test(name) ? 'كانت' : 'كان');

export function attributedYearQuestion(slug: string, name: string, dates: number[], years: number[], sources: QuizSource[], random: Random) {
  const wrong = [...new Set(years)].filter(year => year > 0 && dates.every(date => Math.abs(date - year) > 1));
  const pairs = wrong.slice(1).map((year, i) => yearsName([wrong[i], year]));
  return siraChoice(`year:${slug}`, `ما السنتان اللتان ذُكرتا لتاريخ ${name}؟`, yearsName(dates), pairs, sources, { view: 'battle', slug }, random);
}

export function yearQuestion(slug: string, name: string, year: number, years: number[], sources: QuizSource[], random: Random) {
  const wrong = [...new Set(years)].filter(other => Math.abs(other - year) > 1).map(other => yearsName([other]));
  return siraChoice(`year:${slug}`, `في أي سنة ${was(name)} ${name}؟`, yearsName([year]), wrong, sources, { view: 'battle', slug }, random);
}

export function placeQuestion(slug: string, name: string, place: string, places: string[], sources: QuizSource[], random: Random) {
  const said = new Set(name.split(/\s+/).map(bareWord));
  if (place.split(/\s+/).some(word => said.has(bareWord(word)))) return null;
  const wrong = [...new Set(places.filter(other => other !== place))];
  return siraChoice(`place:${slug}`, `أين ${was(name)} ${name}؟`, place, wrong, sources, { view: 'battle', slug }, random);
}

export function revealedQuestion(slug: string, from: string, to: string, name: string, wrong: string[], sources: QuizSource[], random: Random) {
  return siraChoice(`revealed:${slug}:${from}`, `في من نزلت آيات ${rangeName(from, to)}؟`, name, wrong, sources, { view: 'story', slug }, random);
}
