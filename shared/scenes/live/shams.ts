import { clamp, dimmed, ease, lerp, ridge, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { clearOfWords, overPages, since, startsOf } from './shots';

const HORIZON = 1240;
const LIGHTS = ['forenoon', 'dusk', 'day', 'night', 'dawn', 'day', 'forenoon', 'forenoon', 'forenoon', 'forenoon'];
const LENGTHS = [6, 7.4, 4, 4, 4, 4, 4, 1, 1, 1];
const STARTS = startsOf(LENGTHS);
const LAST_NIGHT = STARTS[6];
const SHADE: Rgb = [22, 26, 56];
const STAR: Rgb = [205, 214, 244];
const BRIGHT: Rgb = [255, 233, 184];
const GLINTS: Record<string, Rgb> = { sun: [255, 246, 216], dusk: [255, 208, 138], night: [143, 159, 208] };
const REEDS_OF: Record<string, readonly (readonly Rgb[])[]> = {
  forenoon: [[[86, 128, 63], [125, 145, 69], [63, 108, 72]], [[168, 179, 86], [201, 192, 98], [134, 163, 82]]],
  dusk: [[[48, 60, 70], [62, 68, 66], [44, 50, 80]], [[106, 100, 80], [127, 110, 78], [86, 88, 106]]],
  day: [[[76, 140, 62], [120, 164, 68], [58, 120, 72]], [[178, 204, 82], [214, 216, 98], [138, 188, 80]]],
  night: [[[12, 22, 44], [17, 28, 48], [12, 18, 48]], [[26, 44, 66], [32, 50, 74], [24, 38, 68]]],
  dawn: [[[88, 117, 84], [118, 130, 90], [70, 98, 96]], [[176, 172, 104], [203, 184, 116], [143, 159, 102]]],
};

export const shoreline = (x: number) => 1316 + Math.sin(x * 0.006 + 1) * 16 + (x < 420 ? (420 - x) * 0.09 : 0);
export const bank = (x: number) => 1610 + Math.sin(x * 0.005 + 2) * 34 - clamp((x - 560) / 520) * 95;
export const HILLS = ridge(-40, WIDTH + 40, HORIZON, 210, 27, 44);
const OVER_HILLS = [-40, 0, ...HILLS, WIDTH + 40, 0];

const random = seeded(9);
const GLINT = Array.from({ length: 260 }, () => ({ x: random() * WIDTH, y: 1330 + random() * 250, turn: random() * Math.PI * 2, size: random() }))
  .filter(({ x, y, size }) => y >= shoreline(x) + 6 && y <= bank(x) - 6 && !(x < 420 && y > 1340 && size < 0.8));
const STARS = Array.from({ length: 170 }, () => ({ x: random() * WIDTH, y: 40 + random() * 1080, size: random(), turn: random() })).filter(star => clearOfWords(star) && (star.y < 1010 || star.x > 440));
const REEDS = Array.from({ length: 64 }, () => {
  const x = 560 + random() * 520;
  return { x, y: bank(x) + 20 + random() * 60, height: 90 + random() * 120, turn: random() * Math.PI * 2, tone: random() };
});

function weightsAt(grown: number) {
  'worklet';
  const weight: Record<string, number> = { forenoon: 1, dusk: 0, day: 0, night: 0, dawn: 0 };
  for (let i = 1; i < LIGHTS.length; i++) {
    if (LIGHTS[i] === LIGHTS[i - 1] || grown < STARTS[i]) continue;
    const k = since(grown, STARTS[i], 0, 3.2);
    for (const name in weight) weight[name] *= 1 - k;
    weight[LIGHTS[i]] += k;
  }
  return weight;
}

function reeds(pen: Pen, weight: Record<string, number>, clock: number, wind: number) {
  'worklet';
  for (let part = 0; part < 4; part++) {
    for (let tone = 0; tone < 3; tone++) {
      const colour = [0, 0, 0], ends: number[] = [];
      for (const name in weight) REEDS_OF[name][part > 2 ? 1 : 0][tone].forEach((v, c) => { colour[c] += v * weight[name]; });
      for (const reed of REEDS) {
        if (Math.floor(reed.tone * 3) !== tone) continue;
        const sway = Math.sin(clock * 0.9 + reed.turn + reed.x * 0.01) * 0.05 + (reed.tone - 0.5) * 0.25 + wind * 3, up = (part + 0.5) / 4;
        const x = reed.x + Math.sin(sway) * reed.height * up * up * 1.4, y = reed.y - reed.height * up;
        const lean = sway * (0.6 + up), half = reed.height / 6.4;
        ends.push(x - Math.sin(lean) * half, y + Math.cos(lean) * half, x + Math.sin(lean) * half, y - Math.cos(lean) * half);
      }
      pen.streaks(ends, 9 - part * 1.8, [colour[0], colour[1], colour[2]], 1);
    }
  }
}

const pond: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const weight = weightsAt(grown);
  let below = LIGHTS[0];
  pen.layer(below);
  for (let i = 1; i < LIGHTS.length; i++) {
    if (LIGHTS[i] === below || grown < STARTS[i]) continue;
    below = LIGHTS[i];
    pen.layer(below, since(grown, STARTS[i], 0, 3.2));
  }
  const { night, dusk } = weight, late = grown >= STARTS[2];
  if (night > 0.02)
    for (const star of STARS) pen.dot(star.x, star.y, 1.7 + star.size * 2.4, star.size > 0.8 ? BRIGHT : STAR, night * (0.45 + 0.5 * star.size) * (0.85 + 0.15 * Math.sin(clock * (0.6 + star.turn) + star.turn * 9)));
  if (!late) pen.layer('sunHigh', Math.pow(weight.forenoon, 2.5), 800, lerp(1130, 1010, ease(grown / LENGTHS[0])));
  const down = since(grown, STARTS[1], 0, 7);
  if (dusk > 0) {
    pen.clipped(OVER_HILLS, () => pen.layer('sunLow', dusk, 640, lerp(1040, 1170, down)));
    pen.layer('moon', dusk * since(grown, STARTS[1], 1.4, 2.4), 760, lerp(860, 950, down));
  }
  if (late) pen.layer('sunHigh', Math.pow(weight.day + (grown >= LAST_NIGHT ? weight.forenoon : 0), 2.5), 770, lerp(960, 1010, since(grown, LAST_NIGHT, 0, 3.2)));
  const gold = dusk > 0.5 ? GLINTS.dusk : night > 0.5 ? GLINTS.night : GLINTS.sun, column = dusk > 0.4 ? 640 : night > 0.4 ? -900 : 790;
  for (const { x, y, turn, size } of GLINT) {
    const off = (x - column) / (70 + (y - 1300) * 0.35);
    const alpha = (0.12 + Math.exp(-off * off) * 0.8) * (0.5 + 0.5 * Math.sin(clock * (0.9 + size) + turn));
    const at = x + Math.sin(clock * 0.5 + turn) * 10 + wind * 260, half = 17 + size * 22;
    if (alpha > 0.03) pen.streaks([at - half, y, at + half, y], 5 + size * 4, gold, alpha);
  }
  reeds(pen, weight, clock, wind);
  dimmed(pen, SHADE, 0.62);
};

export const shamsShots = overPages(0, pond, ['pond'], LENGTHS);
