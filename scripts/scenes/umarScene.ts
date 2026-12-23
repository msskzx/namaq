import { readFileSync } from 'node:fs';
import { sliceUmarText } from '@shared/scenes/umarSlice';
import { findHadith, type SahihText } from '@shared/sahih';
import { UMAR_TEXTS, type UmarText, type UmarTextKey } from '@shared/scenes/umar';

export const OUT = 'shared/data/scenes/umarHadith.json';

type Forty = { entries: { records?: { book: string; number: number; text: string }[] }[] };

const read = (path: string) => readFileSync(path, 'utf8');

export const excerptFiles = {
  zuhri: 'data/history/sources/siyar-alam-al-nubala-risalah/v3/79.md',
  ashara: 'data/history/sources/sunan-al-tirmidhi-shakir/v5/648.md',
};

function sourceOf(text: UmarText): string {
  if (text.book === 'bukhari') {
    const found = findHadith(JSON.parse(read('data/hadith/sahih/bukhari.json')) as SahihText, text.n);
    if (!found) throw new Error(`no bukhari ${text.n} in data/hadith/sahih`);
    return found.hadith.routes[0].text;
  }
  if (text.book === 'siyar') return read(excerptFiles.zuhri);
  if (text.n === 3748) return read(excerptFiles.ashara);
  const record = (JSON.parse(read('data/hadith/forty.json')) as Forty).entries.flatMap(entry => entry.records ?? [])
    .find(found => found.book === text.book && found.number === text.n);
  if (!record) throw new Error(`no ${text.book} ${text.n} in data/hadith/forty.json`);
  return record.text;
}

export const umarSlice = (text: UmarText) => sliceUmarText(text, sourceOf(text));

export const buildUmarTexts = () => Object.fromEntries((Object.keys(UMAR_TEXTS) as UmarTextKey[]).map(key => {
  const { book, n } = UMAR_TEXTS[key];
  return [key, { book, n, ...umarSlice(UMAR_TEXTS[key]) }];
})) as Record<UmarTextKey, { book: UmarText['book']; n: number; text: string; isnad?: string }>;
