const LI = { ink: '#1d1a22', au: '#6d3a1c' },
  pg = (d, s, o = {}) => ({ d, s, f: 'Hf', ...o });
const STORY = {
  title: ['سورة', 'الواقعة'],
  ts: 180,
  sub: 'الآيات ٥٧ إلى ٧٤',
  ref: 'سورة الواقعة، الآيات ٥٧ إلى ٧٤',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة\nو«المفردات» للراغب و«تفسير السعدي»',
  hold: 1.6,
  fps: 15,
  flat: 1,
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: {
    0: pg(8, 66),
    1: pg(10.5, 66, LI),
    2: pg(7, 70, LI),
    3: pg(8, 66, LI),
    4: pg(8, 68),
    5: pg(6.5, 78, LI),
    6: pg(8, 68),
    7: pg(7.5, 64),
  },
  shots: [
    { n: 'dawn' },
    { n: 'sun', from: [1, -0.5], fade: 1.2 },
    { n: 'crop', from: [2, -0.5], fade: 1.2 },
    { n: 'dry', from: [3, -0.3], fade: 0.6 },
    { n: 'rain', from: [4, -0.5], fade: 1.2 },
    { n: 'salt', from: [5, -0.5], fade: 1.2 },
    { n: 'fire', from: [6, -0.5], fade: 1.3 },
    { n: 'still', from: [7, -0.5], fade: 1.3 },
  ],
};
const LY = (fn) => {
  WS = 7001;
  const x = cv(W, H);
  fn(x);
  return placed(x.c);
};
const skyL = (C, b) =>
  LY((x) => {
    sky(x, C, HZ);
    blooms(x, ...b);
  });
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
  grainPaper(x);
};
function rowsL(name, f, seed, skip) {
  const r = rng(seed),
    R = {};
  for (let j = 0; j < 15; j++) {
    const u = Math.pow((j + 1) / 15, 1.7),
      y = HZ + 44 + u * 560,
      s = 0.16 + u * 1.15,
      hh = Math.ceil(330 * s + 30),
      x = cv(W, hh + Math.ceil(50 * s));
    WS = 9e3 + j * 400;
    x.translate(0, hh - y);
    for (let i = -9; i <= 9; i++)
      for (let q = 0; q < 2; q++) {
        const a = 540 + (i + (q - 0.5) * 0.36 + (r() - 0.5) * 0.2) * lerp(20, 190, u);
        if (a > -60 && a < 1140 && !(skip && r() < skip)) f(x, a, y + (r() - 0.5) * 16 * s, s, r);
      }
    R[name + j] = placed(x.c, 0, y - hh);
  }
  return R;
}
const wheat = (x, a, y, s, r) => stalk(x, a, y, s, r, ['#5f8a44', '#7ba653'], '#d9ae4e');
const cropGround = () =>
  LY((x) => {
    hills(x, '#9fb3b5', '#7d9a8f', 0.6);
    WS = 700;
    field(x, '#a8805a', '#6d4f3c');
  });
