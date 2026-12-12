import { describe, expect, it } from 'vitest';
import type { ListKind } from './homeFeed';
import { LIST_KINDS } from './homeFeed';
import { feedCardOf, feedSaveId, readerParagraphId, savedRef } from './savedIds';

const SAMPLE: Record<ListKind, string> = {
  'note-tafsir': '2:255', 'note-qiraat': '2:255', 'note-irab': '2:255', 'note-balagha': '2:255', term: 'الاستعارة', scene: 'unit-1',
  mashahid: '24:40', hadith: '12', recorded: '12', bukhari: '54', muslim: '1907', rajab: '1-3', isnad: 'unit-2', prophets: 'musa-2', sira: 'dimad',
  moment: 'badr-3', tarajim: 'abu-bakr-0', tie: 'abu-bakr,aisha', laqab: 'abu-bakr|الصديق', kunya: 'ali|أبو تراب', life: 'umar', nasab: 'umar',
  ties: 'umar', battle: 'badr', 'hadith-scene': 'unit-3', opening: 'o1', oath: 'o2', event: 'musa-4', 'surah-link': '2', 'surah-aim': '2',
  'battle-year': '2', 'battle-armies': 'field', group: 'story:dimad', lives: 'abu-bakr,umar', meet: 'abu-bakr,umar', ring: 'kin:umar:child',
  gharib: '0', lexicon: '1:1:0', tuhfa: '3', adhkar: 'morning-1', 'hadith-term': 'الصحيح',
};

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
    expect(feedCardOf('ayah:2:255')).toBeNull();
    expect(savedRef('not-a-type:x')).toBeNull();
  });
});
