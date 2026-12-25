import { type Frame, type Rgb } from './pen';
import { overPages, since, startsOf } from './shots';
import { onBlack, still, stillPages, strip } from './strip';

const DARK: Rgb = [26, 13, 24];
const DAY: Rgb = [255, 226, 176];
const EVENING: Rgb = [70, 34, 78];
const SEAT = { x: 540, y: 1280, turn: -0.045, size: 1.08 };
const LEAF = { left: 330, right: 742, top: 910, foot: 1704 };
const AJAR = 1.16;
const DOOR_LENGTHS = [3.4, 4, 5];
const [FIRST, SECOND, THIRD] = startsOf(DOOR_LENGTHS);

const door: Frame = (pen, { grown }) => {
  'worklet';
  const open = since(grown, FIRST, 0.9, 1.5) - since(grown, SECOND, 0, 0.9) + since(grown, SECOND, 1.6, 1.5) - since(grown, THIRD, 0, 0.9) + since(grown, THIRD, 2.6, 1.6);
  const angle = open * AJAR, shut = Math.cos(angle), free = LEAF.left + (LEAF.right - LEAF.left) * shut, thick = 22 * Math.sin(angle);
  onBlack(pen);
  pen.layer('porch');
  pen.turned(SEAT.x, SEAT.y, SEAT.turn, SEAT.size, () => {
    pen.within(LEAF.left, SEAT.y, shut, 1, 0, () => pen.layer('leaf'));
    pen.shape([LEAF.left, LEAF.top, free, LEAF.top, free, LEAF.foot, LEAF.left, LEAF.foot], DARK, 0.42 * open);
    if (thick > 1) pen.shape([free, LEAF.top, free + thick, LEAF.top, free + thick, LEAF.foot, free, LEAF.foot], EVENING, 1);
  });
  const later = since(grown, SECOND, 0, 1.2), last = since(grown, THIRD, 0, 1.2);
  pen.shade(620, 1300, DAY, DAY, 0.16 * (later - last), 0.16 * (later - last));
  pen.shade(620, 1300, EVENING, EVENING, 0.34 * last, 0.22 * last);
  pen.layer('edges');
};

export const hayaShots = strip([
  ...overPages(0, still, ['rooms'], stillPages(3)),
  ...overPages(1, door, ['door'], DOOR_LENGTHS),
  ...overPages(2, still, ['fronds'], stillPages(2)),
  ...overPages(3, still, ['ring'], stillPages(1)),
]);
