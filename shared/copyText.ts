import { MUSHAF_BOOK } from './quiz/sources';

export type CopyPiece = { kind: 'title' | 'words' | 'ayah' | 'place'; text: string; line?: string } | { kind: 'refs'; lines: readonly string[] };

const ownNumber = /^([^٠-٩]+?)\s*[٠-٩]+$/;
const ayahWords = (text: string) => {
  const words = text.replace(/\s+/g, ' ').trim();
  return ownNumber.exec(words)?.[1] ?? words;
};

export function copyText(pieces: readonly CopyPiece[]): string {
  const blocks: string[] = [];
  const titles: string[] = [];
  const refs: string[] = [];
  let place = '';
  let line: string | undefined;
  let holds = false;
  let placed = false;
  const closePlace = () => {
    if (place) blocks.push(place);
    place = '';
  };
  for (const piece of pieces) {
    if (piece.kind === 'refs') { refs.push(...piece.lines); continue; }
    if (piece.kind === 'title') { titles.push(`${piece.text}:`); continue; }
    if (!piece.text.trim()) {
      if (piece.line && piece.line === line) blocks[blocks.length - 1] += piece.text;
      continue;
    }
    if (piece.kind === 'words' && piece.line && piece.line === line) { blocks[blocks.length - 1] += piece.text; continue; }
    line = undefined;
    if (piece.kind === 'place') { closePlace(); place = piece.text; placed = true; continue; }
    holds = true;
    if (piece.kind === 'ayah') { blocks.push(`«${ayahWords(piece.text)}»`); continue; }
    closePlace();
    blocks.push(piece.text);
    line = piece.line;
  }
  closePlace();
  if (!holds) return '';
  const cited = [...new Set(refs)].filter(ref => !(placed && ref.startsWith(MUSHAF_BOOK)));
  return [[...titles, ...blocks].map(block => block.trim()).join('\n'), cited.join('\n')].filter(Boolean).join('\n\n');
}
