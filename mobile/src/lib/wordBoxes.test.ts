import { describe, expect, it, vi } from 'vitest';
import { wordBoxes } from './wordBoxes';

const box = { x: 1, y: 2, w: 3, h: 4 };

describe('the places of a mushaf page\'s words', () => {
  it('leaves the other lines as they were when a word is placed, so only its own line draws its bands again', () => {
    const boxes = wordBoxes();
    boxes.place('0', 0, box);
    const other = boxes.ofLine('0');
    boxes.place('1', 0, box);
    expect(boxes.ofLine('0')).toBe(other);
    expect(boxes.ofLine('1')).toEqual({ 0: box });
  });

  it('tells its listeners of a word that moved, not of one placed again where it was', () => {
    const boxes = wordBoxes();
    const heard = vi.fn();
    boxes.subscribe(heard);
    boxes.place('0', 0, box);
    boxes.place('0', 0, { ...box });
    expect(heard).toHaveBeenCalledTimes(1);
    boxes.place('0', 0, { ...box, x: 9 });
    expect(boxes.ofLine('0')[0].x).toBe(9);
    expect(heard).toHaveBeenCalledTimes(2);
  });
});
