const page = (d, s) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['ما ينفع الناس'],
  sub: 'سورة الرعد، الآية ١٧',
  ref: 'سورة الرعد، الآية ١٧',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2.4,
  fps: 15,
  flat: 1,
  colors: { ink: '#fff8ea', gold: '#ffe6b4' },
  pages: { 0: page(9, 84), 1: page(8, 92), 2: page(10, 76), 3: page(8, 90), 4: page(8, 92), 5: page(11, 76) },
  shots: [
    { n: 'valleys' },
    { n: 'torrent', from: [1, -0.5], fade: 1.2 },
    { n: 'furnace', from: [2, -0.5], fade: 1.3 },
    { n: 'cast', from: [4, -0.5], fade: 1.3 },
    { n: 'stays', from: [5, -0.5], fade: 1.4 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const STORMY = ['#141f3a', '#23385a', '#44617c', '#8397a0', '#a9b0a6'],
  CLEAR = ['#12395a', '#1f5f7d', '#4b94a0', '#b8d3bd', '#f3dfae'],
  SAND = ['#d9a56c', '#b97c4c', '#8a5638', '#5b3829'],
  ROCK = ['#c08a62', '#9a6547', '#6d4636', '#47302b'],
  WATER = ['#2f86a3', '#1f6488', '#174a70', '#123a5c'],
  FOAM = ['#ffffff', '#f1ece0', '#d5d8d4', '#a9b7bd'],
  GRASS = ['#9dbf63', '#6d9c50', '#427447', '#28503d'],
  GOLD = ['#fff0b0', '#ffcc58', '#ee9a2c', '#b9601f'];
const river = (centre, from, to, near, far) => {
  const L = [],
    R = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26,
      b = lerp(1330, 1960, t),
      w = lerp(near, far, Math.pow(t, 1.35)),
      a = centre(t);
    L.push([a - w, b]);
    R.push([a + w, b]);
  }
  const n = 26;
  return [...L.slice(Math.floor(from * n), Math.ceil(to * n) + 1), ...R.slice(Math.floor(from * n), Math.ceil(to * n) + 1).reverse()];
};
const BIG = (t) => 700 - Math.sin(t * 3.6) * 95 + t * 90,
  SMALL = (t) => 300 - Math.sin(t * 4.4 + 0.6) * 42 - t * 90;
const CUTS = 7;
const RAIN_R = rng(29),
  DROPS = Array.from({ length: 260 }, () => [RAIN_R(), RAIN_R(), 0.8 + RAIN_R() * 0.5, RAIN_R()]);
const BRIM = 1240,
  LOW = 1640;
const far = crest(BRIM, 14, 2),
  near = crest(LOW, 18, 5);
const stream = (seed, tones = WATER) =>
  layerOf((x) => {
    const P = [];
    for (let a = -20; a <= W + 20; a += 40) P.push([a, far(a) - 6]);
    facets(x, [...P, [W + 20, LOW + 80], [-20, LOW + 80]], 78, tones, seed, { shade: (a, b) => (b - BRIM) / 520, spread: 0.5 });
  });
const banks = (tones, seed) => ({
  back: layerOf((x) => {
    ground(x, crest(1080, 40, seed), tones, seed, 100, 380);
    x.globalCompositeOperation = 'destination-out';
    const P = [];
    for (let a = -20; a <= W + 20; a += 40) P.push([a, far(a)]);
    outline(x, [...P, [W + 20, H], [-20, H]]);
    x.fill();
  }),
  front: layerOf((x) => ground(x, near, tones, seed + 3, 90, 330)),
});
const FOAMS = [
  [120, 1300, 0.8, 3],
  [420, 1390, 1.15, 5],
  [760, 1320, 0.9, 7],
  [1010, 1450, 1.3, 9],
  [240, 1510, 1.35, 11],
  [640, 1560, 1.5, 13],
  [1290, 1330, 0.95, 15],
];
const foam = ([a, b, s, seed]) =>
  layerOf(
    (x) => {
      const r = rng(seed),
        bubbles = Array.from({ length: 46 }, () => {
          const u = r() * 2 - 1,
            v = r() * 2 - 1,
            mid = Math.max(0, 1 - u * u * 1.5);
          return [a + u * 215 * s, b + v * 26 * s * (1 - Math.abs(u) * 0.5) - r() * mid * 34 * s, (9 + mid * 15 + r() * 8) * s];
        }).sort((p, q) => p[1] - q[1]);
      bubbles.forEach(([u, v, k], i) => gem(x, u, v, k * 1.25, k * 0.8, FOAM, seed * 100 + i, 15));
    },
    720,
    320,
    Math.round(a - 360),
    Math.round(b - 190),
  );
const POT = [540, 1330];
const flame = (cx, foot, w, h, tones, seed) =>
  layerOf((x) => {
    const L = [],
      R = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8,
        half = w * 0.5 * Math.pow(Math.sin(Math.PI * (0.22 + 0.78 * t)), 0.9),
        a = cx + Math.sin(t * 3 + seed) * w * 0.12 * t;
      L.push([a - half, foot - h * t]);
      R.push([a + half, foot - h * t]);
    }
    facets(x, [...L, ...R.reverse()], w * 0.3, tones, seed, { shade: (a, b) => (foot - b) / h, spread: 0.3 });
  });
