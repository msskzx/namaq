import type { GharibData, GharibWordsData } from './gharib';
import type { BranchAyah } from './branches';
import type { BranchVerdicts } from './branchRules';
import type { Stored } from './mutashabih/groupText';
import type { TreeGroup } from './phraseTrees';
import type { WordDifference } from './qiraat';
import type { MushafPage } from './readerPage';
import type { Subtree } from './subtrees';
import type { WordsData } from './words';

export type QuranText = {
  pages: MushafPage[];
  ayat: Omit<BranchAyah, 'words' | 'next'>[];
};

export type QuranTrees = {
  trees: (Omit<TreeGroup, 'text'> & { text?: string })[];
  subtrees: (Omit<Subtree, 'text'> & { length: number })[];
};

export type SadiText = {
  surah: number;
  from: number;
  to: number;
  first: number;
  last: number;
  text: string;
  source: { version: string };
};

type QuranStudy = {
  gharib: { book: GharibData; marks: GharibWordsData };
  trees: QuranTrees;
  groups: Stored[];
  verdicts: BranchVerdicts;
  words: WordsData & { notice: string };
  readingSource: Record<string, string>;
  keys: string[][];
  variants: Map<string, WordDifference[]>;
  tafsir: SadiText[];
};

let text: QuranText | undefined;
let edition: QuranStudy | undefined;

export function installQuranText(data: QuranText) {
  if (!data.pages.length || !data.ayat.length) throw Error('Incomplete Quran text in the phone database');
  text = data;
}

export function installQuranStudy(data: QuranStudy) {
  if (!data.trees.trees.length || !data.tafsir.length || !data.words.lemmas.length)
    throw Error('Incomplete Quran in the phone database');
  edition = data;
}

function quranText() {
  if (!text) throw Error('The Quran text has not opened');
  return text;
}

function quran() {
  if (!edition) throw Error('The Quran has not opened');
  return edition;
}

export const printedPages = () => quranText().pages;
export const branchAyat = () => quranText().ayat;
export const treeData = () => quran().trees;
export const groupData = () => quran().groups;
export const reviewData = () => quran().verdicts;
export const wordData = () => quran().words;
export const wordKeys = () => quran().keys;
export const readingSource = () => quran().readingSource;
export const readingData = () => quran().variants;
export const sadiText = () => quran().tafsir;
export const gharibData = () => quran().gharib.book;
export const gharibMarks = () => quran().gharib.marks;
