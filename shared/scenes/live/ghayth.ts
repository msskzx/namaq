import { clamp, ease, HEIGHT, lerp, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since } from './shots';
import { stand } from './stand';

export const GROUND_LINE = 1330;
export const HEM = 1764;
const READ = 7;
const COVERED = [6, 5];
const PALE_DROP: Rgb = [207, 224, 222];
const DEEP_DROP: Rgb = [143, 182, 198];
const MEADOW = [74, 168, 276, 390, 500].map(down => GROUND_LINE + down);

const drops = (seed: number, count: number) => {
  const random = seeded(seed);
  return Array.from({ length: count }, () => ({ x: random() * WIDTH, phase: random(), speed: 0.75 + random() * 0.45, colour: random() < 0.7 ? PALE_DROP : DEEP_DROP }));
};
const STORM = drops(5, 170), SHOWER = drops(8, 70), PASSING = drops(11, 80);

function falling(pen: Pen, rain: typeof STORM, clock: number, alpha: number, low: number, wind: number) {
  'worklet';
  if (alpha <= 0) return;
  const high = GROUND_LINE - 420;
  for (const { x, phase, speed, colour } of rain) {
    const y = lerp(high, low, (phase + clock * speed * 0.34) % 1), left = x + wind * (y - high) * 1.2, long = 34 * speed;
    const seen = alpha * clamp(Math.min(1, (y - high) / 70, (low - y) / 50));
    if (seen > 0) pen.shape([left, y, left + 5, y, left + 5 + wind * 40, y + long, left + wind * 40, y + long], colour, seen);
  }
}
function breeze(clock: number, i: number) {
  'worklet';
  return Math.sin(clock * 0.75 + i * 1.1) * 0.05 + Math.sin(clock * 0.41 + i * 2.3) * 0.03;
}
function rooted(pen: Pen, name: string, x: number, y: number, height: number, lean: number) {
  'worklet';
  if (height > 0) pen.within(x, y, 1, height, -lean, () => pen.layer(name, 1, x, y));
}
function hemmed(pen: Pen) {
  'worklet';
  pen.layer('foot');
}

const dry: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const come = grown / READ;
  pen.layer('sky');
  stand(pen, 'sun', 270, 1010, 1, 1, Math.sin(clock * 0.2) * 0.02);
  stand(pen, 'cloud1', 1130 - come * 150 + wind * 300, 960);
  pen.layer('far');
  stand(pen, 'cloud0', 1240 - come * 330 + wind * 400, 1090);
  pen.layer('near');
  hemmed(pen);
};

const rain: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('far');
  pen.layer('near');
  falling(pen, STORM, clock, ease(grown / 1.6), GROUND_LINE + 360, wind);
  stand(pen, 'cloud2', 560 + grown * 3 + wind * 300, 900);
  stand(pen, 'cloud0', 230 + grown * 7 + wind * 400, 960);
  stand(pen, 'cloud1', 900 - grown * 6 + wind * 400, 985);
  hemmed(pen);
};

const pure: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('sky');
  stand(pen, 'cloud0', 280 + grown * 5 + wind * 300, 985);
  stand(pen, 'cloud1', 850 + grown * 4 + wind * 300, 1080);
  pen.layer('far');
  pen.layer('near');
  falling(pen, SHOWER, clock, 0.9 * (1 - ease((grown - 2) / 2.2)), GROUND_LINE + 330, wind);
  MEADOW.forEach((y, i) => rooted(pen, `row${i}`, 0, y, ease((grown - 0.7 - i * 0.35) / 3.6), breeze(clock, i) - wind));
  hemmed(pen);
};

