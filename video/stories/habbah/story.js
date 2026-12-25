/** For each page, the word's place on it and the seconds of the recitation (the owner's voice) in which it is heard. He recites the second page twice. */
const SPOKEN = [
  [[0, 0.1, 0.82], [1, 0.82, 1.72], [2, 1.72, 3.32], [3, 3.32, 4.72], [4, 4.72, 5.28], [5, 5.28, 6.26], [6, 6.26, 6.95]],
  [[0, 6.86, 8], [1, 8, 8.78], [2, 8.78, 10.26], [3, 10.26, 10.9], [4, 10.9, 12.05], [0, 13.25, 14.04], [1, 14.04, 14.8], [2, 14.8, 16.28], [3, 16.28, 16.86], [4, 16.86, 18.02]],
  [[0, 18.02, 18.36], [1, 18.36, 18.9], [2, 18.9, 20.34], [3, 20.34, 21.4], [4, 21.4, 22.15]],
  [[0, 22.95, 24.04], [1, 24.04, 25.14], [2, 25.14, 25.62], [3, 25.62, 28.05], [4, 28.71, 29.6], [5, 29.6, 30.62], [6, 30.62, 32.8]],
];
const VOICE_AT = 0.5,
  RECITED = VOICE_AT + 33.1,
  PAGE_TURNS = [0, 6.75, 17.9, 22.5].map((at) => VOICE_AT + at),
  END = RECITED + 2.2;
const page = (d, s) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['كمثل حبة'],
  sub: 'سورة البقرة، الآية ٢٦١',
  ref: 'سورة البقرة، الآية ٢٦١',
  book: 'تيسير الكريم الرحمن للسعدي',
  silent: 1,
  cover: VOICE_AT,
  fps: 30,
  flat: 1,
  colors: { ink: '#fff3d6', gold: '#ffcf7a' },
  pages: { 0: page(PAGE_TURNS[1] - VOICE_AT, 92), 1: page(PAGE_TURNS[2] - PAGE_TURNS[1], 96), 2: page(PAGE_TURNS[3] - PAGE_TURNS[2], 96), 3: page(END - PAGE_TURNS[3], 92) },
  shots: [
    { n: 'seed' },
    { n: 'seven', from: [1, -0.5], fade: 1.3 },
    { n: 'hundred', from: [2, -0.5], fade: 1.3 },
    { n: 'field', from: [3, -0.5], fade: 1.4 },
  ],
};
const { STEMS, ROOT, ROWS } = LIVE.habbah;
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
/** Each picture finishes growing while its own words are being recited. */
const PACE = { seed: 1.3, seven: 0.72, hundred: 1.5, field: 0.75 };
const drawn = live(LAYERS, LIVE.habbah.frames);
const SCENES = Object.fromEntries(
  Object.entries(drawn).map(([name, make]) => [
    name,
    () => {
      const draw = make();
      return (x, t, d, clock) => {
        const near = 1 + 0.006 * t;
        x.translate(540, 1500);
        x.scale(near, near);
        x.translate(-540, -1500);
        draw(x, t * PACE[name], d, clock);
      };
    },
  ]),
);
