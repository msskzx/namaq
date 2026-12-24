const page = (d, s) => ({ d, s, f: 'Hf', ink: '#33200f', au: '#8c2f1d' });
const STORY = {
  title: ['جنتان عن يمين وشمال'],
  sub: 'سورة سبأ، الآيات ١٥ إلى ١٧',
  ref: 'سورة سبأ، الآيات ١٥ إلى ١٧',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2,
  fps: 15,
  flat: 1,
  tink: '#33200f',
  tau: '#8c2f1d',
  pages: { 0: page(8, 80), 1: page(8, 80), 2: page(8, 92), 3: page(10, 74), 4: page(8, 84) },
  shots: [
    { n: 'gardens' },
    { n: 'flood', from: [2, -0.5], fade: 1.2 },
    { n: 'bitter', from: [3, -0.5], fade: 1.3 },
    { n: 'ruin', from: [4, -0.5], fade: 1.3 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const LEAVES = {
  round: ['#2f6b4a', '#4c8a55', '#7fae62'],
  tall: ['#1f5648', '#327058', '#5b9672'],
  broad: ['#55803a', '#7a9f45', '#b0bf5e'],
};
function stem(x, cx, base, top, w, seed, colour = '#8a5a3a') {
  const r = rng(seed),
    L = [],
    R = [],
    k = r() * 6;
  for (let i = 0; i <= 20; i++) {
    const t = i / 20,
      a = cx + Math.sin(t * 3 + k) * w * 0.5 - Math.sin(k) * w * 0.5,
      h = w * (0.62 - 0.34 * t + 0.6 * Math.pow(1 - t, 7));
    L.push([a - h, lerp(base, top, t)]);
    R.push([a + h, lerp(base, top, t)]);
  }
  painted(x, [...L, ...R.reverse()], colour, { seed, width: 3 });
  for (let j = 0; j < 3; j++) penned(x, L.slice(0, 16).map(([a, b], i) => [a + w * (0.35 + j * 0.25) * (1 - i * 0.02), b]), 1.3, 'rgba(58,36,24,.55)', seed + j);
}
function tree(x, kind, cx, base, h, w, seed) {
  const r = rng(seed),
    colours = LEAVES[kind],
    trunkTop = base - h * (kind === 'tall' ? 0.22 : 0.42),
    cy = base - h * (kind === 'tall' ? 0.58 : 0.68),
    rx = w / 2,
    ry = h * (kind === 'tall' ? 0.42 : 0.32);
  stem(x, cx, base, cy, w * 0.085, seed);
  for (const way of [-1, 1]) penned(x, Array.from({ length: 12 }, (_, i) => [cx + way * rx * 0.55 * Math.pow(i / 11, 1.3), lerp(trunkTop + 10, cy + ry * 0.2, i / 11)]), w * 0.04, '#6d432c', seed + way);
  const spots = [];
  const n = kind === 'tall' ? 150 : 190;
  for (let i = 0; i < n; i++) {
    const m = Math.sqrt((i + 0.5) / n),
      q = i * 2.39996;
    let u = Math.cos(q) * m,
      v = Math.sin(q) * m;
    if (kind === 'tall') u *= 0.45 + 0.55 * Math.pow(cl((v + 1) / 2), 0.7);
    spots.push([cx + u * rx, cy + v * ry, u, v, m]);
  }
  spots.sort((a, b) => b[4] - a[4]);
  for (const [a, b, u, v, m] of spots) {
    const q = Math.atan2(v * 0.8 - 0.35, u) + (r() - 0.5) * 0.5,
      l = w * (kind === 'broad' ? 0.17 : 0.14) * (0.85 + r() * 0.3),
      tone = cl(0.5 - v * 0.35 - u * 0.2 + (r() - 0.5) * 0.5);
    const P = almond(a - Math.cos(q) * l * 0.4, b - Math.sin(q) * l * 0.4, l, l * (kind === 'broad' ? 0.24 : 0.17), q);
    trace(x, P, true);
    x.fillStyle = tone < 0.5 ? mix(colours[0], colours[1], tone * 2) : mix(colours[1], colours[2], tone * 2 - 1);
    x.fill();
    x.strokeStyle = 'rgba(28,34,20,.75)';
    x.lineWidth = 1.7;
    x.stroke();
    x.strokeStyle = 'rgba(255,246,200,.5)';
    x.lineWidth = 1.2;
    trace(x, [P[0], P[8]]);
    x.stroke();
  }
}
function fruits(x, kind, cx, base, h, w, seed) {
  const r = rng(seed + 500),
    cy = base - h * (kind === 'tall' ? 0.58 : 0.68),
    ry = h * (kind === 'tall' ? 0.42 : 0.32),
    colour = { round: '#c23a26', tall: '#e0a030', broad: '#7a2f52' }[kind];
  for (let i = 0; i < 13; i++) {
    const m = Math.sqrt((i + 0.6) / 13) * 0.84,
      q = i * 2.39996 + seed,
      v = Math.sin(q) * m,
      a = cx + Math.cos(q) * m * (w / 2) * (kind === 'tall' ? 0.45 + 0.5 * cl((v + 1) / 2) : 1),
      b = cy + v * ry,
      s = w * (0.042 + r() * 0.008);
    x.fillStyle = colour;
    x.strokeStyle = INK;
    x.lineWidth = 2.2;
    x.beginPath();
    x.arc(a, b, s, 0, TAU);
    x.fill();
    x.stroke();
    x.fillStyle = '#f3d27a';
    x.beginPath();
    x.arc(a - s * 0.3, b - s * 0.3, s * 0.26, 0, TAU);
    x.fill();
  }
}
const GARDEN = {
  right: {
    back: [
      ['tall', 1010, 1420, 520, 190, 3],
      ['round', 850, 1440, 330, 230, 5],
    ],
    front: [
      ['broad', 1040, 1590, 420, 330, 9],
      ['round', 800, 1610, 330, 260, 12],
    ],
  },
  left: {
    back: [
      ['tall', 70, 1420, 540, 190, 21],
      ['broad', 235, 1440, 320, 230, 23],
    ],
    front: [
      ['round', 40, 1590, 430, 320, 29],
      ['broad', 285, 1610, 330, 260, 31],
    ],
  },
};
const grove = (side, row) => placedSheet((x) => GARDEN[side][row].forEach((t) => tree(x, ...t)));
const harvest = (side, row) => placedSheet((x) => GARDEN[side][row].forEach((t) => fruits(x, ...t)));
const hills = () =>
  placedSheet((x) => {
    lobedHill(x, -120, 330, 1330, 1030, ['#c9896a', '#b9705c', '#d8a878'], 3);
    lobedHill(x, 750, 1200, 1330, 1010, ['#a9849a', '#c08a78', '#d9ad84'], 8);
  });
const DAM = { x0: 250, x1: 830, top: 1130, foot: 1310 };
function masonry(x, inside, seed, colours = ['#d9c09a', '#c9a97e', '#e6d3b0', '#bd9a72'], { x0, x1, top, foot } = DAM, rows = 6) {
  const r = rng(seed),
    h = (foot - top) / rows;
  for (let j = 0; j < rows; j++) {
    let a = x0 - (j % 2) * h;
    while (a < x1) {
      const w = h * (1.5 + r() * 0.9),
        L = Math.max(a, x0),
        R = Math.min(a + w, x1),
        y = top + j * h,
        c = pick(r, colours);
      if (R - L > 6 && inside((L + R) / 2, y + h / 2))
        painted(
          x,
          [
            [L, y + r() * 2],
            [R, y + r() * 2],
            [R, y + h],
            [L, y + h],
          ],
          c,
          { width: 2.2, seed: seed + j * 40 + Math.round(a), worn: 0.2 },
        );
      a += w;
    }
  }
}
const pick = (r, list) => list[(r() * list.length) | 0];
const gap = (a, b) => Math.abs(a - 555 + Math.sin(b * 0.05) * 16) < 118 - (b - DAM.top) * 0.28;
const wall = () =>
  placedSheet((x) => {
    masonry(x, () => true, 4);
    painted(x, [[DAM.x0 - 10, DAM.top - 16], [DAM.x1 + 10, DAM.top - 16], [DAM.x1 + 10, DAM.top + 2], [DAM.x0 - 10, DAM.top + 2]], '#ead9b6', { width: 2.6 });
  });
const brokenWall = () => placedSheet((x) => masonry(x, (a, b) => !gap(a, b), 4));
function houses(x, base) {
  for (const [cx, w, h, seed] of [
    [470, 92, 190, 1],
    [632, 88, 170, 2],
    [552, 104, 236, 3],
  ]) {
    painted(
      x,
      [
        [cx - w / 2, base],
        [cx - w * 0.44, base - h],
        [cx + w * 0.44, base - h],
        [cx + w / 2, base],
      ],
      ['#c98f5c', '#b97a4e', '#d39a62'][seed - 1],
      { width: 3, seed },
    );
    for (let j = 1; j < h / 44; j++) {
      const y = base - h + j * 44 - 14;
      penned(x, Array.from({ length: 13 }, (_, i) => [cx - w * 0.44 + (i / 12) * w * 0.88, y + (i % 2) * 7]), 2.4, '#fbf0d4', seed + j);
      for (const u of [-0.24, 0.02, 0.27]) {
        painted(x, [...Array.from({ length: 9 }, (_, i) => [cx + u * w - Math.cos((i / 8) * Math.PI) * 7, y + 18 - Math.sin((i / 8) * Math.PI) * 8]), [cx + u * w + 7, y + 31], [cx + u * w - 7, y + 31]], '#3f2a22', { width: 1.6, line: '#fbf0d4', worn: 0 });
      }
    }
    for (let i = 0; i < 5; i++) painted(x, [[cx - w * 0.44 + i * w * 0.198, base - h], [cx - w * 0.4 + i * w * 0.198, base - h - 15], [cx - w * 0.34 + i * w * 0.198, base - h]], '#fbf0d4', { width: 1.8, worn: 0 });
  }
}
const meadow = (colour, seed, tufts) =>
  placedSheet((x) => {
    const P = [];
    for (let a = -20; a <= W + 20; a += 20) P.push([a, 1392 + Math.sin(a * 0.007 + seed) * 14]);
    painted(x, [...P, [W + 20, H + 10], [-20, H + 10]], colour, { seed, worn: 0.16 });
    const r = rng(seed);
    for (let i = 0; i < 230; i++) {
      const a = r() * W,
        b = 1420 + r() * 480;
      for (const q of [-0.5, 0, 0.5]) penned(x, [[a, b], [a + q * 9, b - 10], [a + q * 22, b - 22]], 2, tufts, i);
      if (r() < 0.22 && seed < 5) {
        x.fillStyle = pick(r, ['#c23a26', '#f3d27a', '#f7efe0']);
        x.beginPath();
        x.arc(a, b - 25, 5, 0, TAU);
        x.fill();
      }
    }
  });
const waters = (y, h, colour, seed) => {
  const left = -200,
    w = W + 400;
  return placedSheet(
    (x) => {
      const P = [];
      const scroll = 150;
      for (let a = left; a <= left + w; a += 6) P.push([a, y - Math.pow(Math.abs(Math.sin((a / scroll) * Math.PI + seed)), 0.7) * 34]);
      const foam = P.map(([a]) => [a, y + h + Math.pow(Math.abs(Math.sin((a / 210) * Math.PI + seed)), 0.8) * 30]).reverse();
      painted(x, [...P, ...foam], colour, { width: 3.6, line: '#1c3550', seed, worn: 0.1 });
      x.save();
      trace(x, [...P, ...foam], true);
      x.clip();
      for (let j = 1; j < h / 17; j++)
        penned(
          x,
          P.filter((_, i) => i % 2 === 0).map(([a, b]) => [a, lerp(b, y, cl(j / 12)) + j * 17 + Math.sin(a * 0.02 + j * 0.7) * 4]),
          j % 3 ? 1.9 : 3,
          j % 3 ? 'rgba(238,244,236,.62)' : 'rgba(24,52,84,.55)',
          seed + j,
        );
      x.restore();
      for (let k = -1; k < w / scroll; k++) {
        const a = left + ((k - seed / Math.PI + 40) % (w / scroll)) * scroll + scroll * 0.5,
          S = [];
        for (let t = 0; t < 1; t += 0.03) S.push([a + Math.cos(t * 9 - 1.6) * 25 * (1 - t), y - 6 + Math.sin(t * 9 - 1.6) * 25 * (1 - t)]);
        penned(x, S, 3.4, '#f4f3e6', k);
      }
    },
    w,
    h + 100,
    left,
    y - 50,
  );
};
const lake = () =>
  placedSheet((x) => {
    const P = Array.from({ length: 60 }, (_, i) => [DAM.x0 - 20 + (i / 59) * (DAM.x1 - DAM.x0 + 40), DAM.top - 52 - Math.abs(Math.sin(i * 0.53)) * 12]);
    painted(x, [...P, [DAM.x1 + 20, DAM.top], [DAM.x0 - 20, DAM.top]], '#4b86a6', { width: 3, line: '#1c3550' });
    for (const k of [14, 27]) penned(x, P.map(([a, b]) => [a, b + k]), 2, 'rgba(240,246,236,.7)', k);
  });
const spout = () =>
  placedSheet((x) => {
    const edge = (way) => Array.from({ length: 24 }, (_, i) => [552 + way * (96 - i * 1.1 + Math.pow(i / 23, 3) * 130), DAM.top - 24 + i * 9.6]);
    const L = edge(-1),
      R = edge(1);
    painted(x, [...L, ...[...R].reverse()], '#5c93ae', { width: 3.4, line: '#1c3550', seed: 6 });
    for (const k of [0.12, 0.26, 0.4, 0.55, 0.7, 0.86]) penned(x, L.map(([a, b], i) => [lerp(a, R[i][0], k) + Math.sin(i * 0.8 + k * 9) * 3, b]), k === 0.4 ? 3.4 : 2, 'rgba(240,246,236,.8)', k * 10);
  });
const channel = () =>
  placedSheet((x) => {
    for (const way of [-1, 1]) {
      const L = [],
        R = [];
      for (let i = 0; i <= 30; i++) {
        const t = i / 30,
          a = 540 + way * (30 + 130 * t + 270 * t * t * t),
          b = 1500 + 440 * t;
        L.push([a - 14 - 26 * t, b]);
        R.push([a + 14 + 26 * t, b]);
      }
      painted(x, [...L, ...R.reverse()], '#4b86a6', { width: 3.4, line: '#1c3550', seed: 4 });
      for (const k of [0.3, 0.55, 0.8]) penned(x, L.map(([a, b], i) => [lerp(a, R[30 - i][0], k) + Math.sin(i) * 2, b]), 2, 'rgba(240,246,236,.75)', k * 10);
    }
  });
function branch(x, a, b, q, w, l, r, tip) {
  const P = [[a, b]];
  for (let i = 0; i < 7; i++) {
    a += (Math.cos(q) * l) / 7;
    b += (Math.sin(q) * l) / 7;
    q += (r() - 0.5) * 0.36;
    P.push([a, b]);
  }
  penned(x, P, w, '#5a3a28', Math.round(l));
  if (w < 3.2) return tip(a, b, q);
  const n = r() < 0.45 ? 3 : 2;
  for (let i = 0; i < n; i++) branch(x, a, b, q + (i - (n - 1) / 2) * 0.75 + (r() - 0.5) * 0.3, w * 0.66, l * 0.76, r, tip);
}
function thorny(x, cx, base, h, seed) {
  const r = rng(seed);
  branch(x, cx, base, -1.57 + (r() - 0.5) * 0.3, h * 0.055, h * 0.32, r, (a, b, q) => {
    for (let i = 0; i < 6; i++) {
      const s = 9 + r() * 7,
        t = q + (i - 2.5) * 0.55;
      penned(x, [[a, b], [a + Math.cos(t) * s, b + Math.sin(t) * s]], 1.9, '#4a2f20', i);
    }
    if (r() < 0.5) painted(x, almond(a, b, 17, 5, q), '#8f8a4a', { width: 1.3, worn: 0 });
  });
}
function tamarisk(x, cx, base, h, seed) {
  const r = rng(seed);
  branch(x, cx, base, -1.57, h * 0.05, h * 0.27, r, (a, b, q) => {
    for (let i = 0; i < 9; i++) {
      const t = q + (r() - 0.5) * 1.7,
        l = h * (0.12 + r() * 0.1),
        P = Array.from({ length: 8 }, (_, k) => [a + (Math.cos(t) * l * k) / 7, b + (Math.sin(t) * l * k) / 7 + Math.pow(k / 7, 2) * l * 0.55]);
      penned(x, P, 3.4, pick(r, ['#7d8f78', '#94a284', '#667a68']), i);
      for (const [p, s] of P.slice(2)) penned(x, [[p - 6, s - 5], [p, s], [p + 6, s - 5]], 1.5, '#a9b494', 1);
    }
  });
}
function lote(x, cx, base, h, seed) {
  const r = rng(seed);
  branch(x, cx, base, -1.6, h * 0.06, h * 0.28, r, (a, b, q) => {
    for (let i = 0; i < 9; i++) painted(x, almond(a + (r() - 0.5) * 30, b + (r() - 0.5) * 24, 24 + r() * 8, 7, q + (r() - 0.5) * 3), pick(r, ['#6f8a48', '#8b9c50', '#557240']), { width: 1.4, worn: 0 });
    if (r() < 0.3) painted(x, almond(a, b, 11, 6, 1), '#c98a3a', { width: 1.4, worn: 0 });
  });
}
const cracks = () =>
  placedSheet((x) => {
    const r = rng(6);
    for (let i = 0; i < 46; i++) {
      let a = r() * W,
        b = 1470 + r() * 420,
        q = r() * TAU;
      const P = [[a, b]];
      for (let k = 0; k < 6; k++) {
        a += Math.cos(q) * 22;
        b += Math.sin(q) * 9;
        q += (r() - 0.5) * 1.5;
        P.push([a, b]);
      }
      penned(x, P, 2, 'rgba(74,44,28,.6)', i);
    }
  });
const LAYERS = {
  gardens() {
    return {
      paper: parchment('#ecd9b0', 2),
      hills: hills(),
      lake: lake(),
      wall: wall(),
      meadow: meadow('#a9b26a', 2, '#5f7f43'),
      houses: placedSheet((x) => houses(x, 1500)),
      channel: channel(),
      ...Object.fromEntries(['right', 'left'].flatMap((side) => ['back', 'front'].flatMap((row) => [[`${side}-${row}`, grove(side, row)], [`${side}-${row}-fruit`, harvest(side, row)]]))),
    };
  },
  flood() {
    return {
      paper: parchment('#dcc9a6', 5),
      hills: hills(),
      lake: lake(),
      wall: wall(),
      broken: brokenWall(),
      meadow: meadow('#a9b26a', 2, '#5f7f43'),
      houses: placedSheet((x) => houses(x, 1500)),
      ...Object.fromEntries(['right', 'left'].flatMap((side) => ['back', 'front'].map((row) => [`${side}-${row}`, grove(side, row)]))),
      spout: spout(),
      wave0: waters(1230, 300, '#6d9fb4', 0.4),
      wave1: waters(1370, 330, '#4b86a6', 1.5),
      wave2: waters(1510, 330, '#3a6f93', 2.5),
      wave3: waters(1660, 330, '#2c5a80', 0.9),
    };
  },
  bitter() {
    return {
      paper: parchment('#e4cda2', 7),
      hills: hills(),
      broken: brokenWall(),
      meadow: meadow('#c9a673', 9, '#a07a45'),
      cracks: cracks(),
      thorn0: placedSheet((x) => (thorny(x, 170, 1600, 420, 4), thorny(x, 470, 1500, 250, 14))),
      thorn1: placedSheet((x) => (thorny(x, 760, 1740, 330, 24), thorny(x, 60, 1790, 260, 6))),
      tamarisk: placedSheet((x) => (tamarisk(x, 890, 1580, 430, 5), tamarisk(x, 640, 1500, 230, 8))),
      lote: placedSheet((x) => lote(x, 400, 1770, 270, 3)),
    };
  },
  ruin() {
    const big = { x0: -20, x1: 470, top: 960, foot: 1640 },
      far = { x0: 760, x1: 1100, top: 1130, foot: 1640 };
    return {
      paper: parchment('#dfc698', 11),
      hills: placedSheet((x) => lobedHill(x, 330, 900, 1440, 1250, ['#c9a08a', '#b98a7a', '#d8b48c'], 5)),
      meadow: meadow('#c4a06e', 9, '#a07a45'),
      cracks: cracks(),
      left: placedSheet((x) => masonry(x, (a, b) => a < 200 + (b - 960) * 0.36 + Math.sin(b * 0.03) * 34, 6, ['#cdb48e', '#bd9c74', '#dbc7a2', '#ae8c68'], big, 9)),
      right: placedSheet((x) => masonry(x, (a, b) => a > 930 - (b - 1130) * 0.26 + Math.sin(b * 0.04) * 26, 7, ['#c6ab86', '#b5936c', '#d3bd98', '#a78560'], far, 8)),
      thorn: placedSheet((x) => (thorny(x, 640, 1690, 230, 9), thorny(x, 420, 1800, 170, 12))),
    };
  },
};
const bend = (pen, name, cx, base, k, clock, phase, wind, also) =>
  pen.within(cx, base, 1, 1, Math.sin(clock * 0.75 + phase) * 0.012 * k - wind * k, () => {
    pen.layer(name);
    also?.();
  });
const PLACES = [
  ['right-back', 900, 1430, 0.4],
  ['left-back', 160, 1430, 1.7],
  ['right-front', 900, 1600, 2.6],
  ['left-front', 160, 1600, 3.5],
];
const FRAMES = {
  gardens(pen, { grown, length, clock, wind }) {
    const near = 1.04 - 0.04 * ease(grown / length),
      ripe = ease((grown - length * 0.42) / 3);
    pen.layer('paper');
    pen.within(540, 1500, near, near, 0, () => {
      for (const name of ['lake', 'hills', 'wall', 'meadow', 'houses', 'channel']) pen.layer(name);
      for (const [name, cx, base, phase] of PLACES) bend(pen, name, cx, base, 1, clock, phase, wind, () => pen.layer(`${name}-fruit`, ripe));
    });
  },
  flood(pen, { grown, clock, wind }) {
    const broke = ease((grown - 1) / 1.4);
    pen.layer('paper');
    pen.layer('lake', 1 - broke);
    pen.layer('hills');
    pen.layer('wall', 1 - broke);
    pen.layer('broken', broke);
    pen.layer('meadow');
    pen.layer('spout', ease((grown - 1.5) / 1.4), Math.sin(clock * 1.1) * 4);
    const wave = (i) => {
      const come = ease((grown - 2.1 - i * 0.85) / 2.6);
      pen.layer(`wave${i}`, ease((grown - 2.1 - i * 0.85) / 1.5), Math.sin(clock * 0.45 + i * 1.7) * 60 + wind * 300, -130 * (1 - come) + Math.sin(clock * 0.8 + i) * 7);
    };
    bend(pen, 'right-back', 900, 1430, 2, clock, 0.4, wind);
    bend(pen, 'left-back', 160, 1430, 2, clock, 1.7, wind);
    wave(0);
    pen.layer('houses');
    wave(1);
    bend(pen, 'right-front', 900, 1600, 2.4, clock, 2.6, wind);
    bend(pen, 'left-front', 160, 1600, 2.4, clock, 3.5, wind);
    wave(2);
    wave(3);
  },
  bitter(pen, { grown, length, clock, wind }) {
    const near = 1.03 - 0.03 * ease(grown / length);
    pen.layer('paper');
    pen.within(540, 1500, near, near, 0, () => {
      for (const name of ['hills', 'broken', 'meadow', 'cracks']) pen.layer(name);
      bend(pen, 'thorn0', 170, 1600, 0.6, clock, 0, wind);
      bend(pen, 'tamarisk', 890, 1580, 2, clock, 1, wind);
      bend(pen, 'lote', 400, 1770, 1, clock, 2, wind);
      bend(pen, 'thorn1', 760, 1740, 0.6, clock, 3, wind);
    });
  },
  ruin(pen, { grown, length, clock, wind }) {
    const near = 1 + 0.03 * ease(grown / length);
    pen.layer('paper');
    pen.within(540, 1500, near, near, 0, () => {
      for (const name of ['hills', 'meadow', 'cracks', 'left', 'right']) pen.layer(name);
      bend(pen, 'thorn', 640, 1690, 0.7, clock, 0, wind);
    });
  },
};
const SCENES = live(LAYERS, FRAMES);
