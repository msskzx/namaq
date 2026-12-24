import { readFileSync } from 'node:fs';
import { sliceSceneText } from '@shared/scenes/sceneSlice';
import { sahih } from '../../src/lib/knowledge/domains/hadith';
import { buildForty } from '../hadith/buildForty';
import { UMAR_TEXTS, type UmarText, type UmarTextKey } from '@shared/scenes/umar';

const read = (path: string) => readFileSync(path, 'utf8');

export const excerptFiles = {
  zuhri: 'data/history/sources/siyar-alam-al-nubala-risalah/v3/79.md',
  ashara: 'data/history/sources/sunan-al-tirmidhi-shakir/v5/648.md',
};

function sourceOf(text: UmarText): string {
  if (text.book === 'bukhari') return sahih(text.book, text.n).hadith.routes[0].text;
  if (text.book === 'siyar') return read(excerptFiles.zuhri);
  if (text.n === 3748) return read(excerptFiles.ashara);
  const record = buildForty().entries.flatMap(entry => entry.records ?? [])
    .find(found => found.book === text.book && found.number === text.n);
  if (!record) throw new Error(`no ${text.book} ${text.n} in the Forty`);
  return record.text;
}

export const umarSlice = (text: UmarText) => sliceSceneText(text, sourceOf(text));

export const buildUmarTexts = () => Object.fromEntries((Object.keys(UMAR_TEXTS) as UmarTextKey[]).map(key => {
  const { book, n } = UMAR_TEXTS[key];
  return [key, { book, n, ...umarSlice(UMAR_TEXTS[key]) }];
})) as Record<UmarTextKey, { book: UmarText['book']; n: number; text: string; isnad?: string }>;
