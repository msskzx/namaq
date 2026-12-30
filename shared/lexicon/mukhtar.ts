import { once } from '../once';
import { num } from '../quran/arabicNumber';
import { fold, headingOf } from './entry';
import { passage, type Passage } from '../bookText';
import { mukhtarDirectory } from './directory';
import type { MukhtarReading } from './directory';

// see docs/plans/muajam.md
export type MukhtarEntry = [key: string, from: number, to: number, id: number, text: string];
export type MukhtarData = { source: { book: number; sha: string }; entries: MukhtarEntry[]; roots: Record<string, number>; points: Record<number, number[]> };

export const MUKHTAR_ID = 23193;
export const MUKHTAR_BOOK = 'مختار الصحاح';
export const MUKHTAR_EDITION = 'زين الدين الرازي (ت ٦٦٦هـ)، تحقيق يوسف الشيخ محمد، المكتبة العصرية والدار النموذجية، الطبعة الخامسة ١٤٢٠هـ/١٩٩٩م';
export const mukhtarPlace = (entry: MukhtarReading) => `ص ${num(entry.from)}${entry.to !== entry.from ? `–${num(entry.to)}` : ''}`;
export const mukhtarCredit = (entry: MukhtarReading) => `${MUKHTAR_BOOK}، ${mukhtarPlace(entry)}`;
export const mukhtarPage = (entry: MukhtarReading) => `https://shamela.ws/book/${MUKHTAR_ID}/${entry.page}`;

export type MukhtarAt = { at: number; entry: MukhtarReading; passage: Passage };

export function mukhtarEntry(index: number): MukhtarAt {
  const entry = mukhtarDirectory().entry(index);
  return { at: index, entry, passage: passage('mukhtar', index, entry.raw) };
}

const found = (index: number | undefined) => index === undefined ? null : mukhtarEntry(index);
export const mukhtarOfRoot = (root: string) => found(mukhtarDirectory().root(root));
export const mukhtarOfHeading = (key: string) => found(mukhtarDirectory().heading(key));
export const mukhtarSize = () => mukhtarDirectory().size();

const ROOT_HEAD = /^[^:\n]{1,30}(?=:)/;
const WHOLE_AT_MOST = 160;
const LINE_AT_MOST = 60;

export function mukhtarHead(index: number): Passage {
  const text = mukhtarDirectory().entry(index).raw;
  const line = text.match(ROOT_HEAD)?.[0] ?? (text.length <= WHOLE_AT_MOST ? text : text.split('\n')[0]);
  const head = line.length > LINE_AT_MOST ? (line.match(/^[^.،]+[.،]/)?.[0] ?? line) : line;
  return passage('mukhtar', index, head, head !== text);
}

export function mukhtarRootMark(index: number) {
  const head = mukhtarDirectory().entry(index).raw.match(ROOT_HEAD)?.[0];
  return (text: string): { text: string; mark?: 'root' }[] =>
    head && text.startsWith(head) ? [{ text: head, mark: 'root' }, { text: text.slice(head.length) }] : [{ text }];
}

const plain = (text: string) => fold(text.replace(/[()]/gu, ''));

export function mukhtarSentence(index: number, holding: string): Passage | null {
  const text = mukhtarDirectory().entry(index).raw;
  const sentence = text.split(/(?<=\.)\s+/u).find(one => plain(one).includes(plain(holding)));
  return sentence ? passage('mukhtar', index, sentence, sentence !== text) : null;
}

export function mukhtarStretch(index: number, stretch: string): Passage {
  const text = mukhtarDirectory().entry(index).raw;
  if (!stretch || !text.includes(stretch)) throw new Error(`mukhtar ${index}: «${stretch}» is not one stretch of the entry`);
  return passage('mukhtar', index, stretch, stretch !== text);
}

export const isChapter = (index: number) => !mukhtarDirectory().entry(index).heading && /^(?:بَابُ|حَرْفُ) /.test(mukhtarDirectory().entry(index).raw);


export const mukhtarPointsAt = (index: number): number[] => mukhtarDirectory().points(index);

const foldedAt: string[] = [];
export const mukhtarFold = fold;
export const mukhtarFolded = (index: number) => (foldedAt[index] ??= fold(mukhtarDirectory().entry(index).raw));


export const mukhtarHeading = (index: number): string | null => (headingOf(mukhtarDirectory().entry(index).heading, mukhtarDirectory().entry(index).raw));
export const headingLetters = (heading: string): string[] => heading.match(/[ء-ي]ـ?/g) ?? [];
export const LETTER_GAP = '\u2003';
export const spelledHeading = (heading: string) => headingLetters(heading).join(LETTER_GAP);

export const mukhtarSearch = (query: string) => mukhtarDirectory().search(query);
const CHAPTERS = ['حرف الهمزة', 'باب ال'];
export const mukhtarLetters = once(() => {
  const chapters = CHAPTERS.flatMap(mukhtarSearch).filter(isChapter);
  return chapters.map((from, i) => {
    let headed = from;
    while (!mukhtarHeading(headed)) headed++;
    return { letter: headingLetters(mukhtarHeading(headed)!)[0], from, to: chapters[i + 1] ?? mukhtarSize() };
  });
});
export const mukhtarRootOf = (index: number) => mukhtarDirectory().roots(index);
