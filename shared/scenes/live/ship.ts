import { clamp, ease, lerp, type Frame, type Pen, type Rgb } from './pen';
import { overPages, startsOf } from './shots';
import { stand } from './stand';

export const LEVEL = 1480;
const AT_SEA = [5, 6, 6, 11];
const [, , OPENING, DRAWING] = startsOf(AT_SEA);
const READ = 7;
const EDGE: Rgb = [74, 42, 32];
const BEAM: Rgb = [154, 92, 48];
const CORD: Rgb = [91, 58, 36];

function drift(clock: number, i: number, wide: number) {
  'worklet';
  return Math.sin(clock * (0.34 + i * 0.05) + i * 1.9) * wide;
}
function heave(clock: number, i: number, tall: number) {
  'worklet';
  return Math.sin(clock * (0.62 + i * 0.04) + i * 1.3) * tall;
}
function waves(pen: Pen, names: readonly string[], first: number, clock: number, wide: number, tall: number, wind: number) {
  'worklet';
  names.forEach((name, i) => pen.layer(name, 1, drift(clock, i + first, wide) + wind * 90, heave(clock, i + first, tall)));
}
function afloat(pen: Pen, x: number, y: number, size: number, clock: number, wind: number, tilt = 0, cut = 0, sway = 1) {
  'worklet';
  const at = y + heave(clock, 0, 7 * sway);
  pen.turned(x, at, tilt + Math.sin(clock * 0.55) * 0.016 * sway + wind * 0.35 * sway, size, () => {
    pen.within(x, at - 200, 1, 0.82, 0, () => {
      pen.layer('rig', 1, x, at);
      pen.within(x, at, 1, 1, Math.sin(clock * 0.7) * 0.012 - wind * 0.4, () => pen.layer('sail', 1, x, at));
    });
    pen.layer('body', 1, x, at);
    pen.layer('cut', cut, x, at);
  });
}
function beam(pen: Pen, points: readonly number[], alpha: number) {
  'worklet';
  pen.streaks(points, 12, EDGE, alpha);
  pen.streaks(points, 7, BEAM, alpha);
}

const sea: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const open = ease((grown - OPENING - 0.2) / 2.4), size = lerp(0.86, 1, ease((grown - OPENING) / 3));
  const x = lerp(620, 520, ease(grown / (OPENING + 0.5))), y = LEVEL + 20;
  pen.layer('sky');
  stand(pen, 'sun', 210, 1010);
  stand(pen, 'cloud0', 860 - grown * 2.4 + wind * 300, 1130, 1, 0.9);
  stand(pen, 'cloud1', 180 + grown * 1.6 + wind * 300, 1236, 1, 0.7);
  waves(pen, ['back0', 'back1'], 0, clock, 26, 5, wind);
  pen.layer('depth', open);
  afloat(pen, x, y, size, clock, wind, 0, open, 1 - open * 0.6);
  for (let i = 0; i < 2; i++) pen.layer(`front${i}`, i ? 1 - open * 0.5 : 1 - open, drift(clock, i + 2, 40) + wind * 90, heave(clock, i + 2, 8));
  const drawn = grown - DRAWING - 0.6, shown = clamp(drawn + 0.6);
  if (shown > 0) {
    const over = x - 446 * size, rail = y - 368 * size, top = rail - 60;
    const across = ease((drawn - 5.4) / 1.4), down = ease(drawn / 2.4) - ease((drawn - 3) / 2.4);
    const cx = lerp(over, x - 6 * size, across), cy = lerp(rail + 26, LEVEL - 26, down) + ease((drawn - 6.8) / 2.2) * 330 * size;
    beam(pen, [x - 380 * size, y - 300 * size, over, top, over, top, x - 6 * size, top - 6], shown);
    pen.streaks([cx, top, cx, cy + 4], 4, CORD, shown);
    stand(pen, 'pail', cx, cy, shown, 0.8 * size);
    stand(pen, 'drawn', cx, cy + 40 * size, ease((drawn - 2.6) / 0.6), 0.8 * size);
  }
  pen.layer('wall');
};

const hold: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.turned(560, 1240, Math.sin(clock * 0.55) * 0.008 + wind * 0.2, 1 + 0.05 * ease(grown / (READ + 1)), () => {
    pen.layer('room');
    stand(pen, 'mark', 546, 1180, ease((grown - 2.4) / 2.2) * 0.9);
    stand(pen, 'adze', 690, 1500, 1, 1, 0.1);
    pen.layer('ray', 0.9 + 0.1 * Math.sin(clock * 0.9));
  });
  pen.layer('wall');
};

const sink: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const under = ease(grown / READ);
  pen.layer('sky');
  stand(pen, 'cloud1', 760 - grown * 5 + wind * 400, 960, 1, 1.3);
  stand(pen, 'cloud0', 240 - grown * 4 + wind * 400, 1040, 1, 1.2);
  stand(pen, 'cloud2', 900 - grown * 3 + wind * 400, 1170, 1, 0.9);
  waves(pen, ['back0'], 0, clock, 40, 10, wind);
  afloat(pen, 540, LEVEL + lerp(90, 420, under), 0.86, clock, wind, lerp(0.06, 0.34, under));
  waves(pen, ['front0', 'front1'], 1, clock, 56, 12, wind);
  pen.layer('wall');
};

const safe: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const home = ease(grown / (READ + 1));
  pen.layer('sky');
  stand(pen, 'sun', 830, lerp(1120, 1020, home));
  stand(pen, 'cloud0', 300 + grown * 2 + wind * 300, 1070, 1, 0.9);
  stand(pen, 'cloud1', 720 - grown * 2 + wind * 300, 1220, 1, 0.6);
  pen.layer('coast');
  waves(pen, ['back0', 'back1'], 0, clock, 24, 4, wind);
  afloat(pen, lerp(700, 590, home), LEVEL + 34, 0.86, clock, wind);
  waves(pen, ['front0', 'front1'], 2, clock, 34, 6, wind);
  pen.layer('wall');
};

export const shipShots = [
  ...overPages(0, sea, ['sea'], AT_SEA),
  ...overPages(1, hold, ['hold', 'sea'], [READ]),
  ...overPages(2, sink, ['sea', 'sink'], [READ]),
  ...overPages(3, safe, ['safe', 'sea'], [READ]),
];
