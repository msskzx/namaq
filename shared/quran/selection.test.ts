import { describe, expect, it } from 'vitest';
import { forgotToggle, inAyahRun, isForgotten, isPhrase, selectedText, selectionOf, wordAtPoint, wordKeys, heldLines, parseWordSpan, wordSpanParam } from './selection';

describe('reader selection', () => {
  it('runs from the pressed word to the finger, either way', () => {
    expect(selectionOf('2:255', 4, 1)).toEqual({ key: '2:255', from: 1, to: 4 });
    expect(isPhrase(selectionOf('2:255', 4))).toBe(false);
    expect(isPhrase(selectionOf('2:255', 4, 6))).toBe(true);
  });

  it('marks each selected word on its own, and counts them forgotten only when every one is due', () => {
    const keys = wordKeys(selectionOf('1:2', 2, 1));
    expect(keys).toEqual(['1:2:1', '1:2:2']);
    expect(isForgotten(keys, { '1:2:1': {} })).toBe(false);
    expect(isForgotten(keys, { '1:2:1': {}, '1:2:2': {} })).toBe(true);
    expect(isForgotten(keys, { '1:2': {} })).toBe(true);
    expect(isForgotten([], {})).toBe(false);
  });

  it('a bulb tap rests them all once all are forgotten, else marks only the ones not yet forgotten', () => {
    const keys = ['1:2:1', '1:2:2'];
    expect(forgotToggle(keys, { '1:2:1': {} })).toEqual({ rest: [], forget: ['1:2:2'] });
    expect(forgotToggle(keys, { '1:2:1': {}, '1:2:2': {} })).toEqual({ rest: keys, forget: [] });
  });

  it('copies the selected words', () => {
    expect(selectedText(['الحمد', 'لله', 'رب', 'العالمين'], selectionOf('1:2', 1, 2))).toBe('لله رب');
  });

  it('finds the word under the finger, or the nearest one on the nearest line', () => {
    const boxes = [{ x: 200, y: 0, w: 80, h: 40 }, { x: 100, y: 0, w: 80, h: 40 }, null, { x: 200, y: 50, w: 80, h: 40 }];
    expect(wordAtPoint(boxes, 120, 20)).toBe(1);
    expect(wordAtPoint(boxes, 190, 20)).toBe(0);
    expect(wordAtPoint(boxes, 20, 70)).toBe(3);
    expect(wordAtPoint(boxes, 150, 200)).toBe(3);
    expect(wordAtPoint([], 0, 0)).toBeNull();
  });
});

describe('a marked run of ayat', () => {
  it('marks every ayah of a topic from its first to its last, and nothing past them', () => {
    expect([1, 2, 5, 10, 11, 12].map(ayah => inAyahRun('2:2', '2:11', `2:${ayah}`))).toEqual([false, true, true, true, true, false]);
    expect(inAyahRun('2:2', '2:11', '3:5')).toBe(false);
  });

  it('marks only the one ayah when no last ayah is given', () => {
    expect(inAyahRun('2:5', null, '2:5')).toBe(true);
    expect(inAyahRun('2:5', null, '2:6')).toBe(false);
    expect(inAyahRun(null, '2:9', '2:5')).toBe(false);
  });
});

describe('the lines a held selection covers', () => {
  const box = (y: number) => ({ x: 0, y, w: 40, h: 30 });
  it('reaches from the top of its highest word to the bottom of its lowest, so the menu can sit clear of them', () => {
    expect(heldLines([box(100), box(100), box(150), box(150)], 1, 1)).toEqual({ top: 100, height: 30 });
    expect(heldLines([box(100), box(100), box(150), box(150)], 1, 2)).toEqual({ top: 100, height: 80 });
  });
  it('skips words not measured yet, and says nothing when none of them is', () => {
    expect(heldLines([null, box(150)], 0, 1)).toEqual({ top: 150, height: 30 });
    expect(heldLines([null, null], 0, 1)).toBeUndefined();
  });
});

describe('a word span in the mushaf link', () => {
  it('reads back what it writes, one word or several', () => {
    expect(parseWordSpan(wordSpanParam(4))).toEqual({ from: 4, to: 4 });
    expect(parseWordSpan(wordSpanParam({ from: 2, to: 5 }))).toEqual({ from: 2, to: 5 });
    expect(wordSpanParam({ from: 3, to: 3 })).toBe('3');
  });

  it('ignores a missing or broken span', () => {
    expect(parseWordSpan(undefined)).toBeUndefined();
    expect(parseWordSpan('5-2')).toBeUndefined();
    expect(parseWordSpan('two')).toBeUndefined();
  });
});
