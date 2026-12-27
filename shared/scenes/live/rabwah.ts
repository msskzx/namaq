import { clamp, ease, lerp, seeded, type Frame, type Pen, type Rgb } from './pen';
import { overPages } from './shots';

export const HORIZON = 1252;
const RIVER = [[640, HORIZON + 4], [600, 1290], [672, 1340], [560, 1420], [404, 1520], [470, 1650], [640, 1790], [600, 1960]];
const BENDS = 14;
export const COURSE = RIVER.slice(0, -1).flatMap((from, i) => {
  const before = RIVER[Math.max(0, i - 1)], to = RIVER[i + 1], after = RIVER[Math.min(RIVER.length - 1, i + 2)];
  return Array.from({ length: BENDS }, (_, k) => {
    const t = k / BENDS;
    return [0, 1].map(m => 0.5 * (2 * from[m] + (to[m] - before[m]) * t + (2 * before[m] - 5 * from[m] + 4 * to[m] - after[m]) * t * t + (3 * from[m] - before[m] - 3 * to[m] + after[m]) * t * t * t));
  });
}).concat([RIVER[RIVER.length - 1]]);
export function halfWide(y: number) {
  const t = clamp((y - HORIZON) / (1920 - HORIZON));
  return 9 + t * t * 175 + t * 52;
}
const BED_STEP = 12;
const BED = Array.from({ length: 58 }, (_, i) => {
  const y = HORIZON + i * BED_STEP;
  return [COURSE.filter(point => point[1] <= y).at(-1)?.[0] ?? RIVER[0][0], halfWide(y)];
});

export const AXIS = 560;
export const GROUND = 1650;
export function leaning(y: number) {
  'worklet';
  return AXIS + Math.sin((GROUND - y) / 260) * 50;
}
export function reach(y: number) {
  'worklet';
  return 150 + clamp((GROUND - y) / 1500) * 620;
}
export function hushed(y: number) {
  'worklet';
  return 0.14 + 0.86 * ease((y - 600) / 320);
}

const random = seeded(31);
const DROPS = Array.from({ length: 560 }, () => [random(), random(), random(), random()]);
const SLANT = 0.17;
const POINTS = 9;
const STROKES = Array.from({ length: 74 }, () => {
  const big = random() ** 2;
  return {
    turn: random() * Math.PI * 2, phase: random(), speed: 0.8 + random() * 0.4, out: 0.82 + random() * 0.5, long: 0.6 + random() * 1, rise: 20 + random() * 80, width: 6 + big * 50, tone: random(),
    edge: Array.from({ length: POINTS * 2 }, () => 0.5 + random() * 0.85),
  };
});
const BRIGHT: Rgb = [232, 236, 233], FOAM: Rgb = [226, 229, 223], DEEP: Rgb = [38, 48, 55];

function part(v: number) {
  'worklet';
  return v - Math.floor(v);
}

function nearing(pen: Pen, depth: number, far: number, paint: () => void) {
  'worklet';
  const size = 1 + depth * (0.35 + 0.65 * far);
  pen.within(560, 1300, size, size, 0, paint);
}

function drifting(pen: Pen, clock: number, far: number, wind: number) {
  'worklet';
  pen.within(540, 1300, 1.12, 1.08, 0, () => pen.layer('sky', 1, Math.sin(clock * 0.12) * 14 + 20 - 40 * far + wind * 26));
}

function hillside(pen: Pen, clock: number, far: number, wind: number, gust: number, fruit: number, more: number) {
  'worklet';
  const lean = (foot: number, turn: number, reach: number, name: string) => {
    pen.within(540, foot, 1, 1, gust * reach * (1 + Math.sin(clock * 1.5 + turn * 1.7) * 0.45) - wind * reach * 3, () => pen.layer(name));
  };
  nearing(pen, 0.035, far, () => {
    pen.layer('ground');
    lean(1330, 0, 0.012, 'back');
    lean(1330, 1, 0.006, 'trees');
    pen.layer('mist', 0.9, Math.sin(clock * 0.16) * 110);
    lean(1322, 2, 0.02, 'tall');
    lean(1322, 3.4, 0.022, 'taller');
    lean(1335, 3, 0.007, 'orchard');
    lean(1345, 4, 0.013, 'palms');
    pen.layer('front');
    pen.layer('fruit', fruit);
    pen.layer('more', more);
  });
}

