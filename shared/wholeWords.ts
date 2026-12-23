import { tafsirRuns } from './quran/tafsirSadi';

export type Run = { text: string; quran: boolean };

export const inlineQuote = (text: string) => text.replace(/\s+/gu, ' ');

const pieces = (text: string) => text.split(/(\s+)/).filter(Boolean);

export const textRuns = (texts: readonly string[], open = false): Run[][] => texts.map((text, at) => tafsirRuns(text, open && at === 0));

export const wordCount = (texts: readonly string[], open = false) =>
  textRuns(texts, open).flat().reduce((sum, run) => sum + pieces(run.text).filter(piece => piece.trim()).length, 0);

export function keepRuns(texts: readonly string[], keep: number, open = false): Run[][] {
  let left = keep;
  const kept: Run[][] = [];
  for (const runs of textRuns(texts, open)) {
    if (left <= 0) break;
    const shown: Run[] = [];
    for (const run of runs) {
      if (left <= 0) break;
      let out = '';
      for (const piece of pieces(run.text)) {
        if (!piece.trim()) { out += piece; continue; }
        if (left <= 0) break;
        out += piece;
        left -= 1;
      }
      shown.push({ text: left > 0 ? out : out.trimEnd(), quran: run.quran });
    }
    kept.push(shown);
  }
  return kept;
}