const FLAMES = [
  [222, 1800, 170, 470, ['#ffd45e', '#f7932a', '#d9481c', '#a02a1c'], 1],
  [858, 1800, 170, 500, ['#ffd45e', '#f7932a', '#d9481c', '#a02a1c'], 2],
  [380, 1810, 230, 300, ['#ffe58a', '#ffb23c', '#ee6d22', '#c33a1c'], 3],
  [700, 1810, 230, 300, ['#ffe58a', '#ffb23c', '#ee6d22', '#c33a1c'], 4],
  [545, 1815, 200, 210, ['#fff6c8', '#ffd45e', '#f99a2e', '#e0561f'], 5],
];
const oval = (rx, ry, n = 28) => Array.from({ length: n }, (_, i) => [POT[0] + Math.cos((i / n) * TAU) * rx, POT[1] + Math.sin((i / n) * TAU) * ry]);
const SLAG = Array.from({ length: 11 }, (_, i) => {
  const a = i * 2.4,
    s = 0.24 * Math.sqrt(i + 0.4);
  return [POT[0] + Math.cos(a) * s * 300, POT[1] + Math.sin(a) * s * 74, 44 + ((i * 17) % 20), a];
});
const tree = (cx, foot, s, seed) =>
  layerOf((x) => {
    facets(x, [[cx - 10 * s, foot], [cx - 6 * s, foot - 130 * s], [cx + 6 * s, foot - 130 * s], [cx + 11 * s, foot]], 18 * s, ROCK, seed);
    for (const [a, b, k] of [
      [-52, -150, 62],
      [54, -160, 58],
      [0, -205, 74],
      [2, -140, 60],
    ])
      gem(x, cx + a * s, foot + b * s, k * s, k * 0.86 * s, GRASS, seed + k, 30 * s);
  });
