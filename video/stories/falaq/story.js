const page = (d, s) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['فالق الحب والنوى'],
  sub: 'سورة الأنعام، الآيات ٩٥ إلى ٩٩',
  ref: 'سورة الأنعام، الآيات ٩٥ إلى ٩٩',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2.2,
  fps: 15,
  flat: 1,
  colors: { ink: '#f8fbf8', gold: '#ffe0a3' },
  pages: { 0: page(8, 92), 1: page(10, 74), 2: page(11, 72), 3: page(11, 70), 4: page(10, 72), 5: page(11, 70), 6: page(11, 70), 7: page(10, 76) },
  shots: [
    { n: 'split' },
    { n: 'living', from: [1, -0.5], fade: 1.2 },
    { n: 'dawn', from: [2, -0.5], fade: 1.3 },
    { n: 'stars', from: [3, -0.5], fade: 1.3 },
    { n: 'rain', from: [5, -0.5], fade: 1.3 },
    { n: 'orchard', from: [6, -0.5], fade: 1.2 },
    { n: 'ripe', from: [7, -0.5], fade: 1.2 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const BLUE = [[0, '#0d3560'], [0.55, '#134674'], [1, '#0e3a66']],
  DEEP = [[0, '#0a2447'], [0.6, '#0f3560'], [1, '#0b2a4f']];
const roots = (x, cx, cy, long, count, seed) => {
  const r = rng(seed);
  const run = (a, b, q, l, w) => {
    const P = [[a, b]];
    for (let i = 0; i < 14; i++) {
      q += (r() - 0.5) * 0.34 + (Math.PI / 2 - q) * 0.05;
      a += (Math.cos(q) * l) / 14;
      b += (Math.sin(q) * l) / 14;
      P.push([a, b]);
      if (l > 70 && r() < 0.3) run(a, b, q + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.4), l * 0.38, w * 0.55);
    }
    thread(x, P, w, 0.85);
  };
  for (let i = 0; i < count; i++) run(cx, cy, Math.PI / 2 + (i - (count - 1) / 2) * (1.7 / count), long * (0.7 + r() * 0.4), 4.5);
};
const earthLine = (y, seed) =>
  printed((x) => {
    const r = rng(seed);
    for (let i = 0; i < 1500; i++) {
      const u = r(),
        b = y + Math.pow(u, 2) * (H - y),
        s = 0.8 + r() * 3.2;
      x.globalAlpha = (1 - u) * 0.55 * r();
      x.beginPath();
      x.arc(r() * W, b + Math.sin(r() * 6) * 6, s, 0, TAU);
      x.fill();
    }
    x.globalAlpha = 1;
  });
const halfSeed = (cx, cy, long, wide, way, lines) =>
  printed((x) => {
    const P = [];
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI / 2 + (i / 24) * Math.PI;
      P.push([cx + way * Math.cos(a) * wide, cy + Math.sin(a) * long * (0.9 + 0.1 * Math.abs(Math.sin(a)))]);
    }
    veil(x, P, 0.8);
    thread(x, [...P, P[0]], 4, 1);
    for (let i = 1; i <= lines; i++) vein(x, P.map(([a, b]) => [cx + ((a - cx) * i) / (lines + 1), cy + (b - cy) * (0.7 + (0.24 * i) / lines)]), 3, 0.5);
  });
const shoot = (cx, foot, tall, seed, leaves, wide = 1) =>
  printed((x) => {
    const r = rng(seed),
      bend = (r() - 0.5) * tall * 0.16,
      at = (t) => [cx + Math.sin(t * 2.4) * bend, foot - tall * t];
    thread(x, Array.from({ length: 26 }, (_, i) => at(i / 25)), 7 * wide, 0.95);
    for (let i = 0; i < leaves; i++) {
      const t = 0.2 + (0.75 * i) / leaves,
        way = i % 2 ? 1 : -1;
      sprig(x, ...at(t), tall * (0.34 - t * 0.14) * wide, tall * 0.13 * wide, -Math.PI / 2 + way * (1.05 - t * 0.35), 0.74);
    }
    sprig(x, ...at(1), tall * 0.17 * wide, tall * 0.08 * wide, -Math.PI / 2, 0.8);
  });