function reeds(pen: Pen, clock: number, far: number, wind: number, gust: number) {
  'worklet';
  nearing(pen, 0.075, far, () => pen.within(540, 1990, 1, 1, gust * 0.035 + Math.sin(clock * 1.7 + 1) * 0.014 - wind * 0.08, () => pen.layer('near')));
}

function falling(pen: Pen, clock: number, wind: number, from: number, many: number, top: number, bottom: number, speed: number, long: number, width: number, alpha: number) {
  'worklet';
  const ends: number[] = [];
  for (let i = from; i < from + many; i++) {
    const [u, phase, size, first] = DROPS[i],
      start = top + first * 260,
      y = start + part(phase + (clock * speed * (0.85 + size * 0.3)) / (bottom - start)) * (bottom - start),
      x = u * 1340 - SLANT * (y - 900) - 30,
      l = long * (0.7 + size * 0.6);
    ends.push(x, y, x - SLANT * l + wind * l * 0.6, y + l);
  }
  pen.streaks(ends, width, BRIGHT, alpha);
}

const hill: Frame = (pen, { clock, grown, length, wind }) => {
  'worklet';
  const far = grown / length, gust = 0.35 + 0.25 * Math.sin(clock * 0.6);
  drifting(pen, clock, far, wind);
  nearing(pen, 0.02, far, () => pen.layer('land'));
  hillside(pen, clock, far, wind, gust, 0, 0);
  reeds(pen, clock, far, wind, gust);
};

const downpour: Frame = (pen, { clock, grown, length, wind }) => {
  'worklet';
  const far = grown / length, pour = ease(grown / 2.4), gust = 0.6 + 0.4 * Math.sin(clock * 0.8) * Math.sin(clock * 0.37 + 1);
  drifting(pen, clock, far, wind);
  falling(pen, clock, wind, 0, Math.floor(210 * pour), 640, 1420, 900, 38, 1.5, 0.36);
  nearing(pen, 0.02, far, () => {
    pen.layer('land');
    const light: number[] = [], dark: number[] = [];
    for (let i = 0; i < 90; i++) {
      const [u, phase, size, first] = DROPS[i], y = 1772 + first * first * 150, t = (y - 1740) / 180;
      const x = 1180 - part(u + clock * (0.05 + 0.06 * t) * (0.8 + size * 0.4)) * 1300, l = (24 + phase * 60) * (0.5 + t);
      (i % 2 ? dark : light).push(x, y + Math.sin(x / 90 + first * 9) * 3, x + l, y + Math.sin((x + l) / 90 + first * 9) * 3);
    }
    pen.streaks(light, 2, FOAM, 0.42 * (0.4 + 0.6 * pour));
    pen.streaks(dark, 2.4, DEEP, 0.36);
  });
  for (let i = 0; i < 30 * pour; i++) {
    const [u, phase, size, first] = DROPS[i + 100], beat = phase + clock * (0.9 + size * 0.5), turn = Math.floor(beat), spread = beat - turn;
    const y = 1770 + part(size + turn * 0.37) * 130, wide = (5 + spread * 22) * (0.5 + (y - 1750) / 150);
    pen.ring(part(u + turn * 0.618 + first) * 1080, y, wide, wide * 0.26, 1.6, FOAM, 0.55 * (1 - spread));
  }
  hillside(pen, clock, far, wind, gust, ease((grown - length * 0.42) / 1.6), ease((grown - length * 0.68) / 1.6));
  falling(pen, clock, wind, 210, Math.floor(200 * pour), 760, 1960, 1250, 66, 1.9, 0.44);
  const splash: number[] = [];
  for (let i = 0; i < 56 * pour; i++) {
    const [u, phase, size, first] = DROPS[i + 420], beat = clock * (1.6 + size) + phase, turn = Math.floor(beat), t = beat - turn;
    if (t > 0.35) continue;
    const x = 190 + part(u + turn * 0.618) * 850, y = 1130 + part(first + turn * 0.37) * 480 + t * t * 60, r = 5 + t * 26;
    for (const way of [-0.9, 0, 0.8]) splash.push(x + way * r, y - r * 0.7, x + way * (r + 5), y - (r + 5) * 0.7);
  }
  pen.streaks(splash, 1.8, BRIGHT, 0.55);
  reeds(pen, clock, far, wind, gust);
  falling(pen, clock, wind, 410, Math.floor(70 * pour), 900, 2060, 1750, 130, 2.6, 0.34);
};

