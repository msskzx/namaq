import { num } from '../quran/arabicNumber';
import { normalizeWord } from '../quran/normalize';
import { passage, type Passage } from '../bookText';
import data from '../data/lexicon/mukhtar';

// see docs/plans/muajam.md
export type MukhtarEntry = [key: string, from: number, to: number, id: number, text: string];
export type MukhtarData = { source: { book: number; sha: string }; entries: MukhtarEntry[]; roots: Record<string, number>; points: Record<number, number[]> };

export const MUKHTAR_ID = 23193;
export const MUKHTAR_BOOK = 'مختار الصحاح';
export const MUKHTAR_EDITION = 'زين الدين الرازي (ت ٦٦٦هـ)، تحقيق يوسف الشيخ محمد، المكتبة العصرية والدار النموذجية، الطبعة الخامسة ١٤٢٠هـ/١٩٩٩م';
export const mukhtarPlace = (entry: MukhtarEntry) => `ص ${num(entry[1])}${entry[2] !== entry[1] ? `–${num(entry[2])}` : ''}`;
export const mukhtarCredit = (entry: MukhtarEntry) => `${MUKHTAR_BOOK}، ${mukhtarPlace(entry)}`;
export const mukhtarPage = (entry: MukhtarEntry) => `https://shamela.ws/book/${MUKHTAR_ID}/${entry[3]}`;

export type MukhtarAt = { at: number; entry: MukhtarEntry; passage: Passage };

const at = (index: number): MukhtarAt => ({ at: index, entry: data.entries[index], passage: passage('mukhtar', index, data.entries[index][4]) });

export const mukhtarOfRoot = (root: string): MukhtarAt | null => (root in data.roots ? at(data.roots[root]) : null);
export const mukhtarEntry = (index: number): MukhtarAt => at(index);

let headings: Map<string, number> | null = null;

export function mukhtarOfHeading(key: string): MukhtarAt | null {
  headings ??= new Map(data.entries.flatMap(([heading], index) => (heading ? [[heading, index] as const] : [])).reverse());
  const index = headings.get(key);
  return index === undefined ? null : at(index);
}
export const mukhtarSize = () => data.entries.length;

const ROOT_HEAD = /^[^:\n]{1,30}(?=:)/;
const WHOLE_AT_MOST = 160;
const LINE_AT_MOST = 60;

export function mukhtarHead(index: number): Passage {
  const text = data.entries[index][4];
  const line = text.match(ROOT_HEAD)?.[0] ?? (text.length <= WHOLE_AT_MOST ? text : text.split('\n')[0]);
  const head = line.length > LINE_AT_MOST ? (line.match(/^[^.،]+[.،]/)?.[0] ?? line) : line;
  return passage('mukhtar', index, head, head !== text);
}

const plain = (text: string) => fold(text.replace(/[()]/gu, ''));

export function mukhtarSentence(index: number, holding: string): Passage | null {
  const text = data.entries[index][4];
  const sentence = text.split(/(?<=\.)\s+/u).find(one => plain(one).includes(plain(holding)));
  return sentence ? passage('mukhtar', index, sentence, sentence !== text) : null;
}

export function mukhtarStretch(index: number, stretch: string): Passage {
  const text = data.entries[index][4];
  if (!stretch || !text.includes(stretch)) throw new Error(`mukhtar ${index}: «${stretch}» is not one stretch of the entry`);
  return passage('mukhtar', index, stretch, stretch !== text);
}

export const isChapter = (index: number) => !data.entries[index][0] && /^(?:بَابُ|حَرْفُ) /.test(data.entries[index][4]);

const fold = (text: string) => normalizeWord(text).replace(/[ؤئء]/g, 'ا');
export const mukhtarPointsAt = (index: number): number[] => data.points[index] ?? [];

let folded: string[] | null = null;
export const mukhtarFold = fold;
export const mukhtarFolded = (index: number) => (folded ??= data.entries.map(entry => fold(entry[4])))[index];

const HEADING = /^[ء-ي]+(?: [ء-يـ]+){1,4}(?=:)/;
export const mukhtarHeading = (index: number): string | null => (data.entries[index][0] ? data.entries[index][4].match(HEADING)?.[0] ?? null : null);
export const headingLetters = (heading: string): string[] => heading.match(/[ء-ي]ـ?/g) ?? [];
export const LETTER_GAP = '\u2003';
export const spelledHeading = (heading: string) => headingLetters(heading).join(LETTER_GAP);

export function mukhtarSearch(query: string): number[] {
  const typed = fold(query.trim());
  if (!typed) return data.entries.map((_, index) => index);
  folded ??= data.entries.map(entry => fold(entry[4]));
  const root = typed.replace(/\s/g, '');
  const roots = data.entries.flatMap(([key], index) => (key && fold(key) === root ? [index] : []));
  const taken = new Set(roots);
  const heads = folded.flatMap((text, index) => (!taken.has(index) && text.startsWith(typed) ? [index] : []));
  heads.forEach(index => taken.add(index));
  const rest = folded.flatMap((text, index) => (!taken.has(index) && text.includes(typed) ? [index] : []));
  return [...roots, ...heads, ...rest];
}

export const mukhtarRootOf = (index: number) => Object.entries(data.roots).flatMap(([root, at]) => (at === index ? [root] : []));
