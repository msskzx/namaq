import { holdsTyped } from './joinedNames';

// see docs/plans/quran-relations-page.md
const MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ⁠࣓-ࣿ]/g;
const BASMALA = 'بسم الله الرحمن الرحيم';

export const seated = (word: string) => word
  .replace(/[يى]([\u064B-\u0652]*)[\u0654\u0655]/g, 'ئ$1')
  .replace(/و([\u064B-\u0652]*)[\u0654\u0655]/g, 'ؤ$1');

const normalized = new Map<string, string>();
const NORMALIZED_MAX = 60_000;

export function normalizeWord(token: string): string {
  let value = normalized.get(token);
  if (value === undefined) {
    if (normalized.size >= NORMALIZED_MAX) normalized.clear();
    normalized.set(token, (value = normalizeUncached(token)));
  }
  return value;
}

function normalizeUncached(token: string): string {
  return seated(token)
    .replace(/\u200f/g, '')
    .replace(MARKS, '')
    .replace(/[أإآٱٲٳ]/g, 'ا')
    .replace(/[ىی]/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ک/g, 'ك');
}

const TYPED_ARTICLE = /^ال/;
const LEADING_NON_LETTERS = /^[^ء-ي]+/;
const SHORTEST_WITH_ARTICLE = 5;

export type SearchTerm = { term: string; bare?: string };

export function searchTerm(typed: string, normalized: string): SearchTerm {
  const article = TYPED_ARTICLE.test(plainName(typed).replace(LEADING_NON_LETTERS, '')) && normalized.length >= SHORTEST_WITH_ARTICLE;
  return article ? { term: normalized, bare: normalized.slice(2) } : { term: normalized };
}

export const holdsWord = (normalizedHay: string, { term, bare }: SearchTerm) => holdsTyped(normalizedHay, term) || (!!bare && normalizedHay.includes(bare));

export type AyahWords = { display: string[]; norm: string[] };

export function ayahWords(text: string, stripBasmala: boolean): AyahWords {
  const tokens: string[] = [];
  for (const token of text.trim().split(/\s+/)) {
    if (token.startsWith('ٰ') && tokens.length > 0) tokens[tokens.length - 1] += token;
    else tokens.push(token);
  }
  const body = stripBasmala && tokens.slice(0, 4).map(normalizeWord).join(' ') === BASMALA ? tokens.slice(4) : tokens;
  const display = body.filter(token => normalizeWord(token) !== '');
  return { display, norm: display.map(normalizeWord) };
}

export const plainName = (name: string) => name.replace(/[ً-ٟـٰۖ-ۭ]/g, '').replace(/ٱ/g, 'ا');

export const rootLetters = (text: string) => normalizeWord(seated(text).replace(/آ/g, 'ءا').replace(/[أإؤئ\u0654\u0655]/g, 'ء')).replace(/[^ء-ي]/g, '');

export const daggerAsAlif = (text: string) => text.replace(/\u0670/g, 'ا');

export const affixForms = (folded: string) => {
  const stem = folded.replace(/^(?:و|ف)?(?:ب|ل|ك)?(?:ال)?/, '');
  return [stem, stem.replace(/(?:هما|هم|هن|كم|كن|ها|نا|ه|ك|ي)$/, '')];
};

const MARK = /[ً-ْٰ]/u;
export function markless(text: string): { bare: string; place: (from: number, to: number) => [number, number]; printed: (from: number, to: number) => string } {
  const at: number[] = [];
  let bare = '';
  for (let i = 0; i < text.length; i++) if (!MARK.test(text[i])) { at.push(i); bare += text[i]; }
  at.push(text.length);
  const place = (from: number, to: number): [number, number] => {
    let end = at[to];
    while (end < text.length && MARK.test(text[end])) end++;
    return [at[from], end];
  };
  return { bare, place, printed: (from, to) => text.slice(...place(from, to)) };
}

const ENDING = new RegExp(`${MARK.source}+$`, 'u');
export const unended = (word: string) => word.replace(ENDING, '');
export const isGenitive = (word: string) => /ِ/u.test(word.slice(unended(word).length));
export const isAccusative = (word: string) => /[َ]/u.test(word.slice(unended(word).length));

const VOWEL_NAMES: Record<string, 'فتح' | 'كسر' | 'ضم'> = { 'َ': 'فتح', 'ِ': 'كسر', 'ُ': 'ضم' };
export function vowelOf(printed: string, letter: number): 'فتح' | 'كسر' | 'ضم' | null {
  let seen = -1;
  for (let i = 0; i < printed.length; i++) {
    if (MARK.test(printed[i])) {
      if (seen === letter && VOWEL_NAMES[printed[i]]) return VOWEL_NAMES[printed[i]];
      continue;
    }
    if (++seen > letter) return null;
  }
  return null;
}

export const withoutHamzaSeats = (word: string) => word.replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');

const PRINTED_WORD = /[\p{L}\p{M}\p{N}\u200c-\u200f\u2060]+/gu;
const NOT_IN_A_WORD = /[^\p{L}\p{N}]/gu;

export type PrintedWord = { word: string; printed: string; from: number; to: number };

export const printedWords = (text: string): PrintedWord[] => [...text.matchAll(PRINTED_WORD)]
  .map(match => ({ word: withoutHamzaSeats(normalizeWord(match[0])).replace(NOT_IN_A_WORD, '').toLowerCase(), printed: match[0], from: match.index, to: match.index + match[0].length }))
  .filter(({ word }) => word);

const LETTER_WITH_MARKS = /((?!ـ)\p{L}|\p{N})([\p{M}ـ]*)/gu;
const HAMZA_ON_ALIF = /[أإآ]|ا.*[\u0653-\u0655]/u;
const SUKUN = 'ْ';
const SHADDA = 'ّ';

export type PrintedLetter = { says: 'فتح' | 'كسر' | 'ضم' | 'سكون' | null; doubled: boolean; hamza: boolean };

export const printedLetters = (printed: string): PrintedLetter[] => [...printed.matchAll(LETTER_WITH_MARKS)]
  .map(([whole]) => ({ says: vowelOf(whole, 0) ?? (whole.includes(SUKUN) ? 'سكون' : null), doubled: whole.includes(SHADDA), hamza: HAMZA_ON_ALIF.test(whole) }));