const rock: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const top = GROUND_LINE + 44 + (1 - since(grown, 0, 0.3, 3.4)) * 206;
  pen.layer('sky');
  pen.layer('far');
  pen.layer('ledge');
  pen.clipped([0, top, WIDTH, top, WIDTH, top + 400, 0, top + 400], () => pen.layer('water', 1, Math.sin(clock * 0.6) * 3 + wind * 60));
  pen.layer('plots', since(grown, 0, 3.6, 1.8));
  for (let i = 0; i < 2; i++) rooted(pen, `crop${i}`, 0, GROUND_LINE + 366 + i * 62, since(grown, 0, 4.6 + i * 0.4, 3), breeze(clock, i) - wind);
  stand(pen, 'pail', 886, GROUND_LINE + 26, since(grown, 0, 3.2, 1));
  hemmed(pen);
};
const GREW = 8;

const POOLS = [[360, 130, 0.7], [760, 230, 0.9], [330, 330, 1]];
const plain: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const clears = 1 - since(grown, 0, 2.6, 4.4);
  pen.layer('sky');
  stand(pen, 'cloud0', 300 - grown * 14 + wind * 300, 1010, clears);
  stand(pen, 'cloud1', 860 + grown * 12 + wind * 300, 1070, clears);
  pen.layer('near');
  falling(pen, PASSING, clock, 1 - ease((grown - 2) / 1.6), GROUND_LINE + 300, wind);
  POOLS.forEach(([x, down, size], i) => {
    const full = size * ease(grown / 2) * (1 - ease((grown - 2.6 - i * 0.7) / 3.4));
    if (full > 0.01) stand(pen, `pool${i}`, x, GROUND_LINE + down, 1, full);
  });
  hemmed(pen);
};

const gives: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const row = (i: number) => {
    'worklet';
    rooted(pen, `row${i}`, 0, MEADOW[i], 1, breeze(clock, i) - wind);
  };
  const tree = (name: string, x: number, down: number, late: number, i: number) => {
    'worklet';
    rooted(pen, name, x, GROUND_LINE + down, 0.6 + 0.4 * ease((grown - late) / 3), (breeze(clock, i) - wind) * 0.25);
  };
  pen.layer('sky');
  stand(pen, 'sun', 800, 1030);
  pen.layer('far');
  pen.layer('near');
  row(0);
  row(1);
  tree('tree2', 420, 130, 0.4, 6);
  pen.layer('stream');
  for (let i = 2; i < MEADOW.length; i++) {
    const left = 470 - (i - 2) * 60, right = 790 + (i - 2) * 40;
    pen.clipped([0, 0, left, 0, left, HEIGHT, 0, HEIGHT], () => row(i));
    pen.clipped([right, 0, WIDTH, 0, WIDTH, HEIGHT, right, HEIGHT], () => row(i));
  }
  tree('tree0', 200, 250, 0, 4);
  tree('tree1', 920, 270, 0.2, 5);
  hemmed(pen);
};

const bare: Frame = (pen, { grown }) => {
  'worklet';
  pen.layer('sky');
  stand(pen, 'sun', 540, lerp(1100, 1270, ease(grown / READ)));
  pen.layer('far');
  pen.layer('near');
  hemmed(pen);
};

const sheet: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const top = lerp(HEM, GROUND_LINE + 24, since(grown, 0, 0.4, 3.4) * (1 - since(grown, COVERED[0], 0.2, 3)));
  pen.layer('sky');
  pen.layer('far');
  pen.layer('near');
  pen.clipped([0, top, WIDTH, top, WIDTH, HEIGHT, 0, HEIGHT], () => pen.within(WIDTH / 2, 0, 1.02, 1, 0, () => pen.layer('water', 1, Math.sin(clock * 0.5) * 6 + wind * 60)));
  hemmed(pen);
};

export const ghaythShots = [
  ...overPages(0, dry, ['dry'], [READ]),
  ...overPages(1, rain, ['dry', 'rain'], [READ]),
  ...overPages(2, pure, ['dry', 'pure'], [READ]),
  ...overPages(3, rock, ['dry', 'rock'], [GREW]),
  ...overPages(4, plain, ['dry', 'plain'], [GREW]),
  ...overPages(5, gives, ['dry', 'gives'], [READ]),
  ...overPages(6, bare, ['bare', 'dry'], [READ]),
  ...overPages(7, sheet, ['dry', 'sheet'], COVERED),
];
