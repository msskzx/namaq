import { describe, expect, it } from 'vitest';
import { inView, look, SEEN_AFTER } from './onScreen';

describe('the cards on the screen', () => {
  const boxes = [{ key: 'above', top: -300, height: 380 }, { key: 'whole', top: 100, height: 300 }, { key: 'peeking', top: 600, height: 400 }];

  it('are those showing at least half of themselves, or filling half the screen', () => {
    expect(inView(boxes, 0, 700)).toEqual(['whole']);
    expect(inView([{ key: 'tall', top: -900, height: 3000 }], 0, 700)).toEqual(['tall']);
  });

  it('include one that draws nothing where it stands, so its kind takes its turn', () => {
    expect(inView([{ key: 'empty', top: 10, height: 0 }, { key: 'empty below', top: 900, height: 0 }], 0, 700)).toEqual(['empty']);
  });

  it('are seen once they stay a while, and a card scrolled past starts again', () => {
    const first = look(new Map(), ['a', 'b'], 0);
    expect(first.seen).toEqual([]);
    const second = look(first.since, ['b', 'c'], SEEN_AFTER);
    expect(second.seen).toEqual(['b']);
    expect(look(second.since, ['a', 'c'], SEEN_AFTER * 1.5).seen).toEqual([]);
    expect(look(second.since, ['c'], SEEN_AFTER * 2).seen).toEqual(['c']);
  });
});
