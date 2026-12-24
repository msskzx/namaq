const page = (d, s = 76, o = {}) => ({ d, s, ...o });
const WOOL = { ink: '#fbf1da', au: '#f2c45e' };
const STORY = {
  title: ['كمثل الغيث'],
  sub: 'صحيح البخاري ٧٩',
  ref: 'صحيح البخاري ٧٩',
  isnad: 1,
  hold: 3,
  fps: 15,
  flat: 1,
  colors: { ink: '#2c1d2b', gold: '#7d2c24' },
  pages: { 0: page(6.5, 60), 1: page(9, 72, WOOL), 2: page(7.5), 3: page(9, 74), 4: page(9, 72), 5: page(8.5, 74), 6: page(8.5, 74), 7: page(7.5, 74), 8: page(6, 80) },
  shots: [
    { n: 'dry' },
    { n: 'rain', from: [1, -0.6], fade: 1.3 },
    { n: 'pure', from: [2, -0.5], fade: 1.3 },
    { n: 'rock', from: [3, -0.5], fade: 1.2 },
    { n: 'plain', from: [4, -0.5], fade: 1.2 },
    { n: 'gives', from: [5, -0.5], fade: 1.2 },
    { n: 'bare', from: [6, -0.5], fade: 1.2 },
    { n: 'sheet', from: [7, -0.5], fade: 1.2 },
  ],
};
const LAND = LIVE.ghayth.GROUND_LINE,
  EDGE = LIVE.ghayth.HEM,
  FOOT = EDGE + 6;
const RED = '#9c3428',
  SAFFRON = '#d99a35',
  UNDYED = '#efe1c1',
  INDIGO = '#26375f',
  DARK = '#2c1d2b';
const bands = (x, C, top, low) => {
  const h = (low - top) / C.length;
  C.forEach((c, i) => {
    block(x, -200, top + i * h, 1600, h + 2, c);
    if (i) for (let a = -200; a < 1300; a += 72) block(x, a + (i % 2) * 36, top + i * h - 12, 36, 12, c);
  });
};
const sky = (C) => woven(W, H, 0, 0, (x) => bands(x, C, 0, LAND + 30));
const border = () =>
  woven(W, H, 0, 0, (x) => {
    block(x, 0, EDGE, W, 170, RED);
    block(x, 0, EDGE, W, 18, DARK);
    block(x, 0, EDGE + 18, W, 12, SAFFRON);
    const m = EDGE + 98;
    for (let a = -20; a < W + 90; a += 122) {
      for (const [s, c] of [[54, DARK], [42, UNDYED], [28, INDIGO], [13, SAFFRON]]) poly(x, [[a, m - s], [a + s, m], [a, m + s], [a - s, m]], c);
      poly(x, [[a + 61, m - 24], [a + 72, m], [a + 61, m + 24], [a + 50, m]], SAFFRON);
    }
  });
const steps = (P) => P.flatMap(([a, b], i) => (i ? [[a, P[i - 1][1]], [a, b]] : [[a, b]]));
const range = (base, tall, C, seed) =>
  woven(W, H, 0, 0, (x) => {
    const r = rng(seed),
      P = [];
    let peak = [-80, 0.5 + r() * 0.5];
    while (peak[0] < W + 100) {
      const next = [peak[0] + 190 + r() * 170, 0.45 + r() * 0.55];
      for (let k = 0; k < 9; k++) {
        const u = k / 9,
          dip = Math.abs(u - 0.5) * 2;
        P.push([lerp(peak[0], next[0], u), base - tall * lerp(peak[1], next[1], u) * (0.36 + 0.64 * dip)]);
      }
      peak = next;
    }
    C.forEach((c, i) => poly(x, [...steps(P.map(([a, b]) => [a, lerp(b, base, i / C.length)])), [W + 60, H], [-60, H]], c));
  });
const soil = (C, seed, marks) =>
  woven(W, H, 0, 0, (x) => {
    const h = (EDGE - LAND + 40) / C.length;
    C.forEach((c, i) => {
      const P = [];
      for (let a = -60; a <= W + 60; a += 60) P.push([a, LAND + i * h + Math.sin(a * 0.006 + i * 1.7 + seed) * (i ? 16 : 10)]);
      poly(x, [...steps(P), [W + 60, H], [-60, H]], c);
    });
    marks?.(x);
  });
