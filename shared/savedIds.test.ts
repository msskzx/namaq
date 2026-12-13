import { describe, expect, it } from 'vitest';
import { LIST_KINDS, type ListKind } from './homeFeed';
import { SAMPLE } from './savedIds.fixture';
import { feedCardOf, feedSaveId, PAGE_KINDS, readerParagraphId, saveId, savedCardOf, savedRef, type PageKind } from './savedIds';


describe('saved ids', () => {
  it('a card saved anywhere comes back as a card drawing the same thing', () => {
    for (const kind of LIST_KINDS) {
      const id = feedSaveId(kind, SAMPLE[kind]);
      const card = feedCardOf(id);
      expect(card, `${kind} ${id}`).not.toBeNull();
      expect(card!.item, kind).toBe(SAMPLE[kind]);
      expect(feedSaveId(card!.kind, card!.item), kind).toBe(id);
    }
  });

  it('names the thing, so different things never share a save', () => {
    const byId = new Map<string, ListKind[]>();
    for (const kind of LIST_KINDS) byId.set(feedSaveId(kind, SAMPLE[kind]), [...(byId.get(feedSaveId(kind, SAMPLE[kind])) ?? []), kind]);
    const shared = [...byId.values()].filter(kinds => kinds.length > 1);
    expect(shared).toEqual([]);
    expect(savedRef(feedSaveId('tarajim', 'abu-bakr-0'))).toEqual({ type: 'person', key: 'abu-bakr', facet: 'virtue-0' });
    expect(savedRef(feedSaveId('battle', 'badr'))).toEqual({ type: 'event', key: 'badr' });
  });

  it('keeps a book reader paragraph apart from the tafsir card of an ayah', () => {
    expect(feedCardOf(readerParagraphId('sadi', 2, 14))).toBeNull();
    expect(savedCardOf(readerParagraphId('sadi', 2, 14))).toEqual({ kind: 'paragraph', item: 'sadi:p2.14' });
    expect(savedCardOf(feedSaveId('note-tafsir', '2:255'))).toEqual({ kind: 'note-tafsir', item: '2:255' });
    expect(feedCardOf('ayah:2:255')).toBeNull();
    expect(savedRef('not-a-type:x')).toBeNull();
  });
});

describe('what a page saves that no feed card shows (owner 2026-12-12: save what you read)', () => {
  const PAGE_SAMPLE: Record<PageKind, string> = { person: 'abu-bakr', mukhtar: '12', maqayis: '40', paragraph: 'kashshaf:p3.0', mufradat: '7', itqan: '120', 'tuhfa-part': '6-8', 'irab-word': '112:1:1' };

  it('names each page save by its thing, reads it back, and never as another kind', () => {
    const ids = [...LIST_KINDS.map(kind => saveId(kind, SAMPLE[kind])), ...PAGE_KINDS.map(kind => saveId(kind, PAGE_SAMPLE[kind]))];
    expect(new Set(ids).size).toBe(ids.length);
    for (const kind of PAGE_KINDS) expect(savedCardOf(saveId(kind, PAGE_SAMPLE[kind]))).toEqual({ kind, item: PAGE_SAMPLE[kind] });
    expect(savedCardOf(saveId('tarajim', 'abu-bakr-0'))?.kind).toBe('tarajim');
  });
});
