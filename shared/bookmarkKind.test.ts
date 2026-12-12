import { describe, expect, it } from 'vitest';
import { bookmarkKind, cardMenuSaveId, SAVES_ITSELF } from './bookmarkKind';
import { FEED_CARD_KINDS } from './interests';
import { readerParagraphId } from './savedIds';
import { SAMPLE } from './savedIds.fixture';

describe('bookmarkKind', () => {
  it('tells trees, compare cards, mushaf ayat and cards apart by their id', () => {
    expect(bookmarkKind({ id: 'ayah:2:255' })).toBe('ayah');
    expect(bookmarkKind({ id: 'ayah:2:255:3-5' })).toBe('ayah');
    expect(bookmarkKind({ id: 'ayah:2:255#irab' })).toBe('card');
    expect(bookmarkKind({ id: 'compare:2:154|16:21' })).toBe('compare');
    expect(bookmarkKind({ id: 'family' })).toBe('tree');
    expect(bookmarkKind({ id: readerParagraphId('sadi', 2, 14) })).toBe('card');
  });

  it('every feed card kind can be saved: from the row under it, or on its own card for the tree and the compare card', () => {
    for (const kind of FEED_CARD_KINDS) {
      const id = cardMenuSaveId(kind, kind in SAMPLE ? SAMPLE[kind as keyof typeof SAMPLE] : '2:255');
      if (SAVES_ITSELF.includes(kind)) expect(id, kind).toBeNull();
      else expect(id && bookmarkKind({ id }), kind).toBe('card');
    }
    expect(cardMenuSaveId('hadith', undefined)).toBeNull();
  });
});
