import { sadiText } from './editionData';
import type { TafsirPassage } from './tafsirSadi';
import { once } from '../once';
import { passage, piecesOf, type BookPiece, type Hidden, type Passage } from '../bookText';

export const tafsirSadiDataVersion = () => sadiText()[0].source.version;

const byAyah = once(() => {
  const found = new Map<string, number[]>();
  sadiText().forEach(({ surah, from, to }, index) => {
    for (let ayah = from; ayah <= to; ayah++) {
      const key = `${surah}:${ayah}`;
      found.set(key, [...(found.get(key) ?? []), index]);
    }
  });
  return found;
});

export function tafsirSadiOf(key: string): TafsirPassage | null {
  const found = byAyah().get(key)?.map(index => sadiText()[index]);
  if (!found) return null;
  const first = found[0];
  const last = found[found.length - 1];
  return { surah: first.surah, from: first.from, to: last.to, pages: [first.first, last.last], text: found.map(row => row.text).join('\n') };
}

export const sadiPassages = (key: string): readonly Passage[] => (byAyah().get(key) ?? []).map(index => passage('sadi', index, sadiText()[index].text));

export const sadiPieces = (key: string, from = 0, hidden: readonly Hidden[] = []): BookPiece[] =>
  piecesOf((byAyah().get(key) ?? []).map(index => ({ book: 'sadi' as const, at: index, text: sadiText()[index].text })), '\n', from, hidden);

const MARK = /[\p{M}\u0640]/gu;
const skeleton = (text: string) => text.replace(MARK, '').replace(/[^ء-ي]/g, '').replace(/[اأإآىيوؤئءةهت]/g, '').replace(/(.)\1+/g, '$1');

export function sadiQuotesWhole(key: string, ayahWords: readonly string[]): boolean {
  const ayah = skeleton(ayahWords.join(''));
  const passage = tafsirSadiOf(key);
  return !!ayah && !!passage && [...passage.text.matchAll(/﴿([^﴾]*)﴾/g)].some(([, quote]) => skeleton(quote).includes(ayah));
}

export const singleAyahPassages = (): string[] =>
  sadiText().filter(({ surah, from, to }) => from === to && byAyah().get(`${surah}:${from}`)?.length === 1).map(({ surah, from }) => `${surah}:${from}`);
