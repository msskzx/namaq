import { EDITORS_HEADING } from '@shared/siyarCites';

// The Shamela page of a printed page of the Siyar (al-Risalah edition, Shamela book 10906): volumes 1-6. The online
// book numbers its own pages and skips where the print does (vol 1 p296 and p442, vol 2 p298: source.json), so the gap moves; the
// points below were read off each Shamela page's own printed number (2026-11-18, 2026-12-22).
const OFFSETS: Record<number, [from: number, offset: number][]> = {
  1: [[1, 138], [297, 137], [443, 136]],
  2: [[1, 659], [299, 658]],
  3: [[1, 1148], [71, 1145], [149, 1142], [225, 1140]],
  4: [[1, 1426]],
  5: [[1, 1980]],
  6: [[1, 2609], [241, 2608]],
};

export function siyarPage(volume: number, page: number): number {
  const offset = OFFSETS[volume]?.findLast(([from]) => page >= from)?.[1];
  if (offset === undefined) throw new Error(`no Shamela offsets for Siyar volume ${volume}`);
  return page + offset;
}

const HEADING = /^\s*(\[[^\]]*\]\s*)+$/;

/** The Sira volumes' bracketed headings are the edition's editors', not al-Dhahabi's words. */
export const isEditorsHeading = (text: string) => HEADING.test(text);

export const siyarQuoteCite = (cite: string, text: string) => (isEditorsHeading(text) ? `${cite}، ${EDITORS_HEADING}` : cite);

export const siyarUrl = (volume: number, page: number) => `https://shamela.ws/book/10906/${siyarPage(volume, page)}`;