const LAYERS = {
  valleys() {
    const cut = (centre, wide, seed) => Object.fromEntries(Array.from({ length: CUTS }, (_, i) => [i, layerOf((x) => facets(x, river(centre, i / CUTS, (i + 1) / CUTS, ...wide), wide[1] > 120 ? 72 : 40, WATER, seed, { shade: down(1330, 1960), spread: 0.55 }))]));
    const wide = cut(BIG, [34, 205], 41),
      thin = cut(SMALL, [12, 62], 43);
    return {
      sky: heaven(STORMY, 3),
      land: layerOf((x) => {
        ground(x, crest(1180, 44, 1), ['#8b7f78', '#6d6463', '#4d4a52'], 5, 100, 260);
        ground(x, crest(1322, 12, 3), SAND, 7, 96, 600);
        for (const [centre, w] of [
          [BIG, [46, 240]],
          [SMALL, [20, 86]],
        ])
          facets(x, river(centre, 0, 1, ...w), 60, ['#6b4330', '#4f3126', '#3a241f'], 9, { shade: down(1330, 1960), spread: 0.4 });
      }),
      ...Object.fromEntries(Object.entries(wide).map(([k, l]) => [`b${k}`, l])),
      ...Object.fromEntries(Object.entries(thin).map(([k, l]) => [`s${k}`, l])),
    };
  },
  torrent() {
    return {
      sky: heaven(STORMY, 13),
      ...banks(SAND, 4),
      a: stream(51),
      b: stream(52),
      ...Object.fromEntries(FOAMS.map((f, i) => [`f${i}`, foam(f)])),
    };
  },
  furnace() {
    return {
      sky: heaven(['#120d18', '#1f1520', '#38201f', '#6a321f', '#8a4422'], 23, 1700),
      floor: layerOf((x) => {
        ground(x, crest(1760, 8, 2), ['#4a2c24', '#33201f', '#1e1518'], 25, 90, 160);
        for (const [a, b, k] of [
          [210, 1800, 74],
          [345, 1840, 66],
          [540, 1852, 78],
          [735, 1840, 70],
          [870, 1800, 72],
        ])
          gem(x, a, b, k, k * 0.62, ['#6a5450', '#44363a', '#271f27'], a);
      }),
      pot: layerOf((x) => {
        const side = [...oval(330, 96).slice(0, 15), [POT[0] - 285, POT[1] + 150], [POT[0] - 190, POT[1] + 285], [POT[0] + 190, POT[1] + 285], [POT[0] + 285, POT[1] + 150]];
        facets(x, side, 84, ['#7a6a70', '#4c4350', '#2a2632', '#5a3228'], 27, { shade: (a, b) => (b - POT[1]) / 330, spread: 0.3 });
        facets(x, oval(338, 102), 60, ['#8d7c80', '#61545f'], 28, { shade: () => 0.5, spread: 0.8 });
      }),
      melt: layerOf((x) => facets(x, oval(296, 80), 56, GOLD, 29, { shade: (a, b) => 0.3 + (b - POT[1]) / 400, spread: 0.6 })),
      melt2: layerOf((x) => facets(x, oval(296, 80), 56, GOLD, 30, { shade: (a, b) => 0.3 + (b - POT[1]) / 400, spread: 0.6 })),
      ...Object.fromEntries(FLAMES.map((f, i) => [`l${i}`, flame(...f)])),
      ...Object.fromEntries(SLAG.map(([a, b, s], i) => [`d${i}`, layerOf((x) => gem(x, a, b, s, s * 0.46, ['#cfc4b4', '#9b8f88', '#6a5f62'], 60 + i, 22), 160, 100, Math.round(a - 80), Math.round(b - 50))])),
    };
  },
  cast() {
    return {
      sky: heaven(['#152a47', '#28506d', '#5d8a96', '#b5c6b4', '#e6d3a8'], 33),
      ...banks(SAND, 4),
      a: stream(51, ['#4fb0bd', '#2f8ba6', '#1f678c', '#174d74']),
      b: stream(52, ['#4fb0bd', '#2f8ba6', '#1f678c', '#174d74']),
      ...Object.fromEntries(FOAMS.map((f, i) => [`f${i}`, foam(f)])),
    };
  },
  stays() {
    const bright = ['#8fd3cf', '#4fb0bd', '#2f8ba6', '#1f678c'];
    return {
      sky: heaven(['#0e304c', '#144561', '#1c566c', '#a5c8b5', '#f3dfae'], 43),
      back: layerOf((x) => {
        ground(x, crest(1130, 38, 3), ['#a9c79a', '#7aa88a', '#55877a'], 45, 100, 300);
        ground(x, crest(1290, 16, 5), GRASS, 47, 84, 420);
      }),
      a: layerOf((x) => facets(x, ball(540, 1560, 470, 165, 5, 16), 74, bright, 53, { shade: (a, b) => (b - 1400) / 330, spread: 0.5 })),
      b: layerOf((x) => facets(x, ball(540, 1560, 470, 165, 5, 16), 74, bright, 54, { shade: (a, b) => (b - 1400) / 330, spread: 0.5 })),
      t0: tree(150, 1440, 1.25, 3),
      t1: tree(905, 1430, 1.5, 6),
      t2: tree(690, 1370, 0.85, 9),
      front: layerOf((x) => {
        ground(x, crest(1745, 16, 1), GRASS, 49, 80, 300);
        const r = rng(71);
        for (let i = 0; i < 46; i++) {
          const a = r() * W,
            b = 1770 + r() * 140,
            s = 26 + r() * 30;
          for (const q of [-0.5, 0, 0.5]) triangle(x, [[a - 6, b], [a + 6, b], [a + Math.sin(q) * s, b - Math.cos(q) * s]], mix(GRASS[0], GRASS[2], r()));
        }
      }),
    };
  },
};
const shimmer = (pen, clock, a = 1) => {
  pen.layer('a', a);
  pen.layer('b', a * (0.5 + 0.5 * Math.sin(clock * 0.9)));
};
const rainfall = (pen, clock, wind, amount) => {
  const ends = [];
  for (const [u, phase, speed, first] of DROPS) {
    if (first > amount) continue;
    const y = 880 + ((phase + clock * speed * 0.6) % 1) * 1040,
      a = u * 1240 - 60 - ((y - 880) / 1040) * (90 - wind * 700);
    ends.push(a, y, a - 6 + wind * 60, y + 62);
  }
  pen.streaks(ends, 2.6, [226, 236, 238], 0.5);
};
const ride = (pen, clock, wind, fn) =>
  FOAMS.forEach(([a, b, s], i) => {
    const speed = 38 + s * 22,
      at = ((a + 360 + clock * speed + wind * 300) % 1800) - 360;
    fn(i, at - a, Math.sin(clock * 0.9 + i * 1.7) * 7, a, b);
  });