const dew: Frame = (pen, { clock, grown, length, wind }) => {
  'worklet';
  const far = grown / length, gust = 0.3 + 0.2 * Math.sin(clock * 0.5);
  drifting(pen, clock, far, wind);
  nearing(pen, 0.02, far, () => pen.layer('land'));
  hillside(pen, clock, far, wind, gust, 1, 1);
  nearing(pen, 0.035, far, () => {
    for (let i = 0; i < 90; i++) {
      const [u, phase, size, first] = DROPS[i];
      pen.dot(150 + u * 900, (i % 2 ? 1060 : 1440) + first * (i % 2 ? 370 : 330), 1.3 + size * 1.7, [247, 248, 243], 0.55 + 0.4 * Math.sin(clock * (0.7 + size * 0.6) + phase * 9));
    }
  });
  reeds(pen, clock, far, wind, gust);
  falling(pen, clock, wind, 100, 260, 700, 1960, 210, 11, 1.7, 0.5);
};

function flowing(pen: Pen, clock: number, colour: Rgb, alpha: number, from: number, many: number) {
  'worklet';
  const ends: number[] = [];
  for (let i = from; i < from + many; i++) {
    const [u, phase, size] = DROPS[i], t = part(phase + clock * 0.05), y = HORIZON + 40 + t * t * 600;
    const [x, half] = BED[Math.min(BED.length - 1, Math.floor((y - HORIZON) / BED_STEP))], near = (y - HORIZON) / 668, l = (8 + size * 34) * (0.3 + near);
    const at = x + (u * 2 - 1) * half * 0.74;
    ends.push(at - l / 2, y, at + l / 2, y);
  }
  pen.streaks(ends, 2, colour, alpha);
}

const garden: Frame = (pen, { clock, grown, length, wind }) => {
  'worklet';
  const far = grown / length, gust = 0.4 + 0.3 * Math.sin(clock * 0.6);
  const lean = (x: number, foot: number, turn: number, reach: number, name: string) => {
    pen.within(x, foot, 1, 1, gust * reach * (0.6 + Math.sin(clock * 1.3 + turn * 2) * 0.6) - wind * reach * 3, () => pen.layer(name));
  };
  drifting(pen, clock, far, wind);
  nearing(pen, 0.02, far, () => {
    pen.layer('back');
    flowing(pen, clock, [236, 238, 231], 0.6, 0, 60);
    flowing(pen, clock, [40, 52, 58], 0.42, 60, 40);
  });
  nearing(pen, 0.035, far, () => {
    pen.layer('mid');
    lean(1010, 1460, 1, 0.026, 'right');
    lean(196, 1450, 2, 0.028, 'left');
  });
  nearing(pen, 0.07, far, () => {
    lean(70, 1810, 3, 0.02, 'close');
    lean(540, 1980, 4, 0.02, 'near');
  });
};

const INK: Rgb = [15, 12, 14], CREAM: Rgb = [232, 214, 184], CHALK: Rgb = [241, 232, 216], EMBER: Rgb = [217, 98, 47], GOLD: Rgb = [232, 161, 84];

