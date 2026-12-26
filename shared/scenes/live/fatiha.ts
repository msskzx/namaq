import { clamp, ease, HEIGHT, seeded, WIDTH, type Frame, type Pen } from './pen';
import { startsOf, type Shot } from './shots';

const PAGES = 24;
const READING = 6;
const LIGHTS = ['night', 'early', 'dawn', 'day'] as const;
const ROADS = ['', 'roadEarly', 'roadDawn', 'roadDay'] as const;
const PAGES_A_LIGHT = PAGES / (LIGHTS.length - 1);
const FIRST_ROAD = 12;
const STARS_GONE = 60;
const STAR = [236, 230, 212] as const;
const LOWEST_STAR = 1130;
const MARGIN = 150;
const random = seeded(21);
const STARS = Array.from({ length: 170 }, () => ({ x: random() * WIDTH, y: random() ** 1.25 * LOWEST_STAR, size: 1.1 + random() * 1.5, bright: 0.35 + 0.6 * random(), phase: random() * 6 }))
  .filter(({ x, y }) => y < 120 || x < MARGIN || x > WIDTH - MARGIN);

function layers(pen: Pen, names: readonly string[], grown: number, alpha: number) {
  'worklet';
  const light = clamp(grown / READING / PAGES_A_LIGHT, 0, LIGHTS.length - 1), from = Math.min(Math.floor(light), LIGHTS.length - 2), more = light - from;
  if (more < 1) pen.layer(names[from], alpha);
  if (more > 0) pen.layer(names[from + 1], alpha * more);
}

function stars(pen: Pen, clock: number, grown: number) {
  'worklet';
  const night = 1 - clamp(grown / STARS_GONE);
  if (night <= 0) return;
  for (const { x, y, size, bright, phase } of STARS) pen.dot(x, y, size, STAR, night * bright * (1 - y / HEIGHT) * (0.8 + 0.2 * Math.sin(clock * 0.7 + phase)));
}

const valley: Frame = (pen, { clock, grown }) => {
  'worklet';
  layers(pen, LIGHTS, grown, 1);
  stars(pen, clock, grown);
};

const road: Frame = (pen, { grown }) => {
  'worklet';
  layers(pen, LIGHTS, grown, 1);
  layers(pen, ROADS, grown, ease((grown - FIRST_ROAD * READING) / 3));
};

export const fatihaShots: Shot[] = startsOf(Array.from({ length: PAGES }, () => READING)).map((begin, page) => {
  const from = Math.floor(page / PAGES_A_LIGHT), to = Math.ceil((page + 1) / PAGES_A_LIGHT), walked = page >= FIRST_ROAD;
  const lit = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return { frame: walked ? road : valley, sheets: [...lit.map(i => LIGHTS[i]), ...(walked ? lit.map(i => ROADS[i]) : [])], length: READING, picture: 0, begin };
});