const cloud = (s, C) =>
  woven(620 * s, 300 * s, 310 * s, 230 * s, (x) => {
    x.scale(s, s);
    C.forEach((c, i) => {
      const k = 1 - i * 0.17;
      for (const [a, b, w] of [[-190, 0, 84], [-90, -60, 112], [40, -92, 128], [160, -34, 104], [230, 10, 60]]) {
        block(x, a * k - w * k, b * k + i * 6, w * 2 * k, 70, c);
        block(x, a * k - w * k * 0.7, b * k - 34 * k + i * 6, w * 1.4 * k, 90, c);
        block(x, a * k - w * k * 0.4, b * k - 58 * k + i * 6, w * 0.8 * k, 90, c);
      }
    });
  });
const disc = (C, R = 92) =>
  woven(320, 320, 160, 160, (x) => {
    for (let i = 0; i < 12; i++) {
      const q = (i / 12) * TAU;
      poly(x, [[Math.cos(q - 0.13) * (R + 12), Math.sin(q - 0.13) * (R + 12)], [Math.cos(q) * (R + 54), Math.sin(q) * (R + 54)], [Math.cos(q + 0.13) * (R + 12), Math.sin(q + 0.13) * (R + 12)]], C[0]);
    }
    C.forEach((c, i) => round(x, 0, 0, R - i * 26, R - i * 26, c));
  });
const blades = (tall, C, seed, bloom) =>
  woven(W + 80, tall + 24, 40, tall + 12, (x) => {
    const r = rng(seed);
    for (let a = -30; a < W + 40; a += 17) {
      const l = tall * (0.5 + r() * 0.5),
        lean = (r() - 0.5) * 46;
      poly(x, [[a - 9, 14], [a + 11, 14], [a + lean + 3, -l], [a + lean - 3, -l]], C[(r() * C.length) | 0]);
      if (bloom && r() < 0.24) {
        const c = bloom[(r() * bloom.length) | 0];
        poly(x, [[a + lean, -l - 17], [a + lean + 19, -l + 2], [a + lean, -l + 21], [a + lean - 19, -l + 2]], c);
        poly(x, [[a + lean, -l - 6], [a + lean + 8, -l + 2], [a + lean, -l + 10], [a + lean - 8, -l + 2]], '#f3d585');
      }
    }
  });
const GREENS = [
  ['#7f8f3f', '#63792f', '#94a04c'],
  ['#4f7034', '#6f8a3a', '#3d5c30'],
  ['#355a35', '#55793a', '#28492e'],
];
const meadow = () => [
  [LAND + 74, blades(120, GREENS[0], 3)],
  [LAND + 168, blades(158, GREENS[0], 5, [RED, UNDYED])],
  [LAND + 276, blades(190, GREENS[1], 7)],
  [LAND + 390, blades(210, GREENS[1], 9, ['#c65a35', SAFFRON, UNDYED])],
  [LAND + 500, blades(214, GREENS[2], 11)],
];
const tree = (s, fruit) =>
  woven(360 * s, 520 * s, 180 * s, 500 * s, (x) => {
    x.scale(s, s);
    poly(x, [[-24, 10], [24, 10], [13, -240], [-13, -240]], '#5b3528');
    const tiers = [[0, -400, 78], [0, -330, 128], [0, -258, 158], [0, -196, 120]];
    tiers.forEach(([a, b, w], i) => poly(x, steps([[a - w, b + 40], [a - w * 0.66, b - 4], [a - w * 0.3, b - 34], [a + w * 0.3, b - 34], [a + w * 0.66, b - 4], [a + w, b + 40]]).concat([[a + w, b + 62], [a - w, b + 62]]), ['#4f7034', '#3d5c30', '#4f7034', '#355a35'][i]));
    if (fruit) for (const [a, b] of [[-40, -370], [34, -400], [-88, -292], [6, -316], [84, -300], [-52, -226], [46, -232], [112, -238], [-116, -226], [0, -176]]) poly(x, [[a, b - 17], [a + 17, b], [a, b + 17], [a - 17, b]], fruit);
  });
const BLUE = ['#2f5c84', '#3f7899', '#5a93a8'];
const ripples = (x, top, low, from, to) => {
  const r = rng(6);
  for (let b = top; b < low; b += 24) for (let a = from + r() * 90; a < to - 40; a += 110 + r() * 120) block(x, a, b, 50 + r() * 50, 6, r() < 0.6 ? '#a9ccc8' : '#79aab6');
};
const own = (l, a = 0, b = 0) => placed(l.c, a - l.px, b - l.py);
const many = (name, pieces) => Object.fromEntries(pieces.map((l, i) => [`${name}${i}`, own(l)]));
let HEMS;
const hems = () =>
  (HEMS ??= { foot: seenIn(own(border()), EDGE, H) });