let CROP;
const crop = () => (CROP ??= rowsL('crop', wheat, 3));
const DAY = ['#cfe0e2', '#e4ebe0', '#f5edd6', '#f7dfb4'];
const LAYERS = {
  dawn() {
    const A = skyL(['#141a33', '#1c2745', '#2f3d5e', '#6b6579', '#c79a86'], [0, 820, '#0c1024', 18, 4, 0.14]),
      B = LY((x) => {
        hills(x, '#5a5a7c', '#34365a', 0.8);
        WS = 700;
        land(x, HZ + 22, 8, 5, '#3a3348', { a: 0.97, v: 0.12 });
        land(x, HZ + 230, 16, 7, '#2a2438', { a: 0.6, v: 0.2, e: 0 });
        land(x, HZ + 420, 20, 9, '#1b1828', { a: 0.6, v: 0.2, e: 0 });
      }),
      C = skyL(['#1a2140', '#26325a', '#475273', '#9a8088', '#e8b48f'], [0, 820, '#0c1024', 18, 4, 0.12]);
    return { night: A, light: C, land: B };
  },
  sun() {
    const A = skyL(['#dfe5e2', '#efe3cf', '#f6d9b4', '#f3bd93'], [0, 900, '#7f9fb0', 22, 6, 0.1]),
      B = LY((x) => {
        hills(x, '#d3a5a0', '#9a8299', 1.15);
        WS = 700;
        field(x, '#b98d68', '#7d5945', 0);
      }),
      U = LY((x) =>
        wc(
          x,
          spl([
            [640, 1150],
            [700, 1080],
            [780, 1078],
            [842, 1146],
            [820, 1226],
            [740, 1258],
            [660, 1230],
          ]),
          '#fff4d6',
          { a: 0.9, v: 0.12, e: 0 },
        ),
      );
    return { sky: A, sun: U, land: B };
  },
  crop() {
    const A = skyL(DAY, [0, 900, '#6f9fb3', 24, 8, 0.1]),
      B = cropGround();
    return { sky: A, land: B, ...crop() };
  },
  dry() {
    const A = skyL(DAY, [0, 900, '#6f9fb3', 24, 8, 0.1]),
      A2 = skyL(['#d9d5cc', '#e6dccb', '#efdcbb', '#e8c594'], [0, 1e3, '#a08d78', 24, 10, 0.1]),
      B = cropGround(),
      B2 = LY((x) => {
        hills(x, '#b5a698', '#97857a', 0.55);
        WS = 700;
        field(x, '#b7956c', '#7c6048');
      });
    return { sky: A, dusty: A2, land: B, parched: B2, ...crop(), ...rowsL('straw', straw, 5) };
  },
  rain() {
    const A = skyL(['#26384a', '#3b5264', '#6c8590', '#b7c3bd'], [0, 900, '#16242f', 22, 12, 0.18]),
      B = LY((x) => {
        hills(x, '#7c929a', '#5a7278', 0.7);
        WS = 700;
        field(x, '#7c6450', '#483a36');
      }),
      K = [
        [250, 830, 1.15, ['#3a4c5c', '#7d929c'], 3],
        [800, 800, 1.25, ['#2e4050', '#69808c'], 9],
        [540, 900, 1.05, ['#445a69', '#9fb0b4'], 21],
      ].map((c, i) => [`cloud${i}`, LY((x) => cloud(x, ...c))]),
      R = rowsL('sprout', (x, a, y, s, r2) => stalk(x, a, y, s * 0.42, r2, ['#5f8a4c', '#86ad5e'], 0), 11, 0.2);
    return { sky: A, land: B, ...Object.fromEntries(K), ...R };
  },
  salt() {
    const A = skyL(['#d5dcda', '#e2e2d8', '#efe4cf', '#ecd3b0'], [0, 1e3, '#8fa3a6', 22, 14, 0.1]),
      B = LY((x) => {
        hills(x, '#b5b0b0', '#98979c', 0.55);
        WS = 700;
        field(x, '#c2ab90', '#8d7a6a', 0);
      });
    const E = (k, s0) => {
      const r2 = rng(s0),
        P2 = [];
      for (let i = 0; i < 16; i++) {
        const q = (i / 16) * TAU,
          R = (1 + (r2() - 0.5) * 0.34) * k;
        P2.push([560 + Math.cos(q) * 430 * R + 60 * Math.sin(q * 2), 1600 + Math.sin(q) * 128 * R]);
      }
      return spl(P2, true, 16);
    };
    const F = LY((x) => {
        wc(x, E(1, 4), '#7fb0b0', { a: 0.92, v: 0.26, n: 20, c2: '#6f9a9c', e: 0.35 });
        wc(x, E(0.6, 6), '#4f8790', { a: 0.55, v: 0.4, n: 18, e: 0 });
      }),
      R1 = LY((x) => wc(x, E(1.12, 4), '#d9cdb8', { a: 0.7, v: 0.4, n: 20, e: 0 })),
      R2 = LY((x) => {
        wc(x, E(1, 4), '#f7f3ea', { a: 0.96, v: 0.34, n: 20, e: 0.14 });
        wc(x, E(0.86, 4), '#e9e8df', { a: 0.8, v: 0.4, n: 14, e: 0.1 });
      }),
      P = LY((x) => {
        wc(x, E(0.74, 4), '#8fb3ab', { a: 0.94, v: 0.26, n: 20, c2: '#6f9a9c', e: 0.35 });
        wc(x, E(0.5, 6), '#54848c', { a: 0.55, v: 0.4, n: 18, e: 0 });
      }),
      G = LY((x) => {
        for (let i = 0; i < 5; i++)
          wc(
            x,
            spl(
              [
                [300 + i * 100, 1570 + (i % 3) * 26],
                [370 + i * 100, 1564 + (i % 3) * 26],
                [440 + i * 100, 1571 + (i % 3) * 26],
                [370 + i * 100, 1576 + (i % 3) * 26],
              ],
              true,
              20,
            ),
            '#e4efe8',
            { a: 0.6, n: 8, v: 0.2, e: 0 },
          );
      });
    const r = rng(9),
      C = {};
    let n = 0;
    for (let i = 0; i < 46; i++) {
      const a = r() * 1080,
        b = 1420 + r() * 430;
      if (Math.hypot((a - 560) / 480, (b - 1600) / 150) < 1) continue;
      const w = 14 + r() * 46;
      C[`salt${n++}`] = LYs(120, 60, a - 60, b - 30, (x) =>
          wc(
            x,
            spl(
              [
                [60 - w, 30],
                [60 - w * 0.3, 30 - w * 0.18],
                [60 + w, 30],
                [60 + w * 0.2, 30 + w * 0.16],
              ],
              true,
              12,
            ),
            '#f1ebdd',
            { a: 0.75, n: 7, v: 0.36, e: 0.08 },
          ),
      );
    }
    return { sky: A, land: B, fresh: F, ring: R1, crust: R2, bitter: P, gleam: G, ...C };
  },
  fire() {
    const A = skyL(['#0f1630', '#17213f', '#263453', '#4a4c66'], [0, 900, '#080c1e', 18, 16, 0.14]),
      B = LY((x) => {
        hills(x, '#3f4665', '#2a2f4c', 0.85);
        WS = 700;
        field(x, '#3f3440', '#1e1a28', 0);
      }),
      T1 = LY((x) => tree(x, 330, 1610, 1.05, 1));
    return { sky: A, land: B, tree: T1, ...flames(770, 1640, 1) };
  },
  still() {
    const A = skyL(['#0b1228', '#121c3a', '#22345a', '#5f6a88', '#d7a98c'], [0, 900, '#070b1c', 18, 18, 0.13]),
      B = LY((x) => {
        hills(x, '#4c5376', '#2f3555', 0.85);
        WS = 700;
        field(x, '#332d42', '#181624', 0);
      });
    return { sky: A, land: B, ...flames(560, 1440, 0.3) };
  },
};
function LYs(w, h, a, b, fn) {
  const x = cv(w, h);
  fn(x);
  return placed(x.c, a, b);
}
function flames(a, y, s) {
  WS = 8101;
  const one = (w, h, c, o) =>
      LY((x) =>
        wc(
          x,
          spl([
            [a - w * s, y],
            [a - w * 1.1 * s, y - h * 0.3 * s],
            [a - w * 0.35 * s, y - h * 0.52 * s],
            [a - w * 0.3 * s, y - h * 0.8 * s],
            [a + w * 0.1 * s, y - h * s],
            [a + w * 0.28 * s, y - h * 0.62 * s],
            [a + w * 0.9 * s, y - h * 0.4 * s],
            [a + w * s, y],
          ]),
          c,
          { n: 16, v: 0.2, ...o },
        ),
      ),
    F = [one(78, 230, '#c9502f', { a: 0.9 }), one(56, 168, '#ec8a3c', { a: 0.92, e: 0 }), one(32, 104, '#ffd98a', { a: 0.95, e: 0 })],
    W0 = LY((x) => {
      for (const [p, q, ro] of [
        [-70, 6, 0.16],
        [60, 8, -0.2],
        [0, 16, 0.04],
      ]) {
        x.save();
        x.translate(a + p * s * 0.4, y + q * s);
        x.rotate(ro);
        wc(
          x,
          [
            [-120 * s, -11 * s],
            [120 * s, -9 * s],
            [122 * s, 10 * s],
            [-118 * s, 12 * s],
          ],
          '#3b2420',
          { a: 0.95, n: 10, v: 0.08 },
        );
        x.restore();
      }
    });
  return { flame0: F[0], flame1: F[1], flame2: F[2], wood: W0 };
}
const SCENES = live(LAYERS, LIVE.waqiahFrames);
