import { passage, type Passage } from '../../bookText';
import { num } from '../../quran/arabicNumber';
import { GHARIB_BOOK } from '../../quran/gharib';
import { SADI } from '../../quran/tafsirSadi';
import type { QuizSource } from '../../quiz/sources';
import { cutBetween } from '../sceneSlice';
import type { DrawnMeaning, Shown } from './index';

export const BOOKS = {
  sadi: { ...SADI, edition: 'مؤسسة الرسالة' },
  tabari: { book: 'جامع البيان', author: 'الطبري', edition: 'ت. التركي، دار هجر' },
  qurtubi: { book: 'الجامع لأحكام القرآن', author: 'القرطبي', edition: 'ت. أحمد البردوني وإبراهيم أطفيش، دار الكتب المصرية' },
  ibnkathir: { book: 'تفسير القرآن العظيم', author: 'ابن كثير', edition: 'ت. سامي سلامة، دار طيبة' },
  itqan: { book: 'الإتقان في علوم القرآن', author: 'السيوطي', edition: 'ت. محمد أبو الفضل إبراهيم' },
  fath: { book: 'فتح الباري', author: 'ابن حجر', edition: 'المكتبة السلفية' },
  badai: { book: 'بدائع الفوائد', author: 'ابن القيم', edition: 'ت. علي العمران، دار عطاءات العلم' },
  gharib: { book: GHARIB_BOOK, author: 'ابن قتيبة', edition: 'ت. أحمد صقر' },
  tirmidhi: { book: 'سنن الترمذي', author: 'الترمذي', edition: 'ت. أحمد شاكر وآخرين' },
} as const;
const SAHIH = { bukhari: { book: 'صحيح البخاري', author: 'البخاري' }, muslim: { book: 'صحيح مسلم', author: 'مسلم' } } as const;

export type SceneBook = keyof typeof BOOKS;
type Cut = { opens: string; ends: string };
export type SahihCut = Cut & { book: keyof typeof SAHIH; hadith: number; then?: Cut[] };
export type SurahBlock =
  | { kind: 'ayat'; from: number; to: number; basmala?: boolean; zoom?: number }
  | { kind: 'meanings'; meanings: DrawnMeaning[] }
  | { kind: 'heading'; text: string }
  | { kind: 'words'; book: SceneBook; at: string; url: string; parts: string[]; hadith?: boolean; cut?: boolean }
  | SahihCut & { kind: 'sahih'; isnad?: string; answer?: boolean };
export type SurahPage = Shown & { name: string; blocks: SurahBlock[] };
export type SurahScene = { kind: 'surah'; id: string; surah: number; wordsEnd: number; pages: SurahPage[] };

type Block<Kind extends SurahBlock['kind']> = Extract<SurahBlock, { kind: Kind }>;
export type WordsBlock = Block<'words'>;
export type SahihBlock = Block<'sahih'>;
export type SahihText = (book: SahihCut['book'], hadith: number) => string;

export const BETWEEN = ' … ';
export const wordsOf = ({ book, parts }: WordsBlock): Passage[] => parts.map(part => passage(book, -1, part, true));

export function sahihWords({ book, hadith, opens, ends, then = [], isnad }: SahihBlock, textOf: SahihText): { isnad?: Passage; words: Passage[] } {
  const text = textOf(book, hadith);
  const told = cutBetween(text, opens, ends);
  let reached = told.from + told.text.length;
  const later = then.map(next => {
    const cut = cutBetween(text, next.opens, next.ends, reached);
    reached = cut.from + cut.text.length;
    return cut;
  });
  const words = [told, ...later].map(cut => passage(book, hadith, cut.text, cut.text !== text));
  if (!isnad) return { words };
  const chain = text.slice(cutBetween(text, isnad, isnad).from, told.from).trim();
  if (!chain) throw new Error(`${book} ${hadith}: «${isnad}» does not come before «${opens}»`);
  return { isnad: passage(book, hadith, chain, true), words };
}

const blocksOf = <Kind extends SurahBlock['kind']>(page: SurahPage, kind: Kind) => page.blocks.filter((block): block is Block<Kind> => block.kind === kind);
export const surahMeanings = (page: SurahPage) => blocksOf(page, 'meanings').flatMap(({ meanings }) => meanings);
export const surahKeys = (scene: SurahScene, page: SurahPage) => blocksOf(page, 'ayat').flatMap(({ from, to }) => Array.from({ length: to - from + 1 }, (_, i) => `${scene.surah}:${from + i}`));
export const surahHadith = (page: SurahPage) => blocksOf(page, 'sahih').map(({ book, hadith }) => ({ book, n: hadith }));

export const quotedSources = (page: SurahPage): QuizSource[] => page.blocks.flatMap((block): QuizSource[] => {
  if (block.kind === 'sahih') return [{ ...SAHIH[block.book], at: num(block.hadith) }];
  if (block.kind === 'words') return [{ ...BOOKS[block.book], at: block.at, url: block.url }];
  return [];
});