function blended(from: Rgb, to: Rgb, t: number): Rgb {
  'worklet';
  return [lerp(from[0], to[0], t), lerp(from[1], to[1], t), lerp(from[2], to[2], t)];
}

function brushed(pen: Pen, line: readonly number[], width: number, edge: readonly number[], colour: Rgb, alpha: number) {
  'worklet';
  if (alpha <= 0.01) return;
  const over: number[] = [], under: number[] = [], last = line.length / 2 - 1;
  for (let i = 0; i <= last; i++) {
    const before = Math.max(0, i - 1) * 2, next = Math.min(last, i + 1) * 2, dx = line[next] - line[before], dy = line[next + 1] - line[before + 1], far = Math.hypot(dx, dy) || 1;
    const t = i / last, press = Math.min(1, t * 6 + 0.12) * (1 - t ** 1.7 * 0.92) * width * 0.5, a = press * edge[i], b = press * edge[i + last + 1];
    over.push(line[i * 2] + (dy / far) * a, line[i * 2 + 1] - (dx / far) * a);
    under.unshift(line[i * 2] - (dy / far) * b, line[i * 2 + 1] + (dx / far) * b);
  }
  pen.shape(over.concat(under), colour, alpha);
}

type Place = { x: number; foot: number; size: number };

function tempest(pen: Pen, clock: number, at: Place, show: number, strike: number) {
  'worklet';
  const { x, foot, size } = at, beat = clock / 0.4, turn = Math.floor(beat) % 3, t = beat - Math.floor(beat);
  pen.within(x, foot, size, size, Math.sin(clock * 0.7) * 0.02, () => {
    pen.layer(`body${turn}`, show * (1 - strike) * Math.min(1, 2 - 2 * t), x - AXIS, foot - GROUND);
    pen.layer(`body${(turn + 1) % 3}`, show * (1 - strike) * Math.min(1, 2 * t), x - AXIS, foot - GROUND);
  });
  pen.within(x, foot, 1 + 0.02 * Math.sin(clock * 0.8), 1, 0, () => pen.layer('strike', show * strike, x - AXIS, foot - GROUND));
}

function circling(pen: Pen, clock: number, at: Place, first: number, last: number, show: number, strike: number, heat: number) {
  'worklet';
  if (show <= 0) return;
  const { x, foot, size } = at;
  const torn: number[] = [], tornInk: number[] = [];
  STROKES.slice(first, last).forEach(({ turn: from, phase, speed, out, long, rise, width, tone, edge }, i) => {
    const middle = from - clock * 2.1 * speed, facing = Math.cos(middle);
    if (facing <= 0) return;
    const climb = part(phase + clock * 0.035 * speed), y = GROUND + 30 - climb ** 0.85 * 1340, core = i % 3 === 0;
    const r = reach(y) * (core ? out * (1 - 0.45 * strike) : out), line: number[] = [];
    for (let k = 0; k < POINTS; k++) {
      const a = middle + (k / (POINTS - 1) - 0.5) * long;
      line.push(x + (leaning(y) - AXIS + Math.sin(a) * r) * size, foot + (y - GROUND - (k / (POINTS - 1)) * rise + Math.cos(a) * r * 0.2) * size);
    }
    const hot = core ? (tone < 0.6 ? EMBER : GOLD) : CHALK, plain = heat > 1 ? (tone < 0.55 ? EMBER : GOLD) : tone < 0.62 ? INK : core && tone < 0.62 + 0.3 * heat ? (tone < 0.8 ? EMBER : GOLD) : CREAM;
    const colour = blended(plain, i % 5 === 1 ? INK : hot, strike), alpha = show * hushed(line[POINTS]) * ease(facing / 0.55) * Math.min(1, climb * 9) * Math.min(1, (1 - climb) * 6);
    brushed(pen, line, width * size * (0.3 + 0.7 * facing) * (plain === INK ? 1 : 0.6 + 0.4 * strike), edge, colour, 0.93 * alpha);
    if (alpha < 0.45) return;
    for (const way of [-0.8, 0.62, 1.05]) for (let k = 4; k < POINTS - 1; k++) {
      const off = way * width * size * 0.5 * edge[k];
      (plain === INK && strike < 0.5 ? tornInk : torn).push(line[k * 2], line[k * 2 + 1] + off, line[k * 2 + 2], line[k * 2 + 3] + off * 0.9);
    }
  });
  pen.streaks(tornInk, 1.8, INK, 0.8 * show);
  pen.streaks(torn, 1.6, blended(CREAM, CHALK, strike), 0.42 * show);
}

