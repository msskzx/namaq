const page = (d, s) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['جنة بربوة'],
  sub: 'سورة البقرة، الآيتان ٢٦٥ و٢٦٦',
  ref: 'سورة البقرة، الآيتان ٢٦٥ و٢٦٦',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2.3,
  fps: 15,
  flat: 1,
  colors: { ink: '#fff6e2', gold: '#ffd489' },
  pages: { 0: page(9, 76), 1: page(10, 80), 2: page(9, 80), 3: page(11, 72), 4: page(11, 74), 5: page(10, 80) },
  shots: [
    { n: 'hill' },
    { n: 'downpour', from: [1, -0.5], fade: 1.2 },
    { n: 'dew', from: [2, -0.5], fade: 1.3 },
    { n: 'garden', from: [3, -0.5], fade: 1.3 },
    { n: 'whirl', from: [4, -0.5], fade: 1.3 },
    { n: 'after', from: [5, -0.5], fade: 1.4 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const G = { deep: '#1d4a3f', mid: '#2f7355', leaf: '#5f9e58', lime: '#a9c45c', cream: '#f4e6c4', ochre: '#e2a63f', coral: '#dd6b4d', wine: '#8c3a4c', teal: '#2a7d87', aqua: '#79bdb4', trunk: '#7a4a33' },
  BURNT = { deep: '#2b2428', mid: '#3a2f32', leaf: '#4a3a38', lime: '#5d4740', cream: '#6d5750', ochre: '#77503c', coral: '#8a4433', wine: '#3c2a30', teal: '#4a4a52', aqua: '#6a6468', trunk: '#211b1f' };
const HILL = [540, 1926, 640];
const mound = (c) =>
  layerOf((x) => {
    const [cx, cy, r] = HILL;
    [
      [r, c.mid],
      [r - 74, c.leaf],
      [r - 150, c.deep],
      [r - 232, c.mid],
      [r - 310, c.lime],
      [r - 396, c.leaf],
    ].forEach(([s, colour]) => half(x, cx, cy, s, Math.PI, colour));
    for (const [s, n, big, colour] of [
      [r - 37, 17, 17, c.lime],
      [r - 190, 11, 19, c.ochre],
      [r - 352, 6, 20, c.deep],
    ])
      for (let i = 0; i < n; i++) {
        const a = Math.PI + ((i + 0.5) / n) * Math.PI;
        disc(x, cx + Math.cos(a) * s, cy + Math.sin(a) * s, big, colour);
      }
    for (let i = 0; i < 13; i++) {
      const a = Math.PI + ((i + 0.5) / 13) * Math.PI;
      lens(x, cx + Math.cos(a) * (r - 146), cy + Math.sin(a) * (r - 146), 66, a, c.aqua, c.teal);
    }
  });
const roundTree = (x, cx, foot, s, c) => {
  bar(x, cx - 7 * s, foot - 90 * s, 14 * s, 96 * s, c.trunk);
  half(x, cx, foot - 140 * s, 74 * s, Math.PI / 2, c.leaf);
  half(x, cx, foot - 140 * s, 74 * s, -Math.PI / 2, c.mid);
  half(x, cx, foot - 140 * s, 44 * s, Math.PI / 2, c.lime);
  half(x, cx, foot - 140 * s, 44 * s, -Math.PI / 2, c.leaf);
};
const leafTree = (x, cx, foot, s, c) => {
  bar(x, cx - 6 * s, foot - 250 * s, 12 * s, 256 * s, c.trunk);
  for (let i = 0; i < 4; i++) {
    const b = foot - (70 + i * 52) * s;
    lens(x, cx, b, (100 - i * 12) * s, -0.62, c.lime, c.leaf);
    lens(x, cx, b, (100 - i * 12) * s, Math.PI + 0.62, c.leaf, c.mid);
  }
  lens(x, cx, foot - 240 * s, 84 * s, -Math.PI / 2, c.lime, c.leaf);
};
const palmTree = (x, cx, foot, s, c) => {
  const top = foot - 330 * s;
  for (let i = 0; i < 11; i++) {
    x.fillStyle = i % 2 ? c.trunk : c.ochre;
    x.beginPath();
    x.moveTo(cx - 17 * s, foot - i * 30 * s - 30 * s);
    x.lineTo(cx + 17 * s, foot - i * 30 * s - 30 * s);
    x.lineTo(cx + 11 * s, foot - i * 30 * s);
    x.lineTo(cx - 11 * s, foot - i * 30 * s);
    x.fill();
  }
  [2.75, 0.4, 3.35, -0.2, 3.95, -0.8, -1.571].forEach((q, i) => lens(x, cx, top, (i < 2 ? 130 : 165) * s, q, i % 2 ? c.lime : c.leaf, i % 2 ? c.leaf : c.mid));
  for (const way of [-1, 1]) for (let i = 0; i < 6; i++) disc(x, cx + way * (30 + (i % 2) * 20) * s, top + (34 + Math.floor(i / 2) * 22) * s, 11 * s, i % 3 ? c.coral : c.ochre);
};
const TREES = [
  [-0.98, 'leaf', 0.95],
  [-0.66, 'round', 1.15],
  [-0.36, 'leaf', 1.15],
  [0, 'round', 1.45],
  [0.36, 'leaf', 1.15],
  [0.66, 'round', 1.15],
  [0.98, 'leaf', 0.95],
];
const spot = (a) => [HILL[0] + Math.sin(a) * (HILL[2] - 8), HILL[1] - Math.cos(a) * (HILL[2] - 8)];
const orchardOnHill = (c) =>
  Object.fromEntries(
    TREES.map(([a, kind, s], i) => [`t${i}`, layerOf((x) => (kind === 'round' ? roundTree : leafTree)(x, ...spot(a), s, c), 340, 480, Math.round(spot(a)[0] - 170), Math.round(spot(a)[1] - 440))]),
  );
const fruits = (turn) =>
  layerOf((x) =>
    TREES.forEach(([a, kind, s]) => {
      const [cx, foot] = spot(a);
      const at =
        kind === 'round'
          ? [
              [-38, -160],
              [30, -120],
              [6, -186],
              [-14, -108],
              [44, -166],
              [-50, -124],
              [16, -150],
              [-22, -148],
            ]
          : [
              [-46, -92],
              [48, -144],
              [-40, -196],
              [30, -248],
              [50, -92],
              [-46, -144],
              [40, -196],
              [-26, -248],
            ];
      at.slice(turn * 4, turn * 4 + 4).forEach(([u, v]) => {
        disc(x, cx + u * s, foot + v * s, 15 * s, G.coral);
        half(x, cx + u * s, foot + v * s, 15 * s, -Math.PI / 2, G.ochre);
      });
    }),
  );
const cloudRow = (tones, y, s, seed) =>
  layerOf(
    (x) => {
      const r = rng(seed);
      for (let i = 0; i < 7; i++) {
        const cx = -160 + i * 230 + r() * 40,
          k = s * (0.8 + r() * 0.45);
        half(x, cx, y, k, Math.PI, tones[i % tones.length]);
        half(x, cx, y, k * 0.58, Math.PI, tones[(i + 1) % tones.length]);
      }
    },
    W + 400,
    260,
    -200,
    y - 250,
  );
const RIVER = 1700;
const waves = (y, r, tones, shift) =>
  layerOf(
    (x) => {
      bar(x, -200, y, W + 400, H - y + 20, tones[0]);
      for (let row = 0; row < Math.ceil((H - y) / (r * 0.9)); row++)
        for (let i = -1; i < (W + 400) / (r * 2) + 1; i++) {
          const cx = -200 + i * r * 2 + (row % 2) * r + shift,
            cy = y + r + row * r * 0.9;
          for (const [k, c] of [
            [1, tones[(row + 1) % 3]],
            [0.7, tones[(row + 2) % 3]],
            [0.4, tones[3]],
          ])
            half(x, cx, cy, r * k, Math.PI, c);
        }
    },
    W + 400,
    H - y + 20,
    -200,
    y,
  );
const grove = (c) =>
  layerOf((x) => {
    bar(x, 0, 1560, W, 160, c.mid);
    for (let i = 0; i < 12; i++) half(x, 45 + i * 90, 1562, 45, Math.PI, i % 2 ? c.leaf : c.deep);
    palmTree(x, 160, 1580, 1.3, c);
    palmTree(x, 920, 1580, 1.42, c);
    for (const a of [350, 540, 730]) bar(x, a - 7, 1300, 14, 290, c.trunk);
    bar(x, 320, 1290, 440, 16, c.trunk);
    for (let i = 0; i < 6; i++) lens(x, 330 + i * 72, 1294, 78, i % 2 ? -0.5 : 0.35, c.lime, c.leaf);
    for (const [k, a] of [445, 635].entries())
      for (let row = 0; row < 5; row++)
        for (let i = 0; i < 5 - row; i++) {
          disc(x, a + (i - (4 - row) / 2) * 35, 1348 + row * 31, 18, (row + i + k) % 2 ? c.wine : '#a9566a');
          if (c === BURNT) disc(x, a + (i - (4 - row) / 2) * 35, 1348 + row * 31, 18.6, (row + i) % 2 ? '#33272b' : '#463438');
        }
    for (let i = 0; i < 9; i++) {
      bar(x, 86 + i * 114, 1622, 8, 70, c.trunk);
      lens(x, 90 + i * 114, 1660, 50, -0.6, c.lime, c.leaf);
      lens(x, 90 + i * 114, 1660, 50, Math.PI + 0.6, c.leaf, c.lime);
      disc(x, 90 + i * 114, 1614, 20, [c.coral, c.ochre, c.cream][i % 3]);
      half(x, 90 + i * 114, 1614, 20, -Math.PI / 2, [c.ochre, c.cream, c.coral][i % 3]);
    }
  });
const TURNS = 13;
const funnelAt = (i) => [1660 - i * 62, 46 + Math.pow(i / (TURNS - 1), 1.35) * 250];
const DROP_R = rng(31),
  DROPS = Array.from({ length: 260 }, () => [DROP_R(), DROP_R(), 0.8 + DROP_R() * 0.5, DROP_R()]);
const DAY = [[760, '#1f5564'], [980, '#2c6b76'], [1180, '#4b8b88'], [1360, '#8fb79a'], [1540, '#e9d49b'], [H, '#e9d49b']],
  WET = [[760, '#203a52'], [980, '#2c4b63'], [1180, '#446579'], [1360, '#6d8a92'], [1540, '#a3b1a5'], [H, '#a3b1a5']],
  MORN = [[760, '#2a5a6c'], [980, '#477c86'], [1180, '#7fa79f'], [1360, '#c9cba4'], [1540, '#f3dcaa'], [H, '#f3dcaa']],
  FIRE = [[760, '#2a1c2a'], [980, '#43262d'], [1180, '#6d3330'], [1360, '#a34a33'], [1540, '#d5733c'], [H, '#d5733c']],
  ASH = [[760, '#232634'], [980, '#343747'], [1180, '#504f5b'], [1360, '#77706f'], [1540, '#a5968a'], [H, '#a5968a']];
const LAYERS = {
  hill() {
    return {
      sky: field(DAY),
      sun: layerOf((x) => {
        disc(x, 800, 1010, 104, G.ochre);
        half(x, 800, 1010, 104, Math.PI / 2, '#f0c265');
        disc(x, 800, 1010, 58, G.cream);
      }),
      mound: mound(G),
      ...orchardOnHill(G),
    };
  },
  downpour() {
    return {
      sky: field(WET),
      c0: cloudRow(['#162b40', '#29455c', '#3c5b72'], 1010, 150, 3),
      c1: cloudRow(['#1d3550', '#345069', '#4a6a80'], 1070, 120, 5),
      mound: mound(G),
      ...orchardOnHill(G),
      f0: fruits(0),
      f1: fruits(1),
    };
  },
  dew() {
    return {
      sky: field(MORN),
      c0: cloudRow(['#8fb3ac', '#b5cbb6', '#dcdcbb'], 1060, 96, 7),
      mound: mound(G),
      ...orchardOnHill(G),
      f0: fruits(0),
      f1: fruits(1),
    };
  },
  garden() {
    return {
      sky: field(DAY),
      grove: grove(G),
      w0: waves(RIVER, 60, ['#1f6470', G.teal, '#4a9ba0', G.aqua], 0),
    };
  },
  whirl() {
    return {
      sky: field(DAY),
      red: field(FIRE),
      grove: grove(G),
      burnt: grove(BURNT),
      w0: waves(RIVER, 60, ['#1f6470', G.teal, '#4a9ba0', G.aqua], 0),
      w1: waves(RIVER, 60, ['#2a2329', '#3c2c30', '#5a3a36', '#8a5140'], 0),
      ...Object.fromEntries(
        Array.from({ length: TURNS }, (_, i) => {
          const [cy, r] = funnelAt(i);
          return [
            `v${i}`,
            layerOf(
              (x) => {
                x.save();
                x.translate(540, cy);
                x.scale(1, 0.24);
                disc(x, 0, 0, r, ['#5d4038', '#8a5b42', '#b98452'][i % 3]);
                half(x, 0, 0, r * 0.8, i % 2 ? 0 : Math.PI, ['#b98452', '#d9a765', '#7a4f3d'][i % 3]);
                disc(x, r * 0.16, 0, r * 0.42, ['#e0763a', '#f0a043', '#cf5630'][i % 3]);
                x.restore();
                for (let k = 0; k < 3; k++) lens(x, 540 + (k - 1) * r * 0.52, cy + 8, 52 + r * 0.22, -Math.PI / 2 + (k - 1) * 0.32, ['#f0a043', '#ffd067', '#e0603a'][(i + k) % 3], ['#e0603a', '#f0a043', '#c23f2c'][(i + k) % 3]);
              },
              760,
              300,
              160,
              cy - 170,
            ),
          ];
        }),
      ),
    };
  },
  after() {
    return {
      sky: field(ASH),
      burnt: grove(BURNT),
      w1: waves(RIVER, 60, ['#2a2a33', '#3a3a44', '#52515a', '#77706f'], 0),
    };
  },
};
const planted = (pen, clock, wind, grown, late = 0) =>
  TREES.forEach(([a], i) => {
    const up = ease((grown + 0.01 - late - Math.abs(i - 3) * 0.4) / 2.6),
      [cx, foot] = spot(a);
    if (up > 0) pen.within(cx, foot, 0.4 + 0.6 * up, up, Math.sin(clock * 0.7 + i * 1.2) * 0.02 - wind * 0.35, () => pen.layer(`t${i}`));
  });
const FRAMES = {
  hill(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('sun', 1, 0, 120 * (1 - ease(grown / 8)));
    pen.layer('mound');
    planted(pen, clock, wind, grown + 3, 3);
  },
  downpour(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('c0', 1, Math.sin(clock * 0.2) * 40 + wind * 150);
    pen.layer('c1', 1, -Math.sin(clock * 0.17) * 40 + wind * 190);
    pen.layer('mound');
    planted(pen, clock, wind, 99);
    pen.layer('f0', ease((grown - 3.5) / 2));
    pen.layer('f1', ease((grown - 7) / 2.4));
    const ends = [];
    for (const [u, phase, speed, first] of DROPS) {
      if (first > ease(grown / 1.5)) continue;
      const y = 1080 + ((phase + clock * speed * 0.8) % 1) * 830,
        a = u * 1200 - 40 - (y - 1080) * 0.08;
      ends.push(a, y, a - 6 + wind * 70, y + 68);
    }
    pen.streaks(ends, 4, [222, 236, 236], 0.62);
  },
  dew(pen, { clock, wind }) {
    pen.layer('sky');
    pen.layer('c0', 1, Math.sin(clock * 0.16) * 40 + wind * 150);
    pen.layer('mound');
    planted(pen, clock, wind, 99);
    pen.layer('f0');
    pen.layer('f1');
    for (const [u, phase, speed, first] of DROPS) {
      if (first > 0.3) continue;
      const y = 1080 + ((phase + clock * speed * 0.16) % 1) * 800;
      pen.dot(u * 1080 + Math.sin(clock * 0.6 + phase * 9) * 8 + wind * 60, y, 3 + first * 9, [244, 250, 244], 0.8);
    }
  },
  garden(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('grove', 1, 0, 30 * (1 - ease(grown / 2.5)));
    pen.layer('w0', 1, Math.sin(clock * 0.45) * 60 + wind * 150, 0);
  },
  whirl(pen, { clock, grown, length, wind }) {
    const at = (grown - length * 0.3) / (length * 0.62),
      hit = ease((grown - length * 0.45) / (length * 0.32)),
      cx = -420 + cl(at) * 1900,
      show = ease(at * 9);
    pen.layer('sky');
    pen.layer('red', ease((grown - length * 0.26) / 5));
    pen.layer('grove');
    pen.layer('burnt', hit);
    pen.layer('w0', 1, Math.sin(clock * 0.45) * 60);
    pen.layer('w1', hit, Math.sin(clock * 0.45) * 60);
    if (show > 0) {
      pen.glow(cx, 1450, 560, [[255, 170, 80], [220, 90, 50], [120, 40, 40]], [0.4 * show, 0.16 * show, 0], [0, 0.45, 1]);
      for (let i = 0; i < TURNS; i++) pen.layer(`v${i}`, show, cx - 540 + Math.sin(clock * 1.5 - i * 0.55) * (12 + i * 4) + wind * 80, 0);
    }
  },
  after(pen, { clock, wind }) {
    pen.layer('sky');
    pen.layer('burnt');
    pen.layer('w1', 1, Math.sin(clock * 0.3) * 24 + wind * 90);
    for (const [u, phase, speed, first] of DROPS) {
      if (first > 0.2) continue;
      const y = 1000 + ((phase + clock * speed * 0.05) % 1) * 700;
      pen.dot(u * 1080 + Math.sin(clock * 0.4 + phase * 9) * 26 + wind * 120, y, 2.5 + first * 12, [214, 204, 194], 0.45);
    }
  },
};
const SCENES = live(LAYERS, FRAMES);
