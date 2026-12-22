import dataFile from '../data/quran/tafsirSadi.json';
import type { TafsirPassage } from './tafsirSadi';
import { dataOf } from '../appData';
import { once } from '../once';
import { passage, piecesOf, type BookPiece, type Hidden, type Passage } from '../bookText';

const data = () => dataOf(dataFile);

type Row = [number, number, number, number, number, string];
const rows = once(() => data().passages as Row[]);
export const tafsirSadiDataVersion = () => data().source.version;

const byAyah = once(() => {
  const found = new Map<string, number[]>();
  rows().forEach(([surah, from, to], index) => {
    for (let ayah = from; ayah <= to; ayah++) {
      const key = `${surah}:${ayah}`;
      found.set(key, [...(found.get(key) ?? []), index]);
    }
  });
  return found;
});

export function tafsirSadiOf(key: string): TafsirPassage | null {
  const found = byAyah().get(key)?.map(index => rows()[index]);
  if (!found) return null;
  const first = found[0];
  const last = found[found.length - 1];
  return { surah: first[0], from: first[1], to: last[2], pages: [first[3], last[4]], text: found.map(row => row[5]).join('\n') };
}

export const sadiPassages = (key: string): readonly Passage[] => (byAyah().get(key) ?? []).map(index => passage('sadi', index, rows()[index][5]));

export const sadiPieces = (key: string, from = 0, hidden: readonly Hidden[] = []): BookPiece[] =>
  piecesOf((byAyah().get(key) ?? []).map(index => ({ book: 'sadi' as const, at: index, text: rows()[index][5] })), '\n', from, hidden);

const MARK = /[\p{M}\u0640]/gu;
const skeleton = (text: string) => text.replace(MARK, '').replace(/[^ء-ي]/g, '').replace(/[اأإآىيوؤئءةهت]/g, '').replace(/(.)\1+/g, '$1');

export function sadiQuotesWhole(key: string, ayahWords: readonly string[]): boolean {
  const ayah = skeleton(ayahWords.join(''));
  const passage = tafsirSadiOf(key);
  return !!ayah && !!passage && [...passage.text.matchAll(/﴿([^﴾]*)﴾/g)].some(([, quote]) => skeleton(quote).includes(ayah));
}

export const singleAyahPassages = (): string[] =>
  rows().filter(([surah, from, to]) => from === to && byAyah().get(`${surah}:${from}`)?.length === 1).map(([surah, from]) => `${surah}:${from}`);