function gusting(pen: Pen, clock: number, strength: number) {
  'worklet';
  STROKES.slice(0, 22).forEach(({ turn, phase, speed, long, tone, edge }) => {
    const y = 900 + (turn / 6.3) * 920, t = part(phase + clock * 0.55 * speed), from = 1500 - t * 2500, line: number[] = [];
    for (let k = 0; k < POINTS; k++) line.push(from + (k / (POINTS - 1)) * long * 560, y - (k / (POINTS - 1)) * long * 74 + Math.sin(k * 0.4 + phase * 6) * 26);
    brushed(pen, line, 3 + long * 5, edge, tone < 0.6 ? INK : CREAM, 0.75 * strength);
  });
}

const whirl: Frame = (pen, { clock, grown, length, wind }) => {
  'worklet';
  const far = grown / length, reached = (from: number, over: number) => ease((far - from) / over);
  const blow = reached(0, 0.1), come = reached(0.04, 0.34), strike = reached(0.42, 0.06) * (1 - reached(0.55, 0.045)), alight = reached(0.55, 0.12), leave = reached(0.8, 0.17), burnt = reached(0.62, 0.12);
  const pull = blow * (1 - leave), dying = 1 - 0.75 * leave;
  const lean = (x: number, foot: number, turn: number, by: number, paint: () => void) => {
    pen.within(x, foot, 1, 1, by * (pull * (0.8 + 0.2 * Math.sin(clock * 2.1 + turn)) + Math.sin(clock * 3 + turn * 2) * 0.16 * (0.3 + pull)) - wind * 0.05, paint);
  };
  const flame = (name: string, alpha: number, turn: number, foot: number) => {
    if (alpha <= 0) return;
    for (const half of [0, 1]) {
      const t = part(clock * 0.75 + half * 0.5 + turn * 0.31);
      pen.within(AXIS, foot, 1, 0.5 + 0.5 * alpha + (t - 0.5) * 0.15, Math.sin(clock * 1.3 + turn) * 0.02, () => pen.layer(`${name}${half}`, Math.min(1, alpha * 1.4) * Math.min(1, 2.4 * Math.min(t, 1 - t))));
    }
  };
  const dark = (name: string, alpha: number) => {
    pen.layer(name, alpha, 0, 0, 'storm');
    pen.layer(name, alpha * strike, 0, 0, 'ink');
  };
  drifting(pen, clock, far, wind);
  nearing(pen, 0.02, far, () => {
    dark('back', 1 - reached(0.74, 0.08));
    pen.layer('burntBack', burnt);
  });
  pen.shade(0, 1920, [11, 9, 11], [11, 9, 11], 0.97 * strike, 0.97 * strike);
  if (alight < 1 || leave > 0) nearing(pen, 0.02, far, () => flame('far', alight * (1 - leave), 1, HORIZON + 30));
  const at = { x: lerp(lerp(860, AXIS, come), -860, leave) + Math.sin(clock * 0.5) * 18 * come + wind * 40, foot: lerp(HORIZON + 24, GROUND, come), size: lerp(0.24, 1, come) };
  const seen = ease(far / 0.06);
  tempest(pen, clock, at, seen, strike);
  circling(pen, clock, at, 0, 50, seen, strike, clamp(come * 0.6 + alight));

  nearing(pen, 0.035, far, () => {
    if (burnt < 1) {
      lean(540, 1500, 0, 0.012, () => dark('mid', 1 - burnt));
      lean(1010, 1460, 1, 0.07, () => dark('right', 1 - burnt));
      lean(196, 1450, 2, -0.07, () => dark('left', 1 - burnt));
    }
    flame('mid', alight * dying, 2, 1450);
    pen.layer('burntMid', burnt);
    pen.layer('burntMid', burnt * (1 - leave), 0, 0, 'ink');
    flame('low', reached(0.59, 0.12) * (1 - leave), 3, 1610);
  });
  circling(pen, clock, at, 50, 74, alight * (1 - strike), 0, 1.2);
  nearing(pen, 0.07, far, () => {
    if (burnt < 1) lean(70, 1810, 3, -0.045, () => dark('close', 1 - burnt));
    lean(540, 1980, 4, 0.03, () => {
      dark('near', 1 - burnt);
      pen.layer('burntNear', burnt);
      pen.layer('burntNear', burnt * (1 - leave), 0, 0, 'storm');
    });
  });
  gusting(pen, clock, blow * (1 - 0.7 * alight) * (1 - leave));
  const embers: number[] = [], dim: number[] = [];
  for (let i = 0; i < 150; i++) {
    const [u, phase, speed, first] = DROPS[i + 400], rise = part(phase + clock * (0.1 + 0.09 * speed)), y = 1660 - rise * (420 + speed * 380);
    if (first > alight * dying || y < 800) continue;
    const gap = at.x - u * 1080, x = u * 1080 + gap * rise * rise * 0.5 + Math.sin(clock * 1.6 + i) * 9 + wind * 60;
    (i % 2 ? dim : embers).push(x, y, x + gap * 0.014, y - 4 - speed * 8);
  }
  pen.streaks(embers, 1.8, [222, 152, 90], 0.8);
  pen.streaks(dim, 1.6, [180, 98, 60], 0.7);
};

