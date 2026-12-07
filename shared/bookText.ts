// see docs/release-plan.md
const BOOK = Symbol('bookText');

export type BookText = { readonly [BOOK]: string };
export type BookId = 'gharib' | 'mufradat' | 'adhkar' | 'bayquniyya' | 'mukhtar' | 'maqayis' | 'itqan' | 'talkhis' | 'iskafi' | 'kirmani' | 'zubayr' | 'sadi' | 'ukbari' | 'bukhari' | 'muslim' | 'siyar' | 'fath' | 'kashshaf' | 'tirmidhi' | 'abudawud' | 'nasai' | 'ibnmajah' | 'ahmad' | 'darimi' | 'muwatta' | 'daraqutni' | 'bayhaqi' | 'abd' | 'nawawi' | 'ibnrajab' | 'tuhfa' | 'nataij' | 'mustu';
export type Passage = { readonly book: BookId; readonly at: number; readonly text: BookText; readonly cut?: boolean };

export const passage = (book: BookId, at: number, text: string, cut = false): Passage => ({ book, at, text: { [BOOK]: text }, ...(cut ? { cut } : {}) });

export const bookText = (text: BookText): string => text[BOOK];
