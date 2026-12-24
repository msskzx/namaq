const page = (d, s, o) => ({ d, s, f: 'Hf', ...o }),
  DAYLIGHT = { ink: '#2c2430', au: '#8a3517' };
const STORY = {
  title: ['وكل في فلك'],
  sub: 'سورة يس، الآيات ٣٣ إلى ٤٠',
  ref: 'سورة يس، الآيات ٣٣ إلى ٤٠',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2.2,
  fps: 15,
  flat: 1,
  colors: { ink: '#fffaf0', gold: '#ffd98f' },
  tink: '#2c2430',
  tau: '#8a3517',
  pages: { 0: page(9, 74, DAYLIGHT), 1: page(9, 74, DAYLIGHT), 2: page(8, 78, DAYLIGHT), 3: page(10, 70, DAYLIGHT), 4: page(9, 78), 5: page(9, 78, DAYLIGHT), 6: page(10, 78), 7: page(12, 70) },
  shots: [
    { n: 'ground' },
    { n: 'garden', from: [1, -0.5], fade: 1.2 },
    { n: 'fruit', from: [2, -0.5], fade: 1.2 },
    { n: 'kinds', from: [3, -0.5], fade: 1.2 },
    { n: 'night', from: [4, -0.5], fade: 1.2 },
    { n: 'sun', from: [5, -0.5], fade: 1.2 },
    { n: 'moon', from: [6, -0.5], fade: 1.3 },
    { n: 'orbits', from: [7, -0.5], fade: 1.3 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const MORNING = [[0, '#f7ecd8'], [0.5, '#f3e2c6'], [0.8, '#e9d2ae'], [1, '#e9d2ae']],
  GREENS = ['#2f6b4a', '#4c8c55', '#7dab5a', '#a9c568'];
const loose = (x, top, colours, count, seed, w = 5) => {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const a = r() * W,
      b = top + 50 + Math.pow(r(), 1.1) * (H - top - 60),
      s = 14 + ((b - top) / (H - top)) * 26;
    curl(x, a, b, s * (0.7 + r() * 0.6), r() * TAU, r() < 0.5 ? 1 : -1, colours[Math.floor(r() * colours.length)], w, 1.3 + r() * 0.6);
  }
};
const wheat = (cx, foot, tall, seed) =>
  layerOf((x) => {
    const r = rng(seed),
      lean = (r() - 0.5) * 70,
      at = (t) => [cx + lean * t * t, foot - tall * t];
    strip(x, Array.from({ length: 20 }, (_, i) => at(i / 19)), GREENS[2], 6);
    for (const [t, way] of [
      [0.2, 1],
      [0.36, -1],
    ])
      petal(x, ...at(t), tall * 0.34, 26, -Math.PI / 2 + way * 0.8, GREENS[1], { w: 4 });
    const colour = ['#d9962f', '#e8b04a', '#c97f28'][seed % 3];
    for (let i = 0; i < 6; i++) {
      const t = 0.62 + i * 0.066;
      for (const way of [-1, 1]) petal(x, ...at(t), 62 - i * 3, 30, -Math.PI / 2 + way * 0.55, colour, { w: 4 });
    }
    petal(x, ...at(1), 64, 28, -Math.PI / 2, colour, { w: 4 });
  });
const palm = (cx, foot, tall, size, seed) =>
  layerOf((x) => {
    const r = rng(seed),
      top = foot - tall;
    for (let i = 0; i <= Math.round(tall / 30); i++) {
      const b = foot - i * 30;
      if (b < top + 8) break;
      coil(x, cx + Math.sin(i * 0.12) * 14, b, (a) => [Math.cos(a) * size * 0.15, Math.sin(a) * 17], i % 2 ? '#9b6238' : '#b97a47', { w: 4 });
    }
    const head = cx + Math.sin((tall / 30) * 0.12) * 14;
    [-3.25, 0.1, -2.75, -0.4, -2.25, -0.9, -1.57].forEach((q, k) => {
      const long = size * (0.92 + r() * 0.12),
        at = (t) => [head + Math.cos(q) * long * t, top + Math.sin(q) * long * t + size * 0.52 * t * t];
      for (let i = 9; i >= 1; i--) {
        const t = i / 9.4,
          [a, b] = at(t),
          [a2, b2] = at(t + 0.03),
          along = Math.atan2(b2 - b, a2 - a);
        for (const way of [-1, 1]) petal(x, a, b, size * 0.27 * Math.sin(Math.PI * (0.2 + 0.7 * t)), size * 0.07, along + way * 0.75, GREENS[(k + (way > 0 ? 1 : 0)) % 3], { w: 3.4 });
      }
      strip(x, Array.from({ length: 16 }, (_, i) => at(i / 15)), GREENS[3], 5);
    });
    for (const way of [-1, 1])
      for (let i = 0; i < 9; i++) coil(x, head + way * (size * 0.2 + (i % 3) * 17 - 14), top + size * 0.22 + Math.floor(i / 3) * 24 + (i % 3) * 5, round(13), i % 2 ? '#a8452c' : '#c4612f', { w: 3.4 });
  });
const grapes = (x, cx, cy, r, rows, seed, colours = ['#6d3b7d', '#8a4c93', '#55306b']) => {
  const g = rng(seed);
  for (let row = rows - 1; row >= 0; row--) {
    const n = Math.max(1, Math.round((rows - row) * 0.86));
    for (let i = 0; i < n; i++) coil(x, cx + (i - (n - 1) / 2) * r * 1.86 + (g() - 0.5) * r * 0.3, cy + row * r * 1.55, round(r * (0.92 + g() * 0.14)), colours[Math.floor(g() * 3)], { w: Math.max(3, r * 0.12), seed: row * 9 + i });
  }
};
const vineLeaf = (x, cx, cy, s, q, colour) => {
  for (const [a, k] of [
    [-1.35, 0.75],
    [1.35, 0.75],
    [-0.68, 0.95],
    [0.68, 0.95],
    [0, 1.1],
  ])
    petal(x, cx, cy, s * k, s * 0.5, q + a, colour, { w: Math.max(3, s * 0.045) });
};
const water = (y, long, way, colours, seed) =>
  layerOf(
    (x) => {
      const r = rng(seed);
      for (let i = 0; i < 7; i++) {
        const P = [];
        for (let a = -120; a <= W + 120; a += 10) P.push([a, y + i * 17 + Math.sin(a * 0.011 + i * 0.5 + seed) * 13]);
        strip(x, P, colours[i % colours.length], 8);
      }
      for (let i = 0; i < 9; i++) curl(x, -60 + i * 145 + r() * 40, y + 18 + r() * 70, 26 + r() * 14, Math.PI, way, i % 2 ? '#e9f4f2' : colours[1], 6, 1.7);
    },
    W + 240,
    H,
    -120,
    0,
  );
const BLUES = ['#1f6f93', '#4a9bb5', '#8cc4cc', '#2d83a6'];
const flower = (kind, cx, foot, tall, seed) =>
  layerOf((x) => {
    const r = rng(seed),
      top = foot - tall,
      bend = (r() - 0.5) * 50,
      at = (t) => [cx + bend * Math.sin(t * 2), foot - tall * t],
      head = at(1);
    strip(x, Array.from({ length: 20 }, (_, i) => at(i / 19)), GREENS[1], 7);
    [0.22, 0.42, 0.6].forEach((t, i) => petal(x, ...at(t), 110 - i * 16, 40, -Math.PI / 2 + (i % 2 ? 1 : -1) * 0.95, GREENS[(i + seed) % 4], { w: 4 }));
    const ring = (n, long, wide, colour, turn = 0) => {
      for (let i = 0; i < n; i++) petal(x, ...head, long, wide, turn + (i / n) * TAU, colour, { w: 4 });
    };
    if (kind === 0) {
      ring(11, 100, 40, '#d9534a');
      coil(x, ...head, round(34), '#f0b93c', { w: 5 });
    } else if (kind === 1) {
      for (let i = 0; i < 26; i++) coil(x, head[0] + (r() - 0.5) * 60 * (1 - i / 34), head[1] + 60 - i * 7.5, round(15 - i * 0.22), i % 2 ? '#7a5bb0' : '#9b7dcb', { w: 3.4 });
    } else if (kind === 2) {
      ring(16, 92, 26, '#f3efe2');
      coil(x, ...head, round(30), '#e3a02e', { w: 5 });
    } else if (kind === 3) {
      for (let i = 0; i < 22; i++) {
        const q = i * 2.4,
          s = 13 * Math.sqrt(i);
        coil(x, head[0] + Math.cos(q) * s, head[1] + Math.sin(q) * s, round(19), i % 3 ? '#e58a3a' : '#f0ae52', { w: 3.6 });
      }
    } else if (kind === 4) {
      ring(6, 104, 58, '#3f7fb5', 0.3);
      ring(6, 62, 36, '#8dbbd9', 0.8);
      coil(x, ...head, round(18), '#f4d674', { w: 4 });
    } else if (kind === 5) {
      for (let i = 0; i < 12; i++) petal(x, head[0], head[1] + 70 - i * 13, 74 - i * 3, 24, -Math.PI / 2 + (i % 2 ? 0.75 : -0.75), i % 3 ? '#c94f7c' : '#e283a3', { w: 3.6 });
    } else {
      ring(9, 80, 46, '#b33a5a');
      ring(7, 50, 34, '#e0708a', 0.3);
      coil(x, ...head, round(16), '#ffd98f', { w: 4 });
    }
  });
const KINDS = [
  [1, 130, 1870, 520, 3],
  [0, 300, 1880, 690, 4],
  [2, 455, 1870, 440, 5],
  [4, 610, 1880, 760, 6],
  [3, 770, 1870, 560, 7],
  [6, 930, 1880, 700, 8],
  [5, 1030, 1870, 420, 9],
];
const stars = (count, seed, low, { from = 700, clear = [] } = {}) =>
  layerOf((x) => {
    const r = rng(seed);
    for (let i = 0; i < count; i++) {
      const a = r() * W,
        b = from + r() * (low - from),
        s = 6 + r() * 9,
        colour = r() < 0.5 ? '#e9e2c6' : '#a9bde0';
      if (clear.every(([u, v, d]) => Math.hypot(a - u, b - v) > d + 26)) coil(x, a, b, round(s), colour, { w: 3 });
    }
  });
const village = (x, foot, dark) => {
  const box = (a, w, h) => {
    x.fillStyle = dark[0];
    x.fillRect(a, foot - h, w, h + 40);
    strip(x, [[a, foot + 30], [a, foot - h], [a + w, foot - h], [a + w, foot + 30]], dark[1], 7);
    for (let i = 0; i < Math.floor(w / 62); i++) coil(x, a + 36 + i * 60, foot - h + 48, (q) => [Math.cos(q) * 12, Math.sin(q) * 18], dark[2], { w: 3.4 });
  };
  box(610, 190, 150);
  box(770, 130, 230);
  box(480, 160, 110);
};
const sunDisc = (cx, cy, r) =>
  layerOf((x) => {
    for (let i = 0; i < 24; i++) petal(x, cx + Math.cos((i / 24) * TAU) * r * 1.05, cy + Math.sin((i / 24) * TAU) * r * 1.05, r * (i % 2 ? 0.62 : 0.44), r * 0.2, (i / 24) * TAU, i % 2 ? '#e8872c' : '#f2ad3d', { w: Math.max(3, r * 0.035) });
    coil(x, cx, cy, round(r), '#f4b63f', { w: Math.max(4, r * 0.055), ground: '#a8481a', fill: 0.4 });
  });
const moonAt = (x, cx, cy, r, phase, q = 0) => {
  coil(x, cx, cy, round(r), '#2c3a63', { w: Math.max(2.6, r * 0.05), fill: 0.3, ground: '#0c1330' });
  const k = Math.cos(phase * TAU),
    way = phase < 0.5 ? 1 : -1,
    bow = (m) =>
      Array.from({ length: 41 }, (_, i) => {
        const v = Math.sin((i / 40 - 0.5) * Math.PI),
          u = Math.cos((i / 40 - 0.5) * Math.PI) * m * way;
        return [cx + (u * Math.cos(q) - v * Math.sin(q)) * r, cy + (u * Math.sin(q) + v * Math.cos(q)) * r];
      }),
    w = Math.max(2.6, r * 0.045),
    n = Math.max(1, Math.round(((1 - k) * r) / (w * 1.7)));
  trace(x, [...bow(1), ...bow(k).reverse()], true);
  x.fillStyle = '#cbbf9c';
  x.fill();
  for (let i = 0; i <= n; i++) strip(x, bow(lerp(k, 1, i / n)), '#f3ead0', w, { shadow: false });
};
const PHASES = Array.from({ length: 9 }, (_, i) => {
  const a = Math.PI * (0.06 + (0.88 * i) / 8);
  return [540 + Math.cos(a) * 430, 1290 - Math.sin(a) * 340, 46 + 16 * Math.sin(a), 0.07 + (0.86 * i) / 8];
});
const SPIN = [540, 1450],
  RINGS = [
    405,
    262,
  ];
const LAYERS = {
  ground() {
    return {
      sky: card(MORNING, 1),
      dead: layerOf((x) => {
        hill(x, rise(1230, 34, 1), '#c3a37b');
        hill(x, rise(1400, 30, 3), '#b18d64');
        hill(x, rise(1600, 26, 5), '#9d7850');
        loose(x, 1260, ['#8a6541', '#d2b48b', '#75543a'], 42, 7);
      }),
      green: layerOf((x) => {
        hill(x, rise(1230, 34, 1), '#8fb06a');
        hill(x, rise(1400, 30, 3), '#6c9a58');
        hill(x, rise(1600, 26, 5), '#4a7d4c');
        loose(x, 1260, [GREENS[0], GREENS[3], '#5f9a55'], 42, 7);
      }),
      ...Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`w${i}`, wheat(70 + i * 118, 1700 + (i % 2) * 130, 430 + ((i * 53) % 120), i + 2)])),
    };
  },
  garden() {
    return {
      sky: card(MORNING, 2),
      land: layerOf((x) => {
        hill(x, rise(1330, 26, 2), '#8fb06a');
        hill(x, rise(1480, 20, 4), '#6c9a58');
        loose(x, 1340, [GREENS[0], GREENS[3]], 16, 8);
      }),
      p0: palm(230, 1500, 440, 270, 3),
      p1: palm(850, 1540, 560, 310, 5),
      vine: layerOf((x) => {
        for (const a of [400, 680]) strip(x, [[a, 1610], [a, 1240]], '#8a5a36', 13);
        strip(x, Array.from({ length: 24 }, (_, i) => [370 + i * 15, 1240 + Math.sin(i * 0.6) * 9]), '#7a4d2e', 11);
        for (let i = 0; i < 6; i++) vineLeaf(x, 385 + i * 62, 1238 + (i % 2) * 18, 62, Math.PI / 2 + (i - 2.5) * 0.25, GREENS[(i % 3) + 0]);
        [440, 545, 645].forEach((a, i) => grapes(x, a, 1300 + (i % 2) * 22, 17, 6, i + 2));
      }),
      w0: water(1640, 1, 1, BLUES, 1),
      w1: water(1745, 1, -1, [BLUES[3], BLUES[2], BLUES[0]], 4),
      bank: layerOf((x) => {
        hill(x, rise(1868, 10, 6), '#4a7d4c');
      }),
    };
  },
  fruit() {
    return {
      sky: card(MORNING, 3),
      branch: layerOf((x) => {
        strip(x, Array.from({ length: 40 }, (_, i) => [-30 + i * 30, 860 + Math.sin(i * 0.23) * 40]), '#7a4d2e', 22);
        strip(x, [[330, 890], [330, 1010]], '#7a4d2e', 12);
        strip(x, [[790, 860], [790, 1000]], '#c98a3a', 16);
      }),
      leaves: layerOf((x) => {
        [[150, 900, 2.1], [470, 850, 1.1], [600, 880, 2], [940, 870, 1]].forEach(([a, b, q], i) => vineLeaf(x, a, b, 150, q, GREENS[i % 3]));
      }),
      ...Object.fromEntries(
        [0, 1, 2].map((k) => [
          `g${k}`,
          layerOf((x) => {
            const all = [];
            for (let row = 0; row < 9; row++) for (let i = 0; i < Math.max(1, Math.round((9 - row) * 0.72)); i++) all.push([row, i, Math.max(1, Math.round((9 - row) * 0.72))]);
            all.reverse().forEach(([row, i, n], j) => {
              if (Math.floor(row / 3) !== k) return;
              coil(x, 330 + (i - (n - 1) / 2) * 78, 1040 + row * 68, round(41), ['#6d3b7d', '#8a4c93', '#55306b'][(j * 7) % 3], { w: 5, seed: j });
            });
          }),
        ]),
      ),
      ...Object.fromEntries(
        [0, 1, 2].map((k) => [
          `d${k}`,
          layerOf((x) => {
            for (let i = 0; i < 9; i++) {
              const q = Math.PI / 2 + (i - 4) * 0.13,
                at = (t) => [790 + Math.cos(q) * 560 * t, 990 + Math.sin(q) * 620 * t];
              if (k === 0) strip(x, [at(0), at(0.5), at(0.95)], '#d99a45', 6);
              for (let j = 0; j < 7; j++) {
                const t = 0.2 + j * 0.125;
                if (Math.floor(j / 2.4) === k) coil(x, at(t)[0] + (j % 2 ? 11 : -11), at(t)[1], turned((a) => [Math.cos(a) * 36, Math.sin(a) * 23], q), ['#a8452c', '#c4612f', '#8a3422'][(i + j) % 3], { w: 4 });
              }
            }
          }),
        ]),
      ),
    };
  },
  kinds() {
    return {
      sky: card(MORNING, 4),
      ...Object.fromEntries(KINDS.map((k, i) => [`k${i}`, flower(...k)])),
      land: layerOf((x) => {
        hill(x, rise(1770, 14, 2), '#4a7d4c');
        loose(x, 1760, [GREENS[0], GREENS[3]], 14, 9);
      }),
    };
  },
  night() {
    const land = (tones, houses) =>
      layerOf((x) => {
        hill(x, rise(1440, 30, 1), tones[0]);
        village(x, 1560, houses);
        hill(x, rise(1580, 24, 3), tones[1]);
        hill(x, rise(1740, 20, 5), tones[2]);
      });
    return {
      sky: card([[0, '#0d1535'], [0.6, '#1c2a55'], [1, '#33406b']], 5),
      stars: stars(58, 6, 1400, { from: 800 }),
      dark: land(['#26345c', '#1c2849', '#131c38'], ['#2b3862', '#4a5a8c', '#141d3a']),
      day: layerOf((x) => {
        x.drawImage(card([[0, '#1c5870'], [0.45, '#2b7488'], [0.72, '#8dbcb4'], [1, '#f0d9a6']], 6).c, 0, 0);
        const L = land(['#8fb06a', '#6c9a58', '#4a7d4c'], ['#d9b98c', '#f0dcb6', '#8a5a36']);
        x.drawImage(L.c, 0, 0);
      }),
      edge: layerOf(
        (x) => {
          for (let i = 0; i < 5; i++) strip(x, [[30 + i * 15, -10], [30 + i * 15, H + 10]], ['#fff6dd', '#f4d58c', '#efb95c', '#e08c3c', '#b85f3a'][i], 11);
        },
        140,
        H,
      ),
    };
  },
  sun() {
    return {
      sky: card([[0, '#f8e6c0'], [0.5, '#f6d59c'], [0.8, '#eeb576'], [1, '#e39a63']], 7),
      path: layerOf((x) => {
        for (let i = 0; i < 30; i++) {
          const a = Math.PI * (0.02 + (0.96 * i) / 29);
          coil(x, 540 + Math.cos(a) * 400, 1540 - Math.sin(a) * 560, round(9), '#c9793f', { w: 3 });
        }
      }),
      sun: sunDisc(540, 1540, 118),
      land: layerOf((x) => {
        hill(x, rise(1500, 34, 2), '#c98352');
        hill(x, rise(1640, 28, 4), '#a8623f');
        hill(x, rise(1780, 20, 6), '#834632');
        loose(x, 1560, ['#e0a267', '#6d3628'], 22, 5);
      }),
    };
  },
  moon() {
    return {
      sky: card([[0, '#0d1535'], [0.6, '#18244d'], [1, '#2a3664']], 8),
      stars: stars(44, 16, 1860, { from: 930, clear: [...PHASES, [330, 1480, 165], [830, 1480, 190]] }),
      ...Object.fromEntries(PHASES.map(([a, b, r, p], i) => [`m${i}`, layerOf((x) => moonAt(x, a, b, r, p, p < 0.5 ? 0.35 : -0.35))])),
      big: layerOf((x) => moonAt(x, 330, 1480, 165, 0.925, -0.35)),
      stalk: layerOf((x) => {
        const bow = (k) => Array.from({ length: 40 }, (_, i) => {
          const a = -0.35 + Math.PI / 2 + 0.12 + (i / 39) * (Math.PI - 0.24);
          return [830 + Math.cos(a) * (165 + k), 1480 + Math.sin(a) * (165 + k)];
        });
        [-9, 0, 9].forEach((k, i) => strip(x, bow(k), ['#a9743c', '#d9a65a', '#8a5a2e'][i], 9));
        const [a, b] = bow(0)[0];
        for (let i = 0; i < 9; i++) strip(x, [[a, b], [a + 20 + i * 9, b - 26 + i * 3], [a + 46 + i * 11, b - 40 + i * 15]], i % 2 ? '#c08a48' : '#e2b56c', 4);
      }),
    };
  },
  orbits() {
    return {
      sky: card([[0, '#0b1230'], [0.55, '#14204a'], [1, '#202c5a']], 9),
      stars: stars(62, 26, 1890, { from: 1040 }),
      rings: layerOf((x) => {
        for (const r of RINGS)
          for (const more of [0, 13]) strip(x, Array.from({ length: 121 }, (_, i) => [SPIN[0] + Math.cos((i / 120) * TAU) * (r + more), SPIN[1] + Math.sin((i / 120) * TAU) * (r + more)]), more ? '#5a6ba6' : '#8c9ccf', 5);
      }),
      sun: sunDisc(...SPIN, 74),
      moon: layerOf((x) => moonAt(x, ...SPIN, 62, 0.36, 0.3)),
    };
  },
};
const FRAMES = {
  ground(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('dead');
    pen.layer('green', ease((grown - 2.6) / 4));
    for (let i = 0; i < 9; i++) {
      const up = ease((grown - 4.2 - ((i * 5) % 9) * 0.3) / 3);
      if (up > 0) pen.within(70 + i * 118, 1700 + (i % 2) * 130, 0.3 + up * 0.7, up, Math.sin(clock * 0.8 + i) * 0.02 - wind * 0.4, () => pen.layer(`w${i}`));
    }
  },
  garden(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('land');
    const sway = Math.sin(clock * 0.6) * 0.012 - wind * 0.25;
    [
      ['p0', 230, 1500, 0.2],
      ['p1', 850, 1540, 0.9],
      ['vine', 540, 1610, 1.7],
    ].forEach(([name, a, b, late], i) => {
      const up = ease((grown - late) / 3);
      pen.within(a, b, 0.4 + up * 0.6, up, i === 2 ? 0 : sway, () => pen.layer(name));
    });
    const flow = ease((grown - 4) / 3);
    pen.layer('w0', flow, Math.sin(clock * 0.7) * 26 + wind * 120, 26 * (1 - flow) + Math.sin(clock) * 4);
    pen.layer('w1', flow, -Math.sin(clock * 0.6 + 1) * 26 + wind * 160, 40 * (1 - flow) + Math.sin(clock * 0.9 + 2) * 4);
    pen.layer('bank');
  },
  fruit(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('branch');
    pen.within(330, 900, 1, 1, Math.sin(clock * 0.7) * 0.02 - wind * 0.4, () => [2, 1, 0].forEach((k) => pen.layer(`g${k}`, ease((grown - 0.3 - k * 1.1) / 1.8))));
    pen.within(790, 900, 1, 1, Math.sin(clock * 0.6 + 1) * 0.02 - wind * 0.4, () => [0, 1, 2].forEach((k) => pen.layer(`d${k}`, ease((grown - 0.8 - k * 1.1) / 1.8))));
    pen.layer('leaves');
  },
  kinds(pen, { clock, grown, wind }) {
    pen.layer('sky');
    KINDS.forEach(([, cx, foot], i) => {
      const up = ease((grown - 0.2 - ((i * 3) % 7) * 0.7) / 2.8);
      if (up > 0) pen.within(cx, foot, 0.3 + up * 0.7, up, Math.sin(clock * 0.7 + i * 1.3) * 0.022 - wind * 0.4, () => pen.layer(`k${i}`));
    });
    pen.layer('land');
  },
  night(pen, { clock, grown }) {
    const away = ease((grown - 1.4) / 6.4) * 1230;
    pen.layer('sky');
    pen.layer('stars', 0.8 + 0.2 * Math.sin(clock * 0.8));
    pen.layer('dark');
    pen.layer('day', 1, -away);
    pen.layer('edge', cl(away / 40), 1080 - away - 30);
  },
  sun(pen, { grown }) {
    const a = Math.PI * (0.2 + 0.72 * ease(grown / 11));
    pen.layer('sky');
    pen.layer('path');
    pen.glow(540 + Math.cos(a) * 400, 1540 - Math.sin(a) * 560, 420, [[255, 226, 150], [255, 200, 120], [240, 160, 90]], [0.5, 0.18, 0], [0, 0.45, 1]);
    pen.layer('sun', 1, Math.cos(a) * 400, -Math.sin(a) * 560);
    pen.layer('land');
  },
  moon(pen, { clock, grown }) {
    pen.layer('sky');
    pen.layer('stars', 0.75 + 0.25 * Math.sin(clock * 0.8));
    PHASES.forEach((_, i) => pen.layer(`m${i}`, ease((grown - 0.3 - i * 0.6) / 1)));
    pen.layer('big', ease((grown - 5.8) / 1.6));
    pen.layer('stalk', ease((grown - 7) / 1.8));
  },
  orbits(pen, { clock, grown }) {
    pen.layer('sky');
    pen.layer('stars', 0.75 + 0.25 * Math.sin(clock * 0.8));
    pen.layer('rings');
    const s = -0.7 - grown * 0.12,
      m = 2.2 - grown * 0.2,
      [big, small] = RINGS;
    pen.glow(SPIN[0] + Math.cos(s) * (big + 6), SPIN[1] + Math.sin(s) * (big + 6), 300, [[255, 214, 130], [240, 170, 90], [200, 120, 80]], [0.45, 0.15, 0], [0, 0.45, 1]);
    pen.layer('sun', 1, Math.cos(s) * (big + 6), Math.sin(s) * (big + 6));
    pen.layer('moon', 1, Math.cos(m) * (small + 6), Math.sin(m) * (small + 6));
  },
};
const SCENES = live(LAYERS, FRAMES);
