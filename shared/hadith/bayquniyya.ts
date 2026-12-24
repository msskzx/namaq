import data from '../data/hadith/bayquniyya.json';
import { passage, type Passage } from '../bookText';
import { normalizeWord } from '../quran/normalize';
import { holdsTyped } from '../quran/joinedNames';
import { nameSearch } from '../search/names';

export type BayquniyyaVerse = { n: number; page: number; halves: [string, string] };
export type BayquniyyaData = { title: string; author: string; edition: string; turath: number; verses: BayquniyyaVerse[] };
export type HadithTerm = { name: string; verses: number[] };

export const BAYQUNIYYA = data as BayquniyyaData;

// see docs/records/R0080-bayquniyya-edition.md
export const HADITH_TERMS: readonly HadithTerm[] = [
  { name: 'الصحيح', verses: [3, 4] }, { name: 'الحسن', verses: [5] }, { name: 'الضعيف', verses: [6] },
  { name: 'المرفوع', verses: [7] }, { name: 'المقطوع', verses: [7] }, { name: 'المسند', verses: [8] },
  { name: 'المتصل', verses: [9] }, { name: 'المسلسل', verses: [10, 11] }, { name: 'العزيز', verses: [12] },
  { name: 'المشهور', verses: [12] }, { name: 'المعنعن', verses: [13] }, { name: 'المبهم', verses: [13] },
  { name: 'العالي', verses: [14] }, { name: 'النازل', verses: [14] }, { name: 'الموقوف', verses: [15] },
  { name: 'المرسل', verses: [16] }, { name: 'الغريب', verses: [16] }, { name: 'المنقطع', verses: [17] },
  { name: 'المعضل', verses: [18] }, { name: 'المدلس', verses: [18, 19, 20] }, { name: 'الشاذ', verses: [21] },
  { name: 'المقلوب', verses: [21, 22] }, { name: 'الفرد', verses: [23] }, { name: 'المعلل', verses: [24] },
  { name: 'المضطرب', verses: [25] }, { name: 'المدرج', verses: [26] }, { name: 'المدبج', verses: [27] },
  { name: 'المتفق والمفترق', verses: [28] }, { name: 'المؤتلف والمختلف', verses: [29] }, { name: 'المنكر', verses: [30] },
  { name: 'المتروك', verses: [31] }, { name: 'الموضوع', verses: [32] },
];

export const verseOf = (n: number) => BAYQUNIYYA.verses[n - 1];

export const halfPassages = (verse: BayquniyyaVerse): [Passage, Passage] =>
  [passage('bayquniyya', verse.n * 2 - 2, verse.halves[0]), passage('bayquniyya', verse.n * 2 - 1, verse.halves[1])];

export const termNamed = (name: string) => HADITH_TERMS.find(term => term.name === name);

const versesKey = (term: HadithTerm) => term.verses.join(' ');

export const termsSharingVerses = (term: HadithTerm) => HADITH_TERMS.filter(other => versesKey(other) === versesKey(term));

export const FEED_TERMS: readonly HadithTerm[] = HADITH_TERMS.filter(term => termsSharingVerses(term)[0] === term);

export const termsOfVerse = (n: number) => HADITH_TERMS.filter(term => term.verses.includes(n));

const plain = (text: string) => text.split(/\s+/).map(normalizeWord).filter(Boolean).join(' ');

export const versesMatching = (query: string) => {
  const asked = plain(query);
  return asked ? BAYQUNIYYA.verses.filter(verse => holdsTyped(plain(verse.halves.join(' ')), asked)) : BAYQUNIYYA.verses;
};

const termsNamed = nameSearch<HadithTerm>(({ name }) => [name]);

export const termsMatching = (query: string) => {
  const named = termsNamed(HADITH_TERMS, query);
  const verses = new Set(versesMatching(query).map(verse => verse.n));
  return [...named, ...HADITH_TERMS.filter(term => !named.includes(term) && term.verses.some(n => verses.has(n)))];
};

export const pagesOf = (verses: number[]) => [...new Set(verses.map(n => verseOf(n).page))];
