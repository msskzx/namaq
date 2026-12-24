import { clamp, ease, HEIGHT, lerp, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since, startsOf } from './shots';
import { stand } from './stand';

export const RIVERBANK = 1400;
const ASKED = [5, 5, 12];
const [, , FIRST_WASH] = startsOf(ASKED);
const WASHED = [5, 6];
const TURNING = 2.6;
const DUSK: Rgb = [38, 48, 92];
const TIMES = [
  { x: 960, y: 1190, sky: 'dawn', disc: 'low', dark: 0.3 },
  { x: 610, y: 800, sky: 'day', disc: 'high', dark: 0 },
  { x: 330, y: 890, sky: 'day', disc: 'high', dark: 0.04 },
  { x: 130, y: 1330, sky: 'sunset', disc: 'low', dark: 0.24 },
  { x: 560, y: 830, sky: 'night', disc: 'moon', dark: 0.56 },
];
const BED = [0, RIVERBANK + 74, WIDTH, RIVERBANK + 74, WIDTH, HEIGHT, 0, HEIGHT];

function breeze(clock: number, i: number, k = 1) {
  'worklet';
  return (Math.sin(clock * 0.8 + i * 1.7) * 0.6 + Math.sin(clock * 0.43 + i) * 0.4) * 0.03 * k;
}
function leaning(pen: Pen, name: string, x: number, y: number, lean: number, alpha = 1) {
  'worklet';
  if (alpha > 0) pen.within(x, y, 1, 1, lean, () => pen.layer(name, alpha, x, y));
}
function flow(pen: Pen, clock: number, wind: number) {
  'worklet';
  pen.layer('water');
  pen.clipped(BED, () => {
    for (let i = 0; i < 2; i++) pen.layer(`stream${i}`, 1, ((clock * (26 + i * 16) + wind * 300 + WIDTH) % WIDTH) - WIDTH, Math.sin(clock * 0.5 + i) * 3);
  });
}
function bankside(pen: Pen, clock: number, wind: number) {
  'worklet';
  leaning(pen, 'farTrunk', 330, RIVERBANK + 10, 0);
  leaning(pen, 'farCrown', 296, RIVERBANK - 347.2, breeze(clock, 3) + wind);
  pen.layer('land');
  flow(pen, clock, wind);
  leaning(pen, 'trunk', 190, RIVERBANK + 50, 0);
  leaning(pen, 'crown', 240, RIVERBANK - 363.6, breeze(clock, 1) + wind);
  leaning(pen, 'reeds', 0, RIVERBANK + 30, breeze(clock, 5, 1.6) + wind * 1.5);
}

const door: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const hours = clamp((grown - FIRST_WASH - 0.6) / TURNING, 0, 4), now = Math.min(4, Math.floor(hours)), next = Math.min(4, now + 1);
  const from = TIMES[now], to = TIMES[next], go = ease((hours - now - 0.45) / 0.55);
  pen.layer(from.sky);
  if (to.sky !== from.sky) pen.layer(to.sky, go);
  const night = from.disc === 'moon' ? 1 : to.disc === 'moon' ? go : 0;
  pen.layer('stars', night * 0.9);
  if (from.disc !== 'moon') {
    const sets = to.disc === 'moon', x = lerp(from.x, sets ? from.x : to.x, go), y = lerp(from.y, sets ? 1450 : to.y, go);
    stand(pen, 'high', x, y);
    stand(pen, 'low', x, y, lerp(from.disc === 'low' ? 1 : 0, to.disc === 'low' ? 1 : 0, go));
  }
  stand(pen, 'moon', 560, lerp(880, 830, night), night);
  bankside(pen, clock, wind);
  const dark = lerp(from.dark, to.dark, go);
  pen.shade(950, 350, DUSK, DUSK, 0, dark);
  pen.shade(1300, HEIGHT - 1300, DUSK, DUSK, dark, dark);
};

const cloth: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const lean = breeze(clock, 2, 0.9) - wind;
  pen.layer('back');
  pen.layer('posts');
  leaning(pen, 'robe', 520, 846, lean);
  leaning(pen, 'stain', 520, 846, lean, 1 - since(grown, WASHED[0], 0, 3.2));
  flow(pen, clock, wind);
  leaning(pen, 'grass', 0, RIVERBANK + 30, breeze(clock, 5, 1.6) + wind * 1.5);
};

const five: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  pen.layer('day');
  for (let i = 0; i < 5; i++) {
    const come = since(grown, 0, 0.8 + i * 0.55, 0.9);
    stand(pen, `seal${i}`, 815 - i * 152, 800 + (1 - come) * 18, come);
  }
  bankside(pen, clock, wind);
};

export const riverShots = [...overPages(0, door, ['door'], ASKED), ...overPages(1, cloth, ['cloth', 'door'], WASHED), ...overPages(2, five, ['door', 'five'], [6])];
