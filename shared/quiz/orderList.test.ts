import { describe, expect, it } from 'vitest';
import { listStart, moveTo, placeAfter, sentList } from './orderList';
import { trayResults } from './orderTray';

const order = ['78', '79', '80', '81'];

describe('one list of surahs, dragged into place (owner, 2026-12-15)', () => {
  it('never starts already in the mushaf order, and keeps every surah once', () => {
    expect(listStart(order, order)).not.toEqual(order);
    expect([...listStart(order, order)].sort()).toEqual(order);
    expect(listStart(['80', '78', '81', '79'], order)).toEqual(['80', '78', '81', '79']);
  });

  it('moves a dragged surah to the place it is dropped on, the others shifting round it', () => {
    expect(moveTo(['80', '78', '81', '79'], '78', 0)).toEqual(['78', '80', '81', '79']);
    expect(moveTo(['80', '78', '81', '79'], '80', 3)).toEqual(['78', '81', '79', '80']);
    expect(moveTo(order, '79', 1)).toEqual(order);
  });

  it('gives every row the same place while dragged as the list has after the drop', () => {
    for (let from = 0; from < order.length; from++) for (let to = 0; to < order.length; to++) {
      const next = moveTo(order, order[from], to);
      expect(order.map((_, at) => placeAfter(at, from, to))).toEqual(order.map(value => next.indexOf(value)));
    }
  });

  it('is graded place by place like the boxes were, with no surah left unplaced', () => {
    const states = trayResults(order, sentList(['78', '80', '79', '81'])).map(each => each.state);
    expect(states).toEqual(['right', 'wrong', 'wrong', 'right']);
  });
});
