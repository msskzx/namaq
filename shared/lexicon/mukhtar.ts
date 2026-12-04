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