const after: Frame = (pen, { clock, grown, length, wind }) => {
  'worklet';
  const far = grown / length;
  drifting(pen, clock, far, wind);
  nearing(pen, 0.02, far, () => {
    pen.layer('back');
    flowing(pen, clock, [176, 170, 163], 0.4, 0, 50);
  });
  nearing(pen, 0.035, far, () => {
    pen.layer('mid');
    for (const half of [0, 1]) {
      const t = part(clock * 0.09 + half * 0.5);
      pen.within(560, 1500, 1, 1, -wind * 0.2 - t * 0.12, () => pen.layer('smoke', Math.min(1, 2.4 * Math.min(t, 1 - t)), 0, 50 - 100 * t));
    }
  });
  nearing(pen, 0.07, far, () => pen.within(540, 1980, 1, 1, Math.sin(clock * 0.9) * 0.006 - wind * 0.05, () => pen.layer('near')));
  const pale: number[] = [], dark: number[] = [];
  for (let i = 0; i < 170; i++) {
    const [u, phase, size, first] = DROPS[i], y = 840 + part(phase + clock * (0.022 + 0.02 * size)) * 1080;
    const x = u * 1120 - 20 + Math.sin(clock * (0.4 + size * 0.3) + phase * 9) * 22 + wind * 110, turn = clock * 0.5 + first * 9;
    (i % 3 ? pale : dark).push(x, y, x + Math.cos(turn) * (2 + size * 5), y + Math.sin(turn) * (2 + size * 4));
  }
  pen.streaks(pale, 2, [207, 200, 190], 0.6);
  pen.streaks(dark, 2, [42, 39, 39], 0.6);
};

export const frames = { hill, downpour, dew, garden, whirl, after };
export const rabwahShots = [
  ...overPages(0, hill, ['hill'], [8]),
  ...overPages(1, downpour, ['hill', 'downpour'], [9]),
  ...overPages(2, dew, ['hill', 'downpour', 'dew'], [5]),
  ...overPages(3, garden, ['garden'], [7]),
  ...overPages(4, whirl, ['garden', 'whirl', 'after'], [15]),
  ...overPages(5, after, ['after'], [7]),
];