const wheatEar = (cx, foot, tall, seed) =>
  printed((x) => {
    const r = rng(seed),
      lean = (r() - 0.5) * 80,
      at = (t) => [cx + lean * t * t, foot - tall * t];
    thread(x, Array.from({ length: 20 }, (_, i) => at(i / 19)), 5, 0.95);
    for (const [t, way] of [
      [0.24, 1],
      [0.42, -1],
    ])
      sprig(x, ...at(t), tall * 0.34, 26, -Math.PI / 2 + way * 0.7, 0.7, 2);
    for (let i = 0; i < 11; i++) {
      const t = 0.64 + i * 0.034,
        [a, b] = at(t);
      for (const way of [-1, 1]) {
        const q = -Math.PI / 2 + way * 0.5;
        thread(x, [[a, b], [a + Math.cos(q + way * -0.2) * 130, b + Math.sin(q + way * -0.2) * 130]], 1.5, 0.6);
        bead(x, a + way * 13, b, 21, 10.5, 0.8, q);
      }
    }
    bead(x, at(1.03)[0], at(1.03)[1], 20, 10, 0.8, -Math.PI / 2);
  });
const frondOf = (x, cx, cy, q, long, droop, a = 0.75) => {
  const at = (t) => [cx + Math.cos(q) * long * t, cy + Math.sin(q) * long * t + droop * t * t];
  for (let i = 1; i <= 24; i++) {
    const t = i / 24.5,
      [u, v] = at(t),
      [u2, v2] = at(t + 0.02),
      along = Math.atan2(v2 - v, u2 - u),
      l = long * 0.27 * Math.sin(Math.PI * (0.16 + 0.76 * t));
    for (const way of [-1, 1]) sprig(x, u, v, l, long * 0.025, along + way * 0.68, a, 0);
  }
  thread(x, Array.from({ length: 20 }, (_, i) => at(i / 19)), long * 0.013, 1);
};
const cluster = (x, cx, cy, r, rows, seed) => {
  const g = rng(seed);
  for (let row = rows - 1; row >= 0; row--) {
    const n = Math.max(1, Math.round((rows - row) * 0.8));
    for (let i = 0; i < n; i++) bead(x, cx + (i - (n - 1) / 2) * r * 1.8 + (g() - 0.5) * r * 0.4, cy + row * r * 1.55, r * (0.92 + g() * 0.12), r * (0.95 + g() * 0.12), 0.66 + g() * 0.2);
  }
};
const lobed = (x, cx, cy, s, q) => {
  for (const [a, k] of [
    [-1.3, 0.72],
    [1.3, 0.72],
    [-0.65, 0.94],
    [0.65, 0.94],
    [0, 1.1],
  ])
    sprig(x, cx, cy, s * k, s * 0.52, q + a, 0.6, 4);
};
const pomegranate = (x, cx, cy, r, open) => {
  bead(x, cx, cy, r, r * 0.96, 0.72);
  for (let i = -2; i <= 2; i++) veil(x, [[cx + i * r * 0.1 - r * 0.07, cy + r * 0.88], [cx + i * r * 0.17, cy + r * 1.26], [cx + i * r * 0.1 + r * 0.07, cy + r * 0.88]], 0.9);
  if (!open) return;
  x.save();
  x.globalCompositeOperation = 'destination-out';
  x.globalAlpha = 0.92;
  x.beginPath();
  x.ellipse(cx - r * 0.12, cy + r * 0.05, r * 0.62, r * 0.66, 0.2, 0, TAU);
  x.fill();
  x.restore();
  for (let i = 0; i < 40; i++) {
    const a = i * 2.4,
      s = r * 0.092 * Math.sqrt(i + 0.5);
    bead(x, cx - r * 0.12 + Math.cos(a) * s, cy + r * 0.05 + Math.sin(a) * s * 1.05, r * 0.062, r * 0.085, 0.9, a);
  }
};
const olive = (x, P, seed, s = 1) => {
  const r = rng(seed);
  thread(x, P, 6 * s, 0.95);
  for (let i = 1; i < P.length; i++) {
    const [a, b] = P[i],
      q = Math.atan2(b - P[i - 1][1], a - P[i - 1][0]);
    for (const way of [-1, 1]) sprig(x, a, b, (112 + r() * 24) * s, 27 * s, q + way * (0.72 + r() * 0.25), 0.72, 0);
    if (i % 2) {
      const u = a + (r() - 0.5) * 36 * s,
        v = b + 42 * s;
      thread(x, [[a, b], [u, v - 18 * s]], 2.4 * s, 0.9);
      bead(x, u, v, 25 * s, 18 * s, 0.86, Math.PI / 2 + (r() - 0.5) * 0.5);
    }
  }
};
const sky = (count, seed, low) =>
  printed((x) => {
    const r = rng(seed);
    for (let i = 0; i < count; i++) {
      const a = 40 + r() * (W - 80),
        b = 970 + Math.pow(r(), 0.9) * (low - 970),
        s = 1.4 + Math.pow(r(), 4) * 7;
      x.globalAlpha = b < 940 ? 0.4 : 0.55 + r() * 0.45;
      x.beginPath();
      x.arc(a, b, s, 0, TAU);
      x.fill();
      if (s > 4.6 && b > 900) {
        x.globalAlpha = 0.5;
        thread(x, [[a - s * 3.4, b], [a + s * 3.4, b]], 1.4, 0.55);
        thread(x, [[a, b - s * 3.4], [a, b + s * 3.4]], 1.4, 0.55);
      }
    }
    x.globalAlpha = 1;
  }, 0.7);
