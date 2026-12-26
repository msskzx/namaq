import { type Frame, type Rgb } from './pen';
import { overPages, since, startsOf } from './shots';

const LENGTHS = [1, ...Array<number>(14).fill(5)];
const STEP = 1200 / (LENGTHS.length - 1);
const STARTS = startsOf(LENGTHS);
const NIGHT: Rgb = [12, 18, 43];

const hills: Frame = (pen, { grown }) => {
  'worklet';
  let walked = 0;
  for (let i = 1; i < STARTS.length; i++) walked += since(grown, STARTS[i], 0, LENGTHS[i] - 0.4);
  pen.shade(0, 1002, NIGHT, NIGHT, 1, 1);
  pen.layer('land', 1, -STEP * walked, 0);
};

export const nasShots = overPages(0, hills, ['hills'], LENGTHS);
