import { num } from '../quran/arabicNumber';
import { passage, type Passage } from '../bookText';
import data from '../data/lexicon/mukhtar';

// see docs/plans/muajam.md
export type MukhtarEntry = [key: string, from: number, to: number, id: number, text: string];
export type MukhtarData = { source: { book: number; sha: string }; entries: MukhtarEntry[]; roots: Record<string, number> };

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

export const isChapter = (index: number) => !data.entries[index][0] && /^(?:بَابُ|حَرْفُ) /.test(data.entries[index][4]);

const keyOf = (text: string) => text.normalize('NFC').replace(/[ً-ْٰ]/g, '').replace(/[أإآٱؤئء]/g, 'ء').replace(/ى/g, 'ي').replace(/[\sـ()]/g, '');
const fold = (text: string) => text.normalize('NFC').replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱؤئءا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');

let byKey: Map<string, number> | null = null;
const entryOfKey = (key: string) => {
  byKey ??= new Map(data.entries.flatMap(([entryKey], index) => (entryKey ? [[entryKey, index] as const] : [])).reverse());
  return byKey.get(key);
};

const POINTER = /^([^:\n]+?) فِي ([^:\n]+?)\s*\.?\s*$/;

export function mukhtarPointsAt(index: number): number[] {
  const lines = data.entries[index][4].split('\n').filter(Boolean);
  const pointers = lines.map(line => line.match(POINTER));
  if (!pointers.every(Boolean)) return [];
  const keys = pointers.flatMap(match => match![2].split(/\s?وَفِي\s/).map(keyOf));
  return [...new Set(keys.flatMap(key => { const to = entryOfKey(key); return to === undefined ? [] : [to]; }))];
}

let folded: string[] | null = null;

export function mukhtarSearch(query: string): number[] {
  const typed = fold(query.trim());
  if (!typed) return data.entries.map((_, index) => index);
  folded ??= data.entries.map(entry => fold(entry[4]));
  const root = typed.replace(/\s/g, '');
  const roots = data.entries.flatMap(([key], index) => (key && fold(key) === root ? [index] : []));
  const heads = folded.flatMap((text, index) => (!roots.includes(index) && text.startsWith(typed) ? [index] : []));
  const rest = folded.flatMap((text, index) => (!roots.includes(index) && !heads.includes(index) && text.includes(typed) ? [index] : []));
  return [...roots, ...heads, ...rest];
}

export const mukhtarRootOf = (index: number) => Object.entries(data.roots).flatMap(([root, at]) => (at === index ? [root] : []));
