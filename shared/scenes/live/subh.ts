import { lerp, seeded, WIDTH, type Frame, type Rgb } from './pen';
import { overPages, since, startsOf } from './shots';

const LIGHTS = ['dawn', 'dawn', 'dusk', 'night', 'moonlit', 'moonlit', 'deep', 'deep', 'deep', 'deep', 'deep', 'starlit', 'day'];
const LENGTHS = [0, 0, 5, 5, 7, 0, 5, 0, 0, 0, 0, 5, 8];
const STARTS = startsOf(LENGTHS);
const CHANGES = LIGHTS.flatMap((light, i) => (light !== LIGHTS[i - 1] ? [{ light, start: STARTS[i], length: LENGTHS[i] - 0.4 }] : []));
const MOON: readonly [number, number] = [430, 1306];
const HALO: Rgb = [150, 172, 200];
const STAR: Rgb = [226, 234, 246];

const random = seeded(77);
const STARS = Array.from({ length: 80 }, () => ({ x: random() * WIDTH, y: 1040 + random() * 300, size: 1.2 + random() * 2, turn: random() * Math.PI * 2 }));

const pass: Frame = (pen, { grown, clock }) => {
  'worklet';
  let moonlit = 0, starlit = 0, covered = 0;
  for (let i = 1; i < CHANGES.length; i++) if (since(grown, CHANGES[i].start, 0, CHANGES[i].length) >= 1) covered = i;
  for (let i = covered; i < CHANGES.length; i++) {
    const { light, start, length } = CHANGES[i], come = i ? since(grown, start, 0, length) : 1;
    pen.layer(light, come);
    moonlit = light === 'moonlit' ? come : moonlit * (1 - come);
    starlit = light === 'starlit' ? come : starlit * (1 - come);
  }
  if (moonlit > 0) {
    const [x, y] = MOON, risen = lerp(y + 26, y, moonlit);
    pen.glow(x, risen, 230, [HALO, HALO, HALO], [0.42 * moonlit, 0.16 * moonlit, 0], [0.2, 0.5, 1]);
    pen.layer('moon', moonlit, x, risen);
  }
  if (starlit > 0) for (const { x, y, size, turn } of STARS) if (y < 1180 || Math.abs(x - 590) < 240) pen.dot(x, y, size, STAR, starlit * (0.55 + 0.3 * Math.sin(clock * 0.7 + turn)));
};

export const subhShots = overPages(0, pass, ['pass'], LENGTHS);
