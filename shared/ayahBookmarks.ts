import { replaceBookmarks, type Bookmark } from './bookmarks';
import { wordMarkKey } from './ayahMarks';
import { selectedWords, type Selection } from './quran/selection';

export type AyahBookmark = { ayah: string; words?: { from: number; to: number } };

const AYAH_ID = /^ayah:([1-9]\d*:[1-9]\d*)(?::(0|[1-9]\d*)-(0|[1-9]\d*))?$/;

export const partBookmarkId = ({ key, from, to }: Selection) => `ayah:${key}:${from}-${to}`;

export function ayahBookmarkOf(id: string): AyahBookmark | null {
  const found = AYAH_ID.exec(id);
  if (!found) return null;
  const [, ayah, from, to] = found;
  return from === undefined ? { ayah } : { ayah, words: { from: Math.min(+from, +to), to: Math.max(+from, +to) } };
}

export function savedMarks(bookmarks: readonly Bookmark[]) {
  const ayat = new Set<string>();
  const words = new Set<string>();
  for (const item of bookmarks) {
    const found = ayahBookmarkOf(item.id);
    if (!found) continue;
    if (!found.words) ayat.add(found.ayah);
    else selectedWords({ key: found.ayah, ...found.words }).forEach(word => words.add(wordMarkKey(found.ayah, word)));
  }
  return { ayat, words };
}

export type SavedMarks = ReturnType<typeof savedMarks>;

export const isPartSaved = (selection: Selection, saved: SavedMarks) =>
  saved.ayat.has(selection.key) || selectedWords(selection).every(word => saved.words.has(wordMarkKey(selection.key, word)));

const overlaps = (selection: Selection, part: AyahBookmark) =>
  part.ayah === selection.key && !!part.words && part.words.from <= selection.to && part.words.to >= selection.from;

const inside = (selection: Selection, part: AyahBookmark) =>
  part.ayah === selection.key && !!part.words && part.words.from >= selection.from && part.words.to <= selection.to;

const ofThis = (pick: (part: AyahBookmark) => boolean) => (item: Bookmark) => { const part = ayahBookmarkOf(item.id); return !!part && pick(part); };

export function toggleAyahBookmark(key: string, text: string, href: string, saved: SavedMarks) {
  if (saved.ayat.has(key)) {
    replaceBookmarks(ofThis(part => part.ayah === key && !part.words));
    return false;
  }
  replaceBookmarks(ofThis(part => part.ayah === key), { id: `ayah:${key}`, text, href });
  return true;
}

export function togglePartBookmark(selection: Selection, text: string, href: string, saved: SavedMarks) {
  if (isPartSaved(selection, saved)) {
    replaceBookmarks(ofThis(part => overlaps(selection, part) || (part.ayah === selection.key && !part.words)));
    return false;
  }
  replaceBookmarks(ofThis(part => inside(selection, part)), { id: partBookmarkId(selection), text, href });
  return true;
}
