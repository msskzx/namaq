// see docs/release-plan.md
const BOOK = Symbol('bookText');

export type BookText = { readonly [BOOK]: string };
export type BookId = 'gharib' | 'mufradat' | 'adhkar' | 'bayquniyya' | 'mukhtar' | 'maqayis' | 'itqan' | 'talkhis' | 'iskafi' | 'kirmani' | 'zubayr' | 'sadi' | 'ukbari' | 'bukhari' | 'muslim' | 'siyar' | 'fath' | 'kashshaf' | 'tirmidhi' | 'abudawud' | 'nasai' | 'ibnmajah' | 'ahmad' | 'darimi' | 'muwatta' | 'daraqutni' | 'bayhaqi' | 'abd' | 'nawawi' | 'ibnrajab' | 'tuhfa' | 'nataij' | 'mustu' | 'tibyan' | 'biladi' | 'yaqut' | 'shurrab' | 'lughat' | 'asakir' | 'bidaya' | 'tabari' | 'qurtubi' | 'ibnkathir' | 'badai' | 'wahhaj' | 'furu' | 'mabahith' | 'dirasat' | 'ifta' | 'binbaz';
export type Passage = { readonly book: BookId; readonly at: number; readonly text: BookText; readonly cut?: boolean };

const SAVED = '§bookText';
const KEPT = { toJSON(this: BookText) { return { [SAVED]: this[BOOK] }; } };
const textOf = (text: string): BookText => Object.assign(Object.create(KEPT) as object, { [BOOK]: text });

export const passage = (book: BookId, at: number, text: string, cut = false): Passage => ({ book, at, text: textOf(text), ...(cut ? { cut } : {}) });

export const savedBookText = (_key: string, value: unknown): unknown =>
  typeof value === 'object' && value !== null && typeof (value as Record<string, unknown>)[SAVED] === 'string' ? textOf((value as Record<string, string>)[SAVED]) : value;

export const bookText = (text: BookText): string => text[BOOK];

export function openingOf(words: Passage, text: string): Passage {
  const whole = words.text[BOOK];
  if (!whole.startsWith(text)) throw new Error(`«${text.slice(0, 30)}» does not open the passage`);
  return passage(words.book, words.at, text, !!words.cut || text !== whole);
}

export function closingOf(words: Passage, text: string): Passage {
  const whole = words.text[BOOK];
  if (!text || !whole.endsWith(text)) throw new Error(`«${text.slice(0, 30)}» does not close the passage`);
  return passage(words.book, words.at, text, !!words.cut || text !== whole);
}

export const UNPLACED = -1;

export const unplacedPieces = (pieces: readonly BookPiece[] | undefined): BookPiece[] | undefined =>
  pieces?.map(piece => ('words' in piece ? { words: { ...piece.words, at: UNPLACED } } : piece));

export type BookPiece = { readonly words: Passage } | { readonly mark: string };
export type BookPart = { readonly book: BookId; readonly at: number; readonly text: string; readonly cut?: boolean };
export type Hidden = readonly [from: number, to: number, mark: string];

export function piecesOf(parts: readonly BookPart[], between: string, from = 0, hidden: readonly Hidden[] = []): BookPiece[] {
  const out: BookPiece[] = [];
  let start = 0;
  let used = 0;
  parts.forEach((part, i) => {
    if (i > 0) {
      if (start >= from) out.push({ mark: between });
      start += between.length;
    }
    const end = start + part.text.length;
    let at = Math.max(from, start);
    const words = (to: number) => {
      if (to > at) out.push({ words: passage(part.book, part.at, part.text.slice(at - start, to - start), !!part.cut || to - at !== part.text.length) });
    };
    for (const [a, b, mark] of hidden.filter(([a, b]) => a >= start && b <= end && a >= at).sort((x, y) => x[0] - y[0])) {
      if (a < at) throw new Error(`hidden spans overlap at ${a}`);
      used++;
      words(a);
      out.push({ mark });
      at = b;
    }
    words(end);
    start = end;
  });
  if (used !== hidden.length) throw new Error('a hidden span leaves its part or the shown text');
  return out;
}