const CLEAR = ['#f0e4c8', '#efe0bd', '#eed9ab', '#ecd096', '#e6bf7c', '#dda864'],
  AFTER = ['#e6e2cb', '#dde0c8', '#d0dcc6', '#c2d6c5', '#b7cfc4', '#e3d3a2'],
  DUST = ['#c98d55', '#bb7a47', '#a9673c', '#8f5333'],
  LOAM = ['#7a4a32', '#673c2b', '#533026', '#412622'],
  SALT = ['#e0cfa6', '#d6c193', '#cbb380', '#bda26f'];
const cracks = (x) => {
  const r = rng(12);
  for (let i = 0; i < 34; i++) {
    let a = r() * W,
      b = LAND + 50 + r() * 360;
    for (let k = 0; k < 4; k++) {
      const n = [a + (r() - 0.5) * 130, b + 12 + r() * 26];
      poly(x, [[a, b], [a + 9, b], [n[0] + 9, n[1]], [n[0], n[1]]], '#6f3d29');
      [a, b] = n;
    }
  }
};
const LAYERS = {
  dry() {
    const back = sky(CLEAR),
      far = range(LAND + 30, 200, ['#b98a6c', '#a87558', '#96634a'], 4),
      near = soil(DUST, 1, cracks),
      sun = disc([RED, SAFFRON, '#f0c96c']),
      C = [cloud(1, ['#5e6f8c', '#7d8ba0']), cloud(0.8, ['#7d8ba0', '#a3aab0'])];
    return { sky: own(back), sun: own(sun), ...many('cloud', C), far: own(far), near: own(near), ...hems() };
  },
  rain() {
    const back = sky(['#1f2b4c', '#26375f', '#2f4670', '#3b5a80', '#517590', '#7693a0']),
      far = range(LAND + 30, 200, ['#54586e', '#474a62', '#3b3d55'], 4),
      near = soil(['#8a5b42', '#774b38', '#643d30', '#503028'], 1),
      C = [cloud(1.1, ['#141d38', '#2b3a5c', '#465a7c']), cloud(1, ['#1a2544', '#364868', '#5a6d8a']), cloud(1.2, ['#141d38', '#30416a'])];
    return { sky: own(back), far: own(far), near: own(near), ...many('cloud', C), ...hems() };
  },
  pure() {
    const back = sky(AFTER),
      far = range(LAND + 30, 170, ['#8aa08c', '#75907a', '#617c68'], 4),
      near = soil(LOAM, 1),
      M = meadow(),
      C = [cloud(1, ['#9fb0b4', '#c8cfc6', '#e6e2cf']), cloud(0.8, ['#b0bdbb', '#dcdccb'])];
    return { sky: own(back), ...many('cloud', C), far: own(far), near: own(near), ...many('row', M.map(([, l]) => l)), ...hems() };
  },
  rock() {
    const back = sky(AFTER),
      far = range(LAND - 10, 190, ['#9b8f88', '#857870', '#6f625c'], 9),
      ledge = woven(W, H, 0, 0, (x) => {
        const G = ['#a59a8c', '#8f8375', '#776b60', '#62574f'];
        G.forEach((c, i) => poly(x, [...steps([[-60, LAND - 70 + i * 62], [150, LAND - 46 + i * 62], [260, LAND - 10 + i * 66], [W - 210, LAND - 4 + i * 66], [W - 90, LAND - 60 + i * 62], [W + 60, LAND - 84 + i * 62]]), [W + 60, H], [-60, H]], c));
        const r = rng(3);
        for (let i = 0; i < 34; i++) {
          const a = r() * W,
            b = LAND + 40 + r() * 360;
          block(x, a, b, 44 + r() * 80, 7, r() < 0.5 ? '#554a43' : '#b3a898');
        }
        poly(x, steps([[90, LAND + 44], [150, LAND + 120], [250, LAND + 204], [380, LAND + 250], [650, LAND + 250], [800, LAND + 204], [900, LAND + 120], [960, LAND + 44]]), '#4a4240');
      }),
      water = woven(W, 320, 0, 0, (x) => {
        poly(x, steps([[90, 0], [150, 76], [250, 160], [380, 206], [650, 206], [800, 160], [900, 76], [960, 0]]), BLUE[0]);
        block(x, 0, 0, W, 0, BLUE[0]);
        x.globalCompositeOperation = 'source-atop';
        block(x, 0, 0, W, 34, BLUE[2]);
        block(x, 0, 34, W, 60, BLUE[1]);
        ripples(x, 10, 190, 100, 940);
      }),
      plots = woven(W, H, 0, 0, (x) => {
        for (let i = 0; i < 5; i++) {
          block(x, 0, LAND + 316 + i * 26, W, 26, i % 2 ? '#673c2b' : '#7a4a32');
        }
        block(x, 486, LAND + 236, 60, 200, BLUE[1]);
        block(x, 0, LAND + 304, W, 14, BLUE[1]);
        for (let b = LAND + 250; b < LAND + 430; b += 30) block(x, 500, b, 30, 6, '#a9ccc8');
      }),
      crop = [blades(78, GREENS[0], 21), blades(92, GREENS[1], 23)],
      pail = woven(150, 210, 75, 190, (x) => {
        poly(x, [[-6, -186], [6, -186], [44, -112], [32, -112], [0, -168], [-32, -112], [-44, -112]], DARK);
        poly(x, [[-50, -112], [50, -112], [36, 4], [-36, 4]], '#8a4a2c');
        block(x, -47, -92, 94, 12, SAFFRON);
        block(x, -40, -40, 80, 12, SAFFRON);
        block(x, -44, -112, 88, 12, BLUE[2]);
      });
    return { sky: own(back), far: own(far), ledge: own(ledge), water: own(water, 0, LAND + 44), plots: own(plots), ...many('crop', crop), pail: own(pail), ...hems() };
  },
  plain() {
    const back = sky(CLEAR),
      near = soil(SALT, 0),
      pool = [0, 1, 2].map((i) => woven(760, 150, 380, 75, (x) => {
        round(x, 0, 0, 360 - i * 60, 58 - i * 8, BLUE[1]);
        round(x, 0, -8, 320 - i * 60, 42 - i * 6, BLUE[2]);
        x.globalCompositeOperation = 'source-atop';
        ripples(x, -46, 50, -340, 340);
      })),
      C = [cloud(1, ['#6f7f92', '#94a0a6']), cloud(0.9, ['#8794a0', '#b2b8b6'])];
    return { sky: own(back), ...many('cloud', C), near: own(near), ...many('pool', pool), ...hems() };
  },
  gives() {
    const back = sky(AFTER),
      far = range(LAND + 30, 170, ['#8aa08c', '#75907a', '#617c68'], 4),
      near = soil(LOAM, 1),
      M = meadow(),
      T = [tree(1, RED), tree(0.82, SAFFRON), tree(0.7, '#c65a35')],
      stream = woven(W, H, 0, 0, (x) => {
        const L = [],
          R = [];
        for (let i = 0; i <= 26; i++) {
          const u = i / 26,
            m = 610 - Math.sin(u * 5.2) * 120 * (0.4 + u * 0.6),
            w = 14 + u * 74;
          L.push([m - w, LAND + 20 + u * 430]);
          R.unshift([m + w, LAND + 20 + u * 430]);
        }
        poly(x, [...L, ...R], BLUE[1]);
        x.globalCompositeOperation = 'source-atop';
        ripples(x, LAND + 40, EDGE, 380, 800);
      }),
      sun = disc([RED, SAFFRON, '#f0c96c'], 80);
    return { sky: own(back), sun: own(sun), far: own(far), near: own(near), ...many('row', M.map(([, l]) => l)), ...many('tree', T), stream: own(stream), ...hems() };
  },
  bare() {
    const back = sky(['#e9d9b8', '#e6cc9e', '#e0ba82', '#d6a068', '#c78353', '#b46844']),
      far = range(LAND + 16, 60, ['#a8704e', '#935c42'], 14),
      near = soil(SALT.map((c) => mix(c, '#a8683f', 0.34)), 0),
      sun = disc([RED, SAFFRON, '#f0c96c']);
    return { sky: own(back), sun: own(sun), far: own(far), near: own(near), ...hems() };
  },
  sheet() {
    const back = sky(CLEAR),
      far = range(LAND + 16, 90, ['#b98a6c', '#a87558'], 14),
      near = soil(SALT, 0),
      water = woven(W, EDGE - LAND + 40, 0, 0, (x) => {
        block(x, 0, 0, W, 500, BLUE[1]);
        block(x, 0, 0, W, 90, BLUE[2]);
        block(x, 0, 290, W, 300, BLUE[0]);
        ripples(x, 24, 470, 0, W);
      });
    return { sky: own(back), far: own(far), near: own(near), water: own(water, 0, LAND + 24), ...hems() };
  },
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.ghayth);
