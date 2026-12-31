// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { ayahHref, forgotWord, markAyah, markWord, wordMarkKey, markForgotten, readAyahMarks, mostForgotten, rememberAyah, marksOfAyah, restoreMarks, toggleForgotten } from './ayahMarks';

describe('ayahMarks', () => {
  beforeEach(() => localStorage.clear());

  it('opens a forgotten word\'s ayah', () => {
    expect(ayahHref('2:255')).toBe('/quran/read/ayah/2/255');
    expect(ayahHref('2:255:3')).toBe('/quran/read/ayah/2/255');
  });

  it('marks every word of a forgotten ayah, and only the forgotten words of a partly forgotten one', () => {
    const now = Date.now();
    toggleForgotten('2:255', now);
    toggleForgotten([wordMarkKey('2:256', 3), wordMarkKey('2:256', 4)], now);
    const due = readAyahMarks();
    expect(forgotWord(due, '2:255', 0)).toBe(true);
    expect(forgotWord(due, '2:255')).toBe(true);
    expect([2, 3, 4, 5].map(word => forgotWord(due, '2:256', word))).toEqual([false, true, true, false]);
    expect(forgotWord(due, '2:256')).toBe(false);
  });

  it('counts each time an ayah is forgotten', () => {
    markForgotten('57:3');
    markForgotten('57:3');
    markForgotten('2:255');
    expect(readAyahMarks()['57:3'].forgot).toBe(2);
  });

  it('toggles forgot and remembered on the same ayah, as a second double tap does', () => {
    const now = Date.now();
    toggleForgotten('2:2', now);
    expect(readAyahMarks()['2:2']).toBeTruthy();
    toggleForgotten('2:2', now);
    expect(readAyahMarks()['2:2']).toBeUndefined();
  });

  it('deletes a remembered mark, so it never comes back over words marked after it (owner 2026-12-14)', () => {
    toggleForgotten('2:255', 0);
    toggleForgotten('2:255', 0);
    toggleForgotten([wordMarkKey('2:255', 3), wordMarkKey('2:255', 4)], 10);
    expect(Object.keys(readAyahMarks()).sort()).toEqual(['2:255:3', '2:255:4']);
  });

  it('keeps one record per ayah: the whole replaces its words, and taking it off leaves no word behind (owner 2026-12-31)', () => {
    toggleForgotten([wordMarkKey('2:255', 3)]);
    toggleForgotten('2:255');
    expect(Object.keys(readAyahMarks())).toEqual(['2:255']);
    toggleForgotten('2:255');
    expect(readAyahMarks()).toEqual({});
  });

  it('takes the whole ayah off when a word of a forgotten ayah is taken off, as a saved ayah does', () => {
    toggleForgotten('2:255');
    toggleForgotten('2:256');
    expect(toggleForgotten([wordMarkKey('2:255', 3), wordMarkKey('2:255', 4)])).toBe(false);
    expect(Object.keys(readAyahMarks())).toEqual(['2:256']);
  });

  it('ignores damaged storage', () => {
    localStorage.setItem('ayah-forgot', '{"57:1":{"forgot":0},"x":{"forgot":3},"2:1":{"forgot":1}');
    expect(readAyahMarks()).toEqual({});
    localStorage.setItem('ayah-forgot', '{"57:1":{"forgot":0},"x":{"forgot":3},"2:1":{"forgot":1}}');
    expect(Object.keys(readAyahMarks())).toEqual(['2:1']);
  });

  it('lists the most forgotten ayah first, then the last forgotten', () => {
    expect(mostForgotten({ '2:255': { forgot: 3, at: 10 }, '1:1': { forgot: 1, at: 30 }, '57:3': { forgot: 1, at: 20 } })).toEqual(['2:255', '1:1', '57:3']);
  });
});

describe('forgotten word positions', () => {
  beforeEach(() => localStorage.clear());

  it('keeps an ayah\'s distinct words in the offline store without word text', () => {
    markForgotten(wordMarkKey('2:255', 0), 200);
    markForgotten(wordMarkKey('2:255', 4), 300);
    markForgotten(wordMarkKey('2:255', 0), 400);
    expect(JSON.parse(localStorage.getItem('ayah-forgot')!)).toEqual({
      '2:255:0': { forgot: 2, at: 400 },
      '2:255:4': { forgot: 1, at: 300 },
    });
    expect(readAyahMarks()).toEqual(JSON.parse(localStorage.getItem('ayah-forgot')!));
    expect(markAyah('2:255:0')).toBe('2:255');
    expect(markWord('2:255:0')).toBe(0);
    expect(markWord('2:255')).toBeUndefined();
  });

  it('counts a word forgotten again inside a forgotten ayah on the ayah', () => {
    markForgotten('2:255', 100);
    markForgotten('2:255:0', 200);
    expect(readAyahMarks()).toEqual({ '2:255': { forgot: 2, at: 200 } });
  });

  it('remembers a word without changing another word', () => {
    markForgotten('2:255:0', 200);
    markForgotten('2:255:4', 300);
    rememberAyah('2:255:0');
    expect(readAyahMarks()).toEqual({ '2:255:4': { forgot: 1, at: 300 } });
  });

  it('reads old ayah marks and word zero, one record an ayah, while discarding malformed word positions and stored text', () => {
    localStorage.setItem('ayah-forgot', JSON.stringify({
      '1:2': { forgot: 2, at: 10 },
      '1:2:0': { forgot: 1, at: 20 },
      '1:3:0': { forgot: 1, at: 20, text: 'not stored' },
      '1:2:-1': { forgot: 1, at: 20 },
      '1:2:1.5': { forgot: 1, at: 20 },
      '1:2:0:1': { forgot: 1, at: 20 },
    }));
    expect(readAyahMarks()).toEqual({
      '1:2': { forgot: 2, at: 10 },
      '1:3:0': { forgot: 1, at: 20 },
    });
  });

  it('takes a card\'s tick back: the mark is as it was before, count and all', () => {
    markForgotten('57:3:1', 0);
    markForgotten('2:255', 0);
    const before = readAyahMarks();
    const own = marksOfAyah('57:3');
    markForgotten('57:3', 10);
    restoreMarks('57:3', own);
    expect(readAyahMarks()).toEqual(before);
  });
});
