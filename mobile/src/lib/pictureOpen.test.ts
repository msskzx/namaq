import { expect, it, vi } from 'vitest';
import { leaveToCover, noteCover, noteStage, openFromCover, type Box, type Growth } from './pictureOpen';

const at = (x: number): Box => ({ x, y: 100, width: 440, height: 500 });
const cover = (box: Box) => ({ picture: () => ({ ground: 'black', image: 1 }), measure: (done: (spot: Box) => void) => done(box) });

function stage() {
  const grown: Growth[] = [];
  const left: Growth[] = [];
  noteStage({
    busy: () => false,
    holds: box => box.x === 0,
    grow: (growth, open) => { grown.push(growth); open(); },
    uncover: () => {},
    shrink: (growth, leave) => { left.push(growth); leave(); },
  });
  return { grown, left };
}

it('a scene grows from the card on screen, not from the same card on the next page of a pager, and goes back to it', () => {
  const { grown, left } = stage();
  noteCover('ark', cover(at(0)));
  noteCover('ark', cover(at(-440)));
  const open = vi.fn();
  openFromCover('ark', open);
  expect(grown.map(({ box }) => box)).toEqual([at(0)]);
  const [from] = open.mock.calls[0];
  leaveToCover(from, () => {});
  expect(left).toEqual(grown);
});

it('a scene does not open over another page when its card\'s page is left while the picture grows', () => {
  const uncover = vi.fn();
  let grownFull = () => {};
  noteStage({ busy: () => false, holds: () => true, grow: (_, open) => { grownFull = open; }, uncover, shrink: () => {} });
  const leavePage = noteCover('rain', cover(at(0)));
  const open = vi.fn();
  openFromCover('rain', open);
  leavePage();
  grownFull();
  expect(open).not.toHaveBeenCalled();
  expect(uncover).toHaveBeenCalledOnce();
});

it('a scene with no card on screen opens and closes as any page', () => {
  const { grown, left } = stage();
  noteCover('sea', cover(at(-440)));
  const open = vi.fn();
  const leave = vi.fn();
  openFromCover('sea', open);
  expect(open).toHaveBeenCalledExactlyOnceWith();
  leaveToCover(undefined, leave);
  expect(leave).toHaveBeenCalledOnce();
  expect([...grown, ...left]).toEqual([]);
});