const FRAMES = {
  valleys(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('land');
    for (let i = 0; i < CUTS; i++) {
      const come = ease((grown - 2 - i * 0.7) / 1.6),
        lap = 0.94 + 0.06 * Math.sin(clock * 1.3 - i);
      pen.layer(`b${i}`, come * lap);
      pen.layer(`s${i}`, come * lap);
    }
    rainfall(pen, clock, wind, ease(grown / 2.5));
  },
  torrent(pen, { clock, wind }) {
    pen.layer('sky');
    shimmer(pen, clock);
    pen.layer('back');
    ride(pen, clock, wind, (i, dx, dy) => pen.layer(`f${i}`, 1, dx, dy));
    pen.layer('front');
    rainfall(pen, clock, wind, 0.55);
  },
  furnace(pen, { clock, grown, length, wind }) {
    pen.layer('sky');
    pen.glow(540, 1640, 760, [[255, 170, 70], [220, 90, 40], [120, 40, 30]], [0.5 + 0.06 * Math.sin(clock * 1.4), 0.2, 0], [0, 0.45, 1]);
    pen.layer('floor');
    FLAMES.forEach(([cx, foot], i) => pen.within(cx, foot, 1, 0.92 + 0.12 * Math.sin(clock * 1.5 + i * 2), Math.sin(clock * 1.1 + i) * 0.05 - wind, () => pen.layer(`l${i}`)));
    pen.layer('pot');
    pen.layer('melt');
    pen.layer('melt2', 0.5 + 0.5 * Math.sin(clock * 0.8));
    const aside = ease((grown - length * 0.62) / 5);
    SLAG.forEach(([a, b, , q], i) => {
      const rise = ease((grown - 1.5 - i * 0.35) / 1.6),
        tx = POT[0] + Math.cos(q) * 262,
        ty = POT[1] + Math.sin(q) * 62;
      pen.layer(`d${i}`, rise, (tx - a) * aside + Math.sin(clock * 0.5 + i) * 5, (ty - b) * aside + Math.sin(clock * 0.8 + i * 1.6) * 2.5);
    });
  },
  cast(pen, { clock, grown, wind }) {
    const out = ease((grown - 0.6) / 6);
    pen.layer('sky');
    shimmer(pen, clock);
    pen.layer('back');
    const thrown = (up) =>
      FOAMS.forEach(([a, b, s], i) => {
        if (i % 2 !== up) return;
        const to = up ? 1262 - s * 24 : 1742 + s * 22,
          along = [80, 250, 420, 620, 690, 880, 1010][i];
        pen.within(along, to, 1 - out * 0.35, 1 - out * 0.45, 0, () => pen.layer(`f${i}`, 1 - 0.12 * out, (along - a) * (0.35 + 0.65 * out), (to - b) * out + Math.sin(clock * 0.9 + i) * 6 * (1 - out)));
      });
    thrown(1);
    pen.layer('front');
    thrown(0);
  },
  stays(pen, { clock, wind }) {
    pen.layer('sky');
    pen.layer('back');
    shimmer(pen, clock);
    const sway = Math.sin(clock * 0.6) * 0.012 - wind * 0.3;
    [
      ['t2', 690, 1370],
      ['t0', 150, 1440],
      ['t1', 905, 1430],
    ].forEach(([name, a, b]) => pen.within(a, b, 1, 1, sway, () => pen.layer(name)));
    pen.layer('front');
  },
};
const SCENES = live(LAYERS, FRAMES);
