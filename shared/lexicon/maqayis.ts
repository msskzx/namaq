import { num } from '../quran/arabicNumber';
import { passage, type Passage } from '../bookText';

// see docs/plans/muajam.md
export type MaqayisEntry = [key: string, vol: number, from: number, to: number, text: string, page: number];
export type MaqayisData = { source: { book: number; sha: string }; entries: MaqayisEntry[]; roots: Record<string, number> };

export const MAQAYIS_ID = 21710;
export const MAQAYIS_BOOK = 'مقاييس اللغة';
export const MAQAYIS_EDITION = 'أحمد بن فارس (ت ٣٩٥هـ)، تحقيق عبد السلام محمد هارون، دار الفكر، ١٣٩٩هـ/١٩٧٩م';
export const maqayisPlace = ([, vol, from, to]: MaqayisEntry) => `ج ${num(vol)} ص ${num(from)}${to !== from ? `–${num(to)}` : ''}`;
export const maqayisCredit = (entry: MaqayisEntry) => `${MAQAYIS_BOOK}، ${maqayisPlace(entry)}`;
export const maqayisPage = (entry: MaqayisEntry) => `https://shamela.ws/book/${MAQAYIS_ID}/${entry[5]}`;

export type MaqayisAt = { at: number; entry: MaqayisEntry; passage: Passage };

export const maqayisEntry = (data: MaqayisData, index: number): MaqayisAt => ({ at: index, entry: data.entries[index], passage: passage('maqayis', index, data.entries[index][4]) });
export const maqayisOfRoot = (data: MaqayisData, root: string): MaqayisAt | null => (root in data.roots ? maqayisEntry(data, data.roots[root]) : null);