const PLANTS = [
  [110, 1810, 300, 3],
  [300, 1835, 380, 4],
  [500, 1815, 330, 5],
  [700, 1835, 400, 6],
  [900, 1810, 320, 7],
];
const RAIN_R = rng(29),
  DROPS = Array.from({ length: 200 }, () => [RAIN_R(), RAIN_R(), 0.8 + RAIN_R() * 0.5, RAIN_R()]);
const LAYERS = {
  split() {
    return {
      sky: sheetOf(BLUE, 1),
      soil: earthLine(1290, 3),
      l1: halfSeed(296, 1420, 112, 74, -1, 2),
      r1: halfSeed(304, 1420, 112, 74, 1, 2),
      l2: halfSeed(746, 1420, 150, 56, -1, 3),
      r2: halfSeed(754, 1420, 150, 56, 1, 3),
      s1: shoot(300, 1420, 400, 5, 4),
      s2: printed((x) => {
        thread(x, [[750, 1490], [752, 1200], [748, 1010]], 9, 0.95);
        sprig(x, 750, 1260, 330, 44, -Math.PI / 2 + 0.3, 0.75, 0);
        sprig(x, 750, 1230, 330, 44, -Math.PI / 2 - 0.26, 0.75, 0);
      }),
      root1: printed((x) => roots(x, 300, 1440, 330, 5, 8)),
      root2: printed((x) => roots(x, 750, 1470, 330, 3, 12)),
      edge: brushed(),
    };
  },
  living() {
    return {
      sky: sheetOf(BLUE, 2),
      soil: earthLine(1560, 5),
      dry: printed((x) => {
        const r = rng(9);
        for (let i = 0; i < 16; i++) bead(x, 90 + i * 60 + r() * 20, 1640 + r() * 120, 15, 9, 0.8, r() * 3);
      }),
      ...Object.fromEntries([0, 1, 2, 3].map((i) => [`p${i}`, shoot(170 + i * 250, 1590, [430, 560, 480, 590][i], 21 + i, 6 + (i % 2))])),
      old: printed((x) => {
        thread(x, [[930, 1590], [940, 1400], [915, 1210], [900, 1090]], 6, 0.8);
        for (let i = 0; i < 5; i++) thread(x, [[925, 1330 - i * 45], [925 + (i % 2 ? 1 : -1) * (70 + i * 6), 1280 - i * 45], [925 + (i % 2 ? 1 : -1) * (84 + i * 6), 1310 - i * 45]], 3.4, 0.6);
        for (let i = 0; i < 9; i++) thread(x, [[900, 1090], [900 + Math.cos(-Math.PI + (i / 8) * Math.PI) * 60, 1090 + Math.sin(-Math.PI + (i / 8) * Math.PI) * 60]], 2.4, 0.7);
      }),
      root: printed((x) => [0, 1, 2, 3].forEach((i) => roots(x, 170 + i * 250, 1590, 210, 4, 31 + i))),
      edge: brushed(),
    };
  },
  dawn() {
    return {
      sky: sheetOf(DEEP, 3),
      stars: sky(120, 7, 1400),
      light: layerOf((x) => {
        const g = x.createLinearGradient(0, 900, 0, 1560);
        g.addColorStop(0, 'rgba(150,196,220,0)');
        g.addColorStop(0.6, 'rgba(176,212,226,0.55)');
        g.addColorStop(1, 'rgba(240,246,240,0.96)');
        x.fillStyle = g;
        x.fillRect(0, 900, W, 800);
      }),
      sun: printed((x) => {
        bead(x, 760, 1480, 104, 104, 1);
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * TAU;
          thread(x, [[760 + Math.cos(a) * 122, 1480 + Math.sin(a) * 122], [760 + Math.cos(a) * (i % 2 ? 168 : 146), 1480 + Math.sin(a) * (i % 2 ? 168 : 146)]], 3.4, 0.85);
        }
      }),
      moon: printed((x) => {
        bead(x, 250, 1010, 70, 70, 0.95);
        x.globalCompositeOperation = 'destination-out';
        x.beginPath();
        x.arc(220, 988, 63, 0, TAU);
        x.fill();
      }),
      land: layerOf((x) => {
        const top = (a) => 1480 + Math.sin(a * 0.005 + 1) * 34 + Math.sin(a * 0.013) * 12;
        x.fillStyle = '#0a2a50';
        x.beginPath();
        x.moveTo(0, H);
        for (let a = 0; a <= W; a += 8) x.lineTo(a, top(a));
        x.lineTo(W, H);
        x.fill();
        const own = cv(W, H);
        own.strokeStyle = own.fillStyle = PALE;
        own.lineCap = 'round';
        const r = rng(13);
        for (let i = 0; i < 210; i++) {
          const a = r() * W,
            b = top(a) + 6 + Math.pow(r(), 1.4) * 400,
            s = 24 + ((b - 1480) / 420) * 90;
          for (const q of [-0.35, 0, 0.32]) thread(own, [[a, b], [a + Math.sin(q) * s * 0.6, b - s * 0.6], [a + Math.sin(q * 1.6) * s, b - s]], 2.2, 0.25 + ((b - 1480) / 420) * 0.4);
        }
        x.drawImage(own.c, 0, 0);
      }),
      edge: brushed(),
    };
  },
  stars() {
    return {
      sky: sheetOf(DEEP, 4),
      a: sky(230, 17, 1520),
      b: sky(130, 23, 1520),
      sea: layerOf((x) => {
        x.fillStyle = '#0a2446';
        x.fillRect(0, 1530, W, 400);
      }),
      land: printed((x) => {
        x.fillStyle = '#0d2c52';
        const top = (a) => 1530 - 150 * Math.pow(cl(1 - a / 620), 0.8) - Math.sin(a * 0.02) * 6 * cl(1 - a / 620);
        x.beginPath();
        x.moveTo(-10, H);
        for (let a = -10; a <= 640; a += 8) x.lineTo(a, top(a));
        x.quadraticCurveTo(470, 1640, 360, H);
        x.fill();
        x.fillStyle = PALE;
        thread(x, Array.from({ length: 82 }, (_, i) => [-10 + i * 8, top(-10 + i * 8)]), 3.4, 0.85);
        thread(x, [[638, 1530], [520, 1610], [420, 1740], [366, H]], 3, 0.6);
        for (const [a, s] of [
          [120, 1],
          [255, 0.74],
        ]) {
          const b = top(a);
          thread(x, [[a, b + 4], [a + 8 * s, b - 110 * s], [a + 4, b - 210 * s]], 11 * s, 0.9);
          for (const q of [-3.1, -2.6, -2.1, -1.57, -1, -0.5, 0]) frondOf(x, a + 4, b - 210 * s, q, 120 * s, 62 * s, 0.7);
        }
      }),
      w0: printed((x) => {
        const r = rng(41);
        for (let i = 0; i < 70; i++) {
          const b = 1545 + Math.pow(r(), 1.2) * 360,
            left = 640 - ((b - 1530) / 390) * 270,
            a = left + 40 + r() * (W - left),
            l = 20 + ((b - 1530) / 390) * 110;
          thread(x, [[a, b], [a + l * 0.5, b - 5], [a + l, b]], 2.6, 0.2 + r() * 0.5);
        }
      }),
      edge: brushed(),
    };
  },
  rain() {
    return {
      sky: sheetOf(BLUE, 5),
      soil: earthLine(1790, 7),
      ...Object.fromEntries(PLANTS.map((p, i) => [`p${i}`, shoot(...p, 7)])),
      ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`e${i}`, wheatEar(200 + i * 190, 1850 + (i % 2) * 20, 700 + ((i * 67) % 130), i + 2)])),
      edge: brushed(),
    };
  },
  orchard() {
    return {
      sky: sheetOf(BLUE, 6),
      palm: printed((x) => {
        for (const [q, k] of [
          [-0.35, 1],
          [0.05, 1.05],
          [0.45, 1],
          [0.85, 0.85],
          [1.2, 0.66],
        ])
          frondOf(x, -30, 930, q, 520 * k, 150, 0.6);
      }),
      dates: printed((x) => {
        thread(x, [[-10, 960], [120, 1010], [215, 1130]], 13, 0.95);
        const r = rng(51);
        for (let i = 0; i < 11; i++) {
          const q = Math.PI / 2 + (i - 5) * 0.12,
            l = 420 + r() * 60;
          thread(x, [[215, 1130], [215 + Math.cos(q) * l * 0.9, 1130 + Math.sin(q) * l]], 3, 0.85);
          for (let j = 0; j < 9; j++) {
            const t = 0.26 + j * 0.088;
            bead(x, 215 + Math.cos(q) * l * 0.9 * t + (j % 2 ? 9 : -9), 1130 + Math.sin(q) * l * t, 21, 13.5, 0.74, q);
          }
        }
      }),
      vine: printed((x) => {
        thread(x, [[W + 20, 930], [900, 960], [760, 935], [640, 985]], 9, 0.95);
        lobed(x, 900, 960, 125, 1.9);
        lobed(x, 700, 960, 105, 1.2);
        thread(x, [[790, 940], [795, 1050]], 5, 0.95);
        cluster(x, 795, 1060, 27, 8, 3);
      }),
      olive: printed((x) => olive(x, [[W + 10, 1830], [930, 1770], [830, 1735], [730, 1690], [640, 1625], [570, 1545]], 5)),
      pome: printed((x) => {
        thread(x, [[-10, 1880], [170, 1800], [330, 1790]], 8, 0.95);
        for (const [a, b, q] of [
          [60, 1850, -1],
          [150, 1810, -2],
          [240, 1795, -0.9],
        ])
          sprig(x, a, b, 130, 42, q, 0.72);
        pomegranate(x, 375, 1765, 86, false);
      }),
      edge: brushed(),
    };
  },
  ripe() {
    return {
      sky: sheetOf(BLUE, 7),
      flower: printed((x) => {
        thread(x, [[250, 1000], [250, 1190]], 6, 0.9);
        bead(x, 250, 1250, 58, 66, 0.8);
        for (let i = -2; i <= 2; i++) veil(x, [[250 + i * 14 - 9, 1298], [250 + i * 28, 1360], [250 + i * 14 + 9, 1298]], 0.9);
      }),
      bough: printed((x) => {
        thread(x, [[-10, 1020], [250, 1000], [560, 1040], [800, 1010], [W + 10, 1050]], 13, 0.95);
        const r = rng(61);
        for (let i = 0; i < 15; i++) {
          const a = 30 + i * 74;
          sprig(x, a, 1012 + Math.sin(i) * 14, 112 + r() * 22, 38, i % 2 ? 0.9 + r() * 0.5 : -0.9 - r() * 0.3, 0.72);
        }
      }),
      young: printed((x) => {
        thread(x, [[500, 1030], [500, 1300]], 7, 0.95);
        pomegranate(x, 500, 1400, 104, false);
      }),
      full: printed((x) => {
        thread(x, [[800, 1010], [805, 1290]], 9, 0.95);
        pomegranate(x, 800, 1500, 212, true);
      }),
      edge: brushed(),
    };
  },
};
const rise = (pen, name, cx, foot, up, sway) => up > 0 && pen.within(cx, foot, 0.35 + up * 0.65, up, sway, () => pen.layer(name));
const FRAMES = {
  split(pen, { clock, grown }) {
    pen.layer('sky');
    pen.layer('soil');
    const open = ease((grown - 1.6) / 3.4);
    [
      ['1', 300, 0],
      ['2', 750, 0.8],
    ].forEach(([n, cx, late]) => {
      const up = ease((grown - 3.4 - late) / 4.5);
      if (up > 0) pen.within(cx, 1440, 1, up, 0, () => pen.layer(`root${n}`));
      rise(pen, `s${n}`, cx, 1420, up, Math.sin(clock * 0.8 + cx) * 0.02);
      pen.within(cx, 1532, 1, 1, 0.16 * open, () => pen.layer(`l${n}`, 1, -15 * open));
      pen.within(cx, 1532, 1, 1, -0.16 * open, () => pen.layer(`r${n}`, 1, 15 * open));
    });
    pen.layer('edge');
  },
  living(pen, { clock, grown, length, wind }) {
    pen.layer('sky');
    pen.layer('soil');
    const back = ease((grown - length * 0.45) / 4);
    pen.layer('dry', 1 - 0.7 * ease((grown - 1) / 4) + 0.7 * back);
    pen.layer('root', ease((grown - 1) / 4));
    for (let i = 0; i < 3; i++) rise(pen, `p${i}`, 170 + i * 250, 1590, ease((grown - 0.5 - i * 0.8) / 4), Math.sin(clock * 0.7 + i) * 0.022 - wind * 0.3);
    pen.layer('p3', 1 - back);
    pen.layer('old', back);
    pen.layer('edge');
  },
  dawn(pen, { clock, grown }) {
    const up = ease((grown - 1) / 9);
    pen.layer('sky');
    pen.layer('stars', (0.85 + 0.15 * Math.sin(clock)) * (1 - up * 0.8));
    pen.layer('light', up, 0, 120 * (1 - up));
    pen.layer('moon', 1 - 0.35 * up);
    pen.layer('sun', ease((grown - 1.5) / 3), 0, 60 - 210 * up);
    pen.layer('land');
    pen.layer('edge');
  },
  stars(pen, { clock, wind }) {
    pen.layer('sky');
    pen.layer('a', 0.86 + 0.14 * Math.sin(clock * 0.7));
    pen.layer('b', 0.6 + 0.4 * Math.sin(clock * 0.9 + 2));
    pen.layer('sea');
    pen.layer('w0', 0.7 + 0.2 * Math.sin(clock * 0.8), Math.sin(clock * 0.5) * 14 + wind * 90);
    pen.layer('land');
    pen.layer('edge');
  },
  rain(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('soil');
    PLANTS.forEach(([cx, foot], i) => pen.within(cx, foot, 1, 1, 0, () => rise(pen, `p${i}`, cx, foot, ease((grown - 1.5 - i * 0.5) / 4), Math.sin(clock * 0.7 + i) * 0.02 - wind * 0.3)));
    for (let i = 0; i < 5; i++) rise(pen, `e${i}`, 200 + i * 190, 1850 + (i % 2) * 20, ease((grown - 8 - ((i * 3) % 5) * 0.6) / 4), Math.sin(clock * 0.8 + i * 1.4) * 0.024 - wind * 0.4);
    const ends = [],
      amount = ease(grown / 2) * (1 - 0.75 * ease((grown - 9) / 5));
    for (const [u, phase, speed, first] of DROPS) {
      if (first > amount) continue;
      const y = 900 + ((phase + clock * speed * 0.55) % 1) * 900,
        a = u * 1100;
      ends.push(a, y, a - 3 + wind * 70, y + 44);
    }
    pen.streaks(ends, 2.6, [226, 240, 243], 0.55);
    pen.layer('edge');
  },
  orchard(pen, { clock, grown, wind }) {
    const sway = (i) => Math.sin(clock * 0.6 + i * 1.7) * 0.016 - wind * 0.3;
    pen.layer('sky');
    pen.within(0, 980, 1, 1, sway(0), () => pen.layer('palm', ease(grown / 2), 0, 50));
    pen.within(60, 1010, 1, 1, sway(1), () => pen.layer('dates', ease((grown - 0.6) / 2.4), 0, 50));
    pen.within(795, 940, 1, 1, sway(2), () => pen.layer('vine', ease((grown - 3) / 2.4)));
    pen.within(1080, 1830, 1, 1, sway(3), () => pen.layer('olive', ease((grown - 5) / 2.4)));
    pen.within(0, 1880, 1, 1, sway(4), () => pen.layer('pome', ease((grown - 7) / 2.4)));
    pen.layer('edge');
  },
  ripe(pen, { clock, grown, wind }) {
    const sway = (i) => Math.sin(clock * 0.6 + i * 1.5) * 0.016 - wind * 0.3;
    pen.layer('sky');
    pen.within(250, 1130, 1, 1, sway(0), () => pen.layer('flower', ease((grown - 0.4) / 2), 0, 130));
    pen.within(500, 1160, 1, 1, sway(1), () => pen.layer('young', ease((grown - 2.4) / 2.4), 0, 130));
    pen.within(800, 1140, 1, 1, sway(2), () => pen.layer('full', ease((grown - 4.8) / 2.8), 0, 130));
    pen.layer('bough', 1, 0, 130);
    pen.layer('edge');
  },
};
const SCENES = live(LAYERS, FRAMES);
