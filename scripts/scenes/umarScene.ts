import { readFileSync } from 'node:fs';
import { bareHadith } from '@shared/hadith';
import { findHadith, type SahihText } from '@shared/sahih';
import { UMAR_TEXTS, type UmarText, type UmarTextKey } from '@shared/scenes/umar';

export const OUT = 'shared/data/scenes/umarHadith.json';

type Forty = { entries: { records?: { book: string; number: number; text: string }[] }[] };

const read = (path: string) => readFileSync(path, 'utf8');

function sourceOf(text: UmarText): string {
  if (text.book === 'bukhari') {
    const found = findHadith(JSON.parse(read('data/hadith/sahih/bukhari.json')) as SahihText, text.n);
    if (!found) throw new Error(`no bukhari ${text.n} in data/hadith/sahih`);
    return found.hadith.routes[0].text;
  }
  if (text.book === 'siyar') return read(`data/history/sources/siyar-alam-al-nubala-risalah/v3/${text.n}.md`);
  if (text.n === 3748) return read('data/history/sources/sunan-al-tirmidhi-shakir/v5/648.md');
  const record = (JSON.parse(read('data/hadith/forty.json')) as Forty).entries.flatMap(entry => entry.records ?? [])
    .find(found => found.book === text.book && found.number === text.n);
  if (!record) throw new Error(`no ${text.book} ${text.n} in data/hadith/forty.json`);
  return record.text;
}

function find(source: string, words: string, from: number): number {
  const kept: number[] = [];
  let bare = '';
  for (let i = 0; i < source.length; i++) {
    const letter = bareHadith(source[i]);
    if (letter) { bare += letter; kept.push(i); }
  }
  const at = bare.indexOf(bareHadith(words), kept.findIndex(i => i >= from));
  return at < 0 ? -1 : kept[at];
}

function endAfter(source: string, words: string, start: number): number {
  const at = find(source, words, start);
  if (at < 0) return -1;
  const letters = bareHadith(words).length;
  let seen = 0;
  let i = at;
  while (seen < letters) if (bareHadith(source[i++])) seen++;
  while (i < source.length && !bareHadith(source[i]) && source[i] !== ' ') i++;
  return i;
}

const NUMBERED = /^[٠-٩]+ - /;

function isnadFrom(source: string, text: UmarText, start: number): string | undefined {
  if (text.book === 'siyar') return undefined;
  const line = source.lastIndexOf('\n', start) + 1;
  const head = source.slice(line, start);
  const isnad = head.replace(NUMBERED, '').replace(/[\s«"]+$/, '').trim();
  if (!bareHadith(isnad).startsWith(bareHadith('حدثنا'))) throw new Error(`${text.book} ${text.n}: no printed isnad before «${text.opens}»`);
  return isnad;
}

export function umarSlice(text: UmarText): { text: string; isnad?: string } {
  const source = sourceOf(text);
  const start = find(source, text.opens, 0);
  const end = text.ends ? endAfter(source, text.ends, start) : source.lastIndexOf('»');
  if (start < 0 || end <= start) throw new Error(`${text.book} ${text.n} does not hold «${text.opens}» … «${text.ends ?? '»'}»`);
  const isnad = isnadFrom(source, text, start);
  return { text: source.slice(start, end), ...(isnad && { isnad }) };
}

export const buildUmarTexts = () => Object.fromEntries((Object.keys(UMAR_TEXTS) as UmarTextKey[]).map(key => {
  const { book, n } = UMAR_TEXTS[key];
  return [key, { book, n, ...umarSlice(UMAR_TEXTS[key]) }];
})) as Record<UmarTextKey, { book: UmarText['book']; n: number; text: string; isnad?: string }>;
