import { num } from '../quran/arabicNumber';
import { passage, type Passage } from '../bookText';

// see docs/plans/muajam.md
export type MaqayisEntry = [key: string, vol: number, from: number, to: number, text: string, page: number];
export type MaqayisData = { source: { book: number; sha: string }; entries: MaqayisEntry[]; roots: Record<string, number> };

export const MAQAYIS_ID = 21710;
export const MAQAYIS_BOOK = 'مقاييس اللغة';
export const MAQAYIS_EDITION = 'أحمد بن فارس (ت ٣٩٥هـ)، تحقيق عبد السلام محمد هارون، دار الفكر، ١٣٩٩هـ/١٩٧٩م';
export type MaqayisReading = { ordinal: number; from: number; to: number; page: number; volume: number; raw: string };
export const maqayisPlace = ({ volume, from, to }: MaqayisReading) => `ج ${num(volume)} ص ${num(from)}${to !== from ? `–${num(to)}` : ''}`;
export const maqayisCredit = (entry: MaqayisReading) => `${MAQAYIS_BOOK}، ${maqayisPlace(entry)}`;
export const maqayisPage = (entry: MaqayisReading) => `https://shamela.ws/book/${MAQAYIS_ID}/${entry.page}`;

export type MaqayisAt = { at: number; entry: MaqayisReading; passage: Passage };

export const maqayisEntry = (entry: MaqayisReading): MaqayisAt => ({
  at: entry.ordinal, entry, passage: passage('maqayis', entry.ordinal, entry.raw),
});
