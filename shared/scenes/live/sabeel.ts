import { clamp, ease, lerp, seeded, type Frame, type Rgb } from './pen';
import { overPages } from './shots';
import { stand } from './stand';

const STAR: Rgb = [244, 234, 214];
const PAGES = [5, 7];
const READ = 7;

export function boughs(seed: number, size: number) {
  const random = seeded(seed), wood: number[][] = [], tips: number[][] = [];
  const grow = (x: number, y: number, turn: number, length: number, width: number, forks: number) => {
    const ex = x + Math.cos(turn) * length, ey = y + Math.sin(turn) * length;
    const mx = (x + ex) / 2 + (random() - 0.5) * length * 0.24, my = (y + ey) / 2 + (random() - 0.5) * length * 0.14;
    wood.push([x, y, mx, my, ex, ey, width]);
    if (forks < 3) tips.push([ex, ey, forks]);
    if (!forks) return;
    const kids = forks > 3 ? 3 : 2;
    for (let i = 0; i < kids; i++) grow(ex, ey, lerp(turn, -Math.PI / 2, 0.12) + (i - (kids - 1) / 2) * (0.62 + random() * 0.3), length * (0.68 + random() * 0.14), width * 0.62, forks - 1);
  };
  grow(0, 0, -Math.PI / 2 + 0.07, 190 * size, 40 * size, 5);
  return { wood, tips };
}
export const TREE_SEED = 21;

const loosened = seeded(17);
const TIPS = boughs(TREE_SEED, 1).tips;
const LOOSE = Array.from({ length: 16 }, (_, i) => ({ tip: TIPS[Math.floor(loosened() * TIPS.length)], at: i * 0.5 + loosened() * 0.5, drift: loosened() }));
const FALL = 5.5;
const starry = seeded(17);
const STARS = Array.from({ length: 40 }, () => ({ x: starry() * 1080, y: 700 + starry() * 330, radius: 1.6 + starry() * 2.4, late: starry() }));

type Hour = { discY: number; sinks?: number; near?: boolean; risen?: boolean; starry?: boolean; shedding?: boolean };
const hour = ({ discY, sinks = 0, near = false, risen = false, starry: nightly = false, shedding = false }: Hour): Frame => (pen, { grown, clock, wind }) => {
  'worklet';
  const x = near ? 700 : 840, y = near ? 1700 : 1560;
  pen.layer('sky');
  if (nightly) STARS.forEach((star, i) => {
    const on = 0.6 * ease((grown - 1.2 - star.late * 3) / 2) * (0.75 + 0.25 * Math.sin(clock * 0.8 + i));
    if (on > 0) pen.dot(star.x, star.y, star.radius, STAR, on);
  });
  stand(pen, 'disc', 250, discY + sinks * ease(grown / (READ + 3)), risen ? 1 : ease((grown - 1.2) / 1.2));
  pen.layer('far');
  pen.layer('mist', 0.8, 420 + Math.sin(clock * 0.11) * 90 + wind * 500, 1200);
  pen.layer('mid');
  pen.layer('mist', 0.7, 700 - Math.sin(clock * 0.13 + 1) * 110 + wind * 700, 1262);
  pen.layer('close');
  pen.layer('field');
  stand(pen, 'wood', x, y);
  for (let i = 0; i < 3; i++) pen.within(x, y, 1, 1, -Math.sin(clock * (0.62 + i * 0.13) + i * 1.7) * 0.007 - wind * 0.4, () => pen.layer(`leaves${i}`, 1, x, y));
  if (shedding) LOOSE.forEach(({ tip, at, drift }, i) => {
    const down = clamp((grown - at) / FALL);
    if (down <= 0) return;
    const aside = 1 - Math.pow(1 - down, 1.4);
    stand(pen, 'leaf', x + tip[0] + Math.sin(down * 7 + i) * 38 - aside * (60 + drift * 170), lerp(y + tip[1], y + 20 + drift * 130, down), Math.min(1, down * 8), 1, down * 5 * (drift - 0.3) + i);
  });
  if (!near) stand(pen, 'pack', x - 96, y + 58, 1, 0.86);
};

export const sabeelShots = [
  ...overPages(0, hour({ discY: 900, risen: true }), ['road'], PAGES),
  ...overPages(1, hour({ discY: 1190, sinks: 110, starry: true }), ['dusk'], [READ]),
  ...overPages(2, hour({ discY: 1010, sinks: -90 }), ['dawn'], [READ]),
  ...overPages(3, hour({ discY: 900, near: true }), ['tree'], [READ]),
  ...overPages(4, hour({ discY: 1080, sinks: 110, near: true, shedding: true }), ['eve'], [READ + 4]),
];
