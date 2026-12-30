import { EDITORS_HEADING } from './siyarCites';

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

const TEXT_OPENS: Record<number, number> = { 1: 1, 2: 5, 3: 7, 4: 5, 5: 5, 6: 5 };

export function siyarPlaceOf(id: number): { volume: number; page: number } | undefined {
  const volume = Number(Object.keys(OFFSETS).findLast(each => siyarPage(Number(each), TEXT_OPENS[Number(each)]) <= id));
  const offset = OFFSETS[volume]?.findLast(([from, by]) => id - by >= from)?.[1];
  return offset === undefined ? undefined : { volume, page: id - offset };
}

const HEADING = /^\s*(\[[^\]]*\]\s*)+$/;

export const isEditorsHeading = (text: string) => HEADING.test(text);

export const siyarQuoteCite = (cite: string, text: string) => (isEditorsHeading(text) ? `${cite}، ${EDITORS_HEADING}` : cite);

export const siyarUrl = (volume: number, page: number) => `https://shamela.ws/book/10906/${siyarPage(volume, page)}`;
