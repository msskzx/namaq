const page = (d, s) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['كمثل حبة'],
  sub: 'سورة البقرة، الآية ٢٦١',
  ref: 'سورة البقرة، الآية ٢٦١',
  hold: 2.4,
  fps: 15,
  flat: 1,
  colors: { ink: '#fff3d6', gold: '#ffcf7a' },
  pages: { 0: page(9, 88), 1: page(10, 92), 2: page(11, 92), 3: page(11, 84) },
  shots: [
    { n: 'seed' },
    { n: 'seven', from: [1, -0.5], fade: 1.3 },
    { n: 'hundred', from: [2, -0.5], fade: 1.3 },
    { n: 'field', from: [3, -0.5], fade: 1.4 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const NIGHT = ['#101a2b', '#16243a', '#22364f'],
  NIGHT2 = ['#0e1726', '#142135', '#1d3047'],
  EARTH = [
    ['#2a1710', '#54301d', '#8b5a36'],
    ['#24140f', '#472818', '#74482b'],
    ['#331c12', '#643a21', '#a06c3f'],
  ];
const night = (cx, cy, count = 22) =>
  layerOf((x) => {
    x.fillStyle = NIGHT[0];
    x.fillRect(0, 0, W, H);
    fan(x, cx, cy, -Math.PI - 0.9, 0.9, count, 2300, [NIGHT, NIGHT2], 5, { width: 14, seam: 0 });
  });
const soil = (top, seed) =>
  layerOf((x) => {
    const r = rng(seed),
      deep = 60,
      edge = (a, row) => top + row * deep + Math.sin(a * 0.0052 + row * 0.9 + seed) * 9;
    for (let row = Math.ceil((H - top) / deep); row >= 0; row--) {
      for (let a = -260 + (row % 2) * 90; a < W + 60; ) {
        const long = 84 + r() * 34,
          up = Array.from({ length: 9 }, (_, i) => [a + (long * i) / 8, edge(a + (long * i) / 8, row)]),
          low = up.map(([u, v]) => [u - 8, v + deep * 1.4]).reverse();
        straws(x, [...up, ...low], (row % 2 ? 0.8 : -0.8) + (r() - 0.5) * 0.12, EARTH[Math.floor(r() * 3)], Math.floor(r() * 9999), { width: 9, seam: 0 });
        a += long;
      }
    }
    x.globalCompositeOperation = 'source-atop';
    const g = x.createLinearGradient(0, top, 0, H);
    g.addColorStop(0, 'rgba(14,8,6,0)');
    g.addColorStop(1, 'rgba(14,8,6,0.6)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  });
const STEMS = [
  [0, 590, 0],
  [-150, 545, 1],
  [150, 555, 2],
  [-270, 455, 3],
  [270, 465, 4],
  [-335, 320, 5],
  [335, 330, 6],
];
const ROOT = [540, 1590];
const stem = ([reach, height], i) =>
  layerOf((x) => {
    const [cx, base] = ROOT,
      at = (t) => [cx + reach * Math.pow(t, 1.25), base - height * (1 - Math.pow(1 - t, 1.12))],
      L = [],
      R = [];
    for (let k = 0; k <= 30; k++) {
      const [a, b] = at(k / 30),
        w = lerp(9, 5, k / 30);
      L.push([a - w, b]);
      R.push([a + w, b]);
    }
    const lean = Math.atan2(at(1)[1] - at(0.9)[1], at(1)[0] - at(0.9)[0]);
    for (const [t, way] of [
      [0.24, i % 2 ? -1 : 1],
      [0.42, i % 2 ? 1 : -1],
    ]) {
      const [a, b] = at(t);
      blade(x, a, b, height * 0.36, -Math.PI / 2 + way * 0.75, height * 0.16, 30, 400 + i * 9 + way);
    }
    straws(x, [...L, ...R.reverse()], Math.atan2(-height, reach), ['#4d5a26', '#93a04a', '#dfdb8c'], 300 + i, { width: 5, seam: 1.8 });
    ear(x, ...at(1), height * 0.2 + 125, lean, 70 + i * 300);
  });
const EAR = [540, 1800, 880];
const rowOf = (base, count, size, seed) =>
  layerOf((x) => {
    const r = rng(seed);
    for (let i = 0; i < count; i++) {
      const cx = ((i + 0.5) / count) * (W + 80) - 40 + (r() - 0.5) * (W / count) * 0.5,
        tall = size * (0.92 + r() * 0.2),
        lean = (r() - 0.5) * 0.16;
      const tx = cx + lean * tall;
      straws(x, [[cx - size * 0.012, base + size * 0.5], [tx - size * 0.01, base - tall], [tx + size * 0.01, base - tall], [cx + size * 0.012, base + size * 0.5]], -Math.PI / 2 + lean, ['#5e4a1e', '#b08a3a', '#eccd7c'], seed + i, { width: 4, seam: size * 0.004 });
      if (size > 150) blade(x, cx + lean * tall * 0.4, base - tall * 0.35, size * 0.5, -Math.PI / 2 + (i % 2 ? 0.7 : -0.7), size * 0.2, size * 0.055, seed + i * 7, ['#54501f', '#9a8f3a', '#dccb76']);
      ear(x, tx, base - tall, size * 0.62, -Math.PI / 2 + lean * 1.6, seed + i * 300);
    }
  });
const ROWS = [
  ['r0', 1440, 46, 70, 11],
  ['r1', 1530, 32, 120, 23],
  ['r2', 1680, 22, 200, 37],
  ['r3', 1900, 14, 310, 51],
  ['r4', 2210, 9, 470, 67],
];
const LAYERS = {
  seed() {
    return {
      sky: night(540, 1330),
      soil: soil(1290, 3),
      grain: layerOf((x) => grain(x, 540, 1200, 210, -Math.PI / 2 + 0.35, 4, 0.5)),
      cover: soil(1470, 8),
    };
  },
  seven() {
    return {
      sky: night(540, 1330),
      ...Object.fromEntries(STEMS.map((s, i) => [`s${i}`, stem(s, i)])),
      soil: soil(1560, 3),
      grain: layerOf((x) => grain(x, 540, 1650, 120, -Math.PI / 2 + 0.35, 4, 0.5)),
    };
  },
  hundred() {
    const [cx, cy, length] = EAR;
    return {
      sky: night(540, 1800, 26),
      awns: layerOf((x) => {
        straws(x, [[cx - 12, H + 10], [cx - 9, cy - length * 0.95], [cx + 9, cy - length * 0.95], [cx + 12, H + 10]], -Math.PI / 2, ['#5e4a1e', '#b08a3a', '#eccd7c'], 9, { width: 6 });
        ear(x, cx, cy, length, -Math.PI / 2, 5, { kernels: false });
      }),
      ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`g${i}`, layerOf((x) => ear(x, cx, cy, length, -Math.PI / 2, 5, { rows: [i * 2, i * 2 + 2], awns: false }))])),
    };
  },
  field() {
    return {
      sky: night(540, 1400),
      sun: layerOf((x) => {
        fan(x, 540, 1400, -Math.PI, 0, 18, 330, [GOLD, AMBER], 90, { width: 9, seam: 2 });
      }),
      ground: layerOf((x) => straws(x, [[-10, 1400], [W + 10, 1400], [W + 10, H + 10], [-10, H + 10]], 0.02, ['#4a3416', '#87632a', '#c79b4c'], 13, { width: 12 })),
      ...Object.fromEntries(ROWS.map(([name, ...row]) => [name, rowOf(...row)])),
    };
  },
};
const FRAMES = {
  seed(pen, { clock, grown, wind }) {
    const down = ease((grown - 1) / 5.5);
    pen.layer('sky');
    pen.layer('soil');
    pen.layer('grain', 1, wind * 60 * (1 - down) + Math.sin(clock * 0.8) * 6 * (1 - down), -90 + down * 330);
    pen.layer('cover', ease((grown - 5.5) / 2.5));
  },
  seven(pen, { clock, grown, wind }) {
    pen.layer('sky');
    for (let i = STEMS.length - 1; i >= 0; i--) {
      const up = ease((grown - 0.4 - i * 0.6) / 3.4);
      if (up <= 0) continue;
      pen.within(ROOT[0], ROOT[1], 0.25 + up * 0.75, up, Math.sin(clock * 0.7 + i) * 0.012 - wind * 0.4, () => pen.layer(`s${i}`));
    }
    pen.layer('soil');
    pen.layer('grain', 1 - 0.55 * ease(grown / 6));
  },
  hundred(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.within(EAR[0], H, 1, 1, Math.sin(clock * 0.6) * 0.012 - wind * 0.3, () => {
      pen.layer('awns');
      for (let i = 9; i >= 0; i--) pen.layer(`g${i}`, ease((grown - 0.5 - i * 0.6) / 1.1));
    });
  },
  field(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('sun', 1, 0, 200 * (1 - ease(grown / 7)));
    pen.layer('ground');
    ROWS.forEach(([name, base], i) => {
      const come = ease((grown - i * 0.9) / 2);
      pen.within(540, base + 200, 1, 1, Math.sin(clock * 0.7 + i * 1.1) * 0.016 - wind * 0.35, () => pen.layer(name, come, 0, 40 * (1 - come)));
    });
  },
};
const SCENES = live(LAYERS, FRAMES);
