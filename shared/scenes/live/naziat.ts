import { clamp, dimmed, ease, HEIGHT, lerp, seeded, WIDTH, type Frame, type Pen, type Rgb } from './pen';
import { overPages, since, startsOf } from './shots';

export const HORIZON = 1330;
export const BANDS = { peak: 6, land: 11, water: 10, green: 12 };
const LENGTHS = [6, 5.4, 9, 6.2, 8, 6.8, 1];
const [, RAISED, NIGHT, SPREAD, WATERED, PEAKS] = startsOf(LENGTHS);
const SUNKEN = -330;
const SHADE: Rgb = [16, 20, 54];
const EARTH: Rgb = [84, 71, 79];
const DARK: Rgb = [10, 14, 50];
const STAR: Rgb = [255, 240, 200];
const FOAM: Rgb = [234, 246, 240];

export const stream = (u: number): [number, number] => {
  'worklet';
  return [700 - Math.sin(u * 4.4) * 210 * (0.35 + u) - u * 120, HORIZON + 26 + Math.pow(u, 1.35) * 620];
};

const random = seeded(61);
const STARS = Array.from({ length: 90 }, () => ({ x: random() * WIDTH, y: 20 + random() * 1180, size: random() })).filter(({ y }) => y < 205 || y > 560);
const GLINT = Array.from({ length: 60 }, () => ({ along: random(), across: random() - 0.5, turn: random() * Math.PI * 2 }));

function laid(pen: Pen, name: string, bands: number, share: number, drop: number) {
  'worklet';
  if (share <= 0) return;
  for (let i = 0; i < bands; i++) {
    const down = ease(share * (bands + 1.5) / 2.5 - i / 2.5);
    if (down > 0) pen.layer(`${name}${i}`, clamp(down * 1.6), 0, -drop * (1 - down));
  }
}

const world: Frame = (pen, { grown, clock, wind }) => {
  'worklet';
  const raised = since(grown, RAISED, 0.2, 5), night = since(grown, NIGHT, 0, 2.6), noon = since(grown, NIGHT, 5.2, 3.6);
  const down = SUNKEN * (1 - raised), closer = 1.05 - 0.05 * ease(grown / LENGTHS[0]);
  pen.within(WIDTH / 2, HORIZON, closer, closer, 0, () => {
    pen.within(0, 0, 1, (HEIGHT + 200) / HEIGHT, 0, () => pen.layer('first', 1, 0, -10 + down * 0.25));
    if (noon < 1 && night > 0) {
      pen.layer('night', night);
      for (const star of STARS) pen.dot(star.x, star.y, 1.8 + star.size * 3, STAR, night * (0.55 + 0.4 * star.size) * (0.85 + 0.15 * Math.sin(clock * (0.6 + star.size) + star.x)));
    }
    pen.layer('noon', noon);
    pen.layer('sun', noon, 250, lerp(1210, 920, noon));
    const built = since(grown, PEAKS, 0, 6.4);
    for (let i = 0; i < 3; i++) laid(pen, `peak${i}-`, BANDS.peak, clamp(built * 1.5 - i * 0.24), -40);
    pen.shade(HORIZON + 26 + down, HEIGHT, EARTH, EARTH, 1, 1);
    pen.layer('bare', 1, 0, down);
    laid(pen, 'land', BANDS.land, since(grown, SPREAD, 0, 6), 46);
    laid(pen, 'water', BANDS.water, since(grown, WATERED, 0.1, 3.6), 30);
    laid(pen, 'green', BANDS.green, since(grown, WATERED, 1.8, 6), -24);
    const wet = since(grown, WATERED, 3.4, 1.4);
    if (wet > 0)
      for (const { along, across, turn } of GLINT) {
        const u = (along + clock * 0.035) % 1, [x, y] = stream(u), half = 10 + u * 35;
        const at = x + across * (14 + u * 130) + wind * 200 * u;
        pen.streaks([at - half, y, at + half, y + 1], 3 + u * 6, FOAM, wet * (0.35 + 0.35 * Math.sin(clock * 1.4 + turn)));
      }
    const dark = 0.62 * night * (1 - noon);
    if (dark > 0) pen.shade(HORIZON + down, HEIGHT, DARK, DARK, dark, dark);
  });
  dimmed(pen, SHADE, 0.6);
};

export const naziatShots = overPages(0, world, ['world'], LENGTHS);
