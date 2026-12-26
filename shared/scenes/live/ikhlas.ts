import type { Frame } from './pen';
import { overPages, since } from './shots';

export const RIBBONS = ['ahkam', 'akhbar', 'tawhid'] as const;
export const SPREAD = { at: [710, 540, 370], top: 1490, end: 1637 };
const PAGES = 17;
const NAMED = 11;
const STILL = 0;
const UNROLLED = 4.5;
const HALF = 60;
const FRINGE = 24;

const shelf: Frame = pen => {
  'worklet';
  pen.layer('room');
};

const ribbons: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('room');
  for (let i = 0; i < RIBBONS.length; i++) {
    const x = SPREAD.at[i], down = since(grown, 0, 0.3 + i * 0.7, 1.3), foot = SPREAD.top + (SPREAD.end + FRINGE - SPREAD.top) * down;
    if (down <= 0) continue;
    const sway = down * (Math.sin(clock * 0.8 + i * 1.3) * 0.008 + wind);
    pen.within(x, SPREAD.top, 1, 1, sway, () => {
      'worklet';
      pen.clipped([x - HALF, SPREAD.top, x + HALF, SPREAD.top, x + HALF, foot, x - HALF, foot], () => {
        'worklet';
        pen.layer(RIBBONS[i]);
      });
    });
    pen.layer(`${RIBBONS[i]}Name`, since(grown, 0, 1.2 + i * 0.7, 0.8));
  }
};

export const ikhlasShots = Array.from({ length: PAGES }, (_, page) => overPages(0, page === NAMED ? ribbons : shelf, ['shelf'], [page === NAMED ? UNROLLED : STILL])[0]);
