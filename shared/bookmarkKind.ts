import type { Bookmark } from './bookmarks';
import { ayahBookmarkOf } from './ayahBookmarks';
import { isCompareBookmark } from './compareBookmarks';
import { LIST_KINDS, type ListKind } from './homeFeed';
import { feedCardOf, feedSaveId } from './savedIds';

export type BookmarkKind = 'tree' | 'compare' | 'ayah' | 'card';

export const SAVES_ITSELF: readonly string[] = ['pair', 'tree'];
const isListKind = (kind: string): kind is ListKind => (LIST_KINDS as readonly string[]).includes(kind);
export const cardBookmarkId = (kind: string, item: string) => (isListKind(kind) ? feedSaveId(kind, item) : `card:${kind}:${item}`);
export const cardMenuSaveId = (kind: string, item: string | undefined) => (item !== undefined && isListKind(kind) ? cardBookmarkId(kind, item) : null);
export const cardOfBookmark = (id: string): { kind: string; item: string } | null => (ayahBookmarkOf(id) ? null : feedCardOf(id));
export const isCardBookmark = (id: string) => cardOfBookmark(id) !== null;

export function bookmarkKind(bookmark: Pick<Bookmark, 'id'>): BookmarkKind {
  if (ayahBookmarkOf(bookmark.id)) return 'ayah';
  if (isCardBookmark(bookmark.id)) return 'card';
  if (isCompareBookmark(bookmark)) return 'compare';
  return 'tree';
}

export const BOOKMARK_KIND_LABEL: Record<BookmarkKind, { ar: string; en: string }> = {
  tree: { ar: 'شجرة', en: 'Tree' },
  compare: { ar: 'مقارنة', en: 'Compare' },
  ayah: { ar: 'آية', en: 'Ayah' },
  card: { ar: 'بطاقة', en: 'Card' },
};
