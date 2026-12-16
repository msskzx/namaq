import { readFileSync } from 'node:fs';
import { findHadith, type SahihText } from '@shared/sahih';
import { UMAR_HADITH } from '@shared/scenes/umar';

export const OUT = 'shared/data/scenes/umarHadith.json';

export function buildUmarHadith() {
  const book = JSON.parse(readFileSync(`data/hadith/sahih/${UMAR_HADITH.book}.json`, 'utf8')) as SahihText;
  const found = findHadith(book, UMAR_HADITH.n);
  if (!found) throw new Error(`no ${UMAR_HADITH.book} ${UMAR_HADITH.n} in data/hadith/sahih`);
  const text = found.hadith.routes[0].text;
  const start = text.indexOf(UMAR_HADITH.opens);
  const end = text.lastIndexOf('»');
  if (start < 0 || end < start) throw new Error(`${UMAR_HADITH.book} ${UMAR_HADITH.n} does not hold «${UMAR_HADITH.opens}» inside «»`);
  return { book: UMAR_HADITH.book, n: UMAR_HADITH.n, text: text.slice(start, end) };
}
