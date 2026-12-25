import { pinnedJson } from '../inputs/pinned';
import { HIZB, SAJDA } from '../../shared/quran/quranText/ayahWords';
import { lettersOf } from '../../shared/quran/quranText/letters';
import { TAJWEED_RULES, tajweedCode, type TajweedRule } from '../../shared/quran/tajweed';
import corrections from './tajweedCorrections.json';

// see docs/tajweed-colours.md
const RULE_OF: Record<string, TajweedRule> = {
  'madd-lazim-kalimi-muthaqqal': 'lazim', 'madd-lazim-kalimi-mukhaffaf': 'lazim', 'madd-lazim-harfi': 'lazim',
  'madd-muttasil': 'joined', 'madd-munfasil': 'joined', 'madd-silah-kubra': 'joined',
  'madd-arid-lissukoon': 'pausal',
  'qalqalah-sughra': 'qalqalah', 'qalqalah-mutatarrifa': 'qalqalah', 'qalqalah-kubra': 'qalqalah',
  'noon-mushaddadah': 'ghunnah', 'meem-mushaddadah': 'ghunnah', 'ikhfa-haqiqi-noon': 'ghunnah', 'ikhfa-haqiqi-tanween': 'ghunnah',
  'iqlab-noon': 'ghunnah', 'iqlab-tanween': 'ghunnah', 'idgham-shafawi-meem': 'ghunnah', 'ikhfa-shafawi-meem': 'ghunnah',
  'idgham-bi-ghunnah-noon': 'ghunnah', 'idgham-bi-ghunnah-tanween': 'ghunnah',
  'laam-shamsiyyah': 'silent', 'silent-letter': 'silent', 'suqut-hamzat-al-wasl': 'silent', 'idgham-bila-ghunnah-noon': 'silent',
};
const STRENGTH: readonly TajweedRule[] = ['lazim', 'joined', 'pausal', 'qalqalah', 'ghunnah', 'silent'];
const SHADDA = '\u0651';
const TATWEEL = '\u0640';
const BARE_MERGING_LETTER = /^[بتثدذظقل]$/;
const BARE_NASAL = /^[نم]$/;

type Span = [start: number, end: number, rule: number, focusStart?: number, focusEnd?: number];
type Marks = { edition: { sha256: string }; ruleIds: string[]; spans: Record<string, Span[]> };
type Rules = { rules: { id: string; hukum: string }[] };
type Edition = { ayahs: Record<string, string> };
type Letter = { text: string; from: number; to: number; rule?: TajweedRule };

const stronger = (rule: TajweedRule, than?: TajweedRule) => !than || STRENGTH.indexOf(rule) < STRENGTH.indexOf(than);
const isSpace = (letter: Letter) => !letter.text.trim();
const isLetter = (letter: Letter) => !isSpace(letter) && letter.text !== HIZB && letter.text !== SAJDA;

function ruleAt(hukum: string, last: boolean): TajweedRule | undefined {
  if (hukum === 'idgham-bi-ghunnah-noon' && !last) return 'silent';
  if (hukum === 'idgham-bi-ghunnah-tanween' && !last) return undefined;
  if (hukum === 'idgham-bila-ghunnah-noon' && last) return undefined;
  return RULE_OF[hukum];
}

function markedLetters(text: string, spans: { from: number; to: number; hukum: string }[]): Letter[] {
  let end = 0;
  const letters = lettersOf(text).map((letter): Letter => ({ text: letter, from: end, to: end += letter.length }));
  for (const { from, to, hukum } of spans) {
    letters.filter(letter => letter.from < to && letter.to > from && isLetter(letter)).forEach((letter, at, all) => {
      const rule = ruleAt(hukum, at === all.length - 1);
      if (rule && stronger(rule, letter.rule)) letter.rule = rule;
    });
  }
  const spoken = letters.filter(isLetter);
  spoken.forEach((letter, at) => {
    const next = spoken[at + 1]?.text;
    if (!next?.includes(SHADDA)) return;
    if (BARE_MERGING_LETTER.test(letter.text) && next[0] !== letter.text) letter.rule = 'silent';
    if (BARE_NASAL.test(letter.text) && next[0] === letter.text) letter.rule = undefined;
  });
  const [opening] = spoken;
  if (opening?.rule === 'ghunnah' && opening.text.includes(SHADDA)) opening.rule = undefined;
  return letters;
}

function wordsOf(letters: Letter[]): Letter[][] {
  const words: Letter[][] = [[]];
  for (const letter of letters) {
    if (isSpace(letter)) words.push([]);
    else words.at(-1)!.push(letter);
  }
  return words.filter(word => word.length && word[0].text !== HIZB);
}

function codesOf(ayah: string, word: string, marked: Letter[]): string {
  let at = 0;
  let stretched = '';
  const codes = lettersOf(word).map(letter => {
    const rule = marked[at]?.rule;
    if (stretched + letter === marked[at]?.text || (stretched + letter).replace(TATWEEL, '') === marked[at]?.text) {
      at++;
      stretched = '';
    } else stretched += letter;
    return tajweedCode(rule);
  }).join('');
  if (at !== marked.length || stretched) throw Error(`${ayah}: the tajweed marks were made on «${marked.map(letter => letter.text).join('')}», the page has «${word}»`);
  return codes;
}

export function tajweedMarks(ayat: readonly { key: string; words: readonly string[] }[]): Map<string, string> {
  const { spans, ruleIds } = pinnedJson<Marks>('quran-tajweed-marks');
  const { ayahs } = pinnedJson<Edition>('quran-tajweed-text');
  const hukumOf = new Map(pinnedJson<Rules>('quran-tajweed-rules').rules.map(rule => [rule.id, rule.hukum]));
  const used = new Set(ruleIds.map(id => hukumOf.get(id)));
  const unknown = Object.keys(RULE_OF).filter(hukum => !used.has(hukum));
  if (unknown.length) throw Error(`The tajweed marks no longer use ${unknown.join(', ')}`);

  const marks = new Map(ayat.map(({ key, words }) => {
    const marked = wordsOf(markedLetters(ayahs[key], (spans[key] ?? []).map(([start, end, rule, from = start, to = end]) => ({ from, to, hukum: hukumOf.get(ruleIds[rule])! }))));
    if (marked.length !== words.length) throw Error(`${key}: ${marked.length} words in the tajweed text, ${words.length} on the page`);
    return [key, words.map((word, at) => codesOf(key, word, marked[at]))] as const;
  }));
  const wordsAt = new Map(ayat.map(({ key, words }) => [key, words]));
  for (const { ayah, at, text, codes } of corrections.words) {
    const now = marks.get(ayah);
    if (wordsAt.get(ayah)?.[at] !== text || !now || now[at] === codes || now[at].length !== codes.length || Number([...codes].sort().at(-1)) > TAJWEED_RULES.length)
      throw Error(`${ayah}: the correction of «${text}» no longer fits the word or changes nothing`);
    now[at] = codes;
  }
  return new Map([...marks].map(([key, codes]) => [key, codes.join(' ')]));
}
