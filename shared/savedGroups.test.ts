import { describe, expect, it } from 'vitest';
import { bookmarkKind } from './bookmarkKind';
import { feedSaveId, readerParagraphId, saveId } from './savedIds';
import { groupsPresent, savedGroup } from './savedGroups';

const groupOf = (id: string) => savedGroup(id, bookmarkKind({ id }));

describe('the kind chips of «مدونتي» (owner 2026-12-12, option أ)', () => {
  it('sorts each save under what it is, not where it was saved from', () => {
    expect(groupOf('ayah:2:255')).toBe('ayat');
    expect(groupOf('ayah:2:255:3-5')).toBe('ayat');
    expect(groupOf(feedSaveId('note-irab', '2:255'))).toBe('ayat');
    expect(groupOf(feedSaveId('bukhari', '54'))).toBe('hadith');
    expect(groupOf(feedSaveId('tarajim', 'abu-bakr-0'))).toBe('people');
    expect(groupOf(feedSaveId('life', 'umar'))).toBe('people');
    expect(groupOf(feedSaveId('mashahid', 'uthman'))).toBe('scenes');
    expect(groupOf(feedSaveId('sira', 'islam-of-dimad'))).toBe('stories');
    expect(groupOf(feedSaveId('moment', 'badr-3'))).toBe('battles');
    expect(groupOf(feedSaveId('adhkar', 'morning-1'))).toBe('adhkar');
    expect(groupOf(saveId('person', 'abu-bakr'))).toBe('people');
    expect(groupOf(saveId('mukhtar', '12'))).toBe('words');
    expect(groupOf(readerParagraphId('sadi', 2, 14))).toBe('books');
  });

  it('shows a chip only for the kinds kept, always in the same order', () => {
    expect(groupsPresent(['battles', 'ayat', 'battles', 'hadith'])).toEqual(['ayat', 'hadith', 'battles']);
  });
});
