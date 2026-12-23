import type { GharibData, GharibWordsData } from './gharib';
import type { BranchAyah } from './branches';
import type { BranchVerdicts } from './branchRules';
import type { Stored } from './mutashabih/groupText';
import type { TreeGroup } from './phraseTrees';
import type { WordDifference } from './qiraat';
import type { MushafPage } from './readerPage';
import type { Subtree } from './subtrees';
import type { WordsData } from './words';

export type QuranBranches = {
  ayat: Omit<BranchAyah, 'words' | 'next'>[];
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

type Quran = {
  gharib: { book: GharibData; marks: GharibWordsData };
  pages: MushafPage[];
  branches: QuranBranches;
  groups: Stored[];
  verdicts: BranchVerdicts;
  words: WordsData & { notice: string };
  readingSource: Record<string, string>;
  keys: string[][];
  variants: Map<string, WordDifference[]>;
  tafsir: SadiText[];
};

let edition: Quran | undefined;

export function installQuran(data: Quran) {
  if (!data.pages.length || !data.branches.ayat.length || !data.tafsir.length || !data.words.lemmas.length)
    throw Error('Incomplete Quran in the phone database');
  edition = data;
}

function quran() {
  if (!edition) throw Error('The Quran has not opened');
  return edition;
}

export const printedPages = () => quran().pages;
export const branchData = () => quran().branches;
export const groupData = () => quran().groups;
export const reviewData = () => quran().verdicts;
export const wordData = () => quran().words;
export const wordKeys = () => quran().keys;
export const readingSource = () => quran().readingSource;
export const readingData = () => quran().variants;
export const sadiText = () => quran().tafsir;
export const gharibData = () => quran().gharib.book;
export const gharibMarks = () => quran().gharib.marks;
