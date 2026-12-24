const pg = (d, s) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['سورة ق'],
  sub: 'الآيات ٦ إلى ١١',
  ref: 'سورة ق، الآيات ٦ إلى ١١',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة\nو«المفردات» للراغب و«تفسير السعدي»',
  hold: 1.8,
  fps: 15,
  shade: '10,18,34',
  colors: { ink: '#fdf6e6', gold: '#f8d28c' },
  pages: { 0: pg(8.5, 70), 1: pg(9, 68), 2: pg(5, 80), 3: pg(8.5, 70), 4: pg(7, 84), 5: pg(9, 72) },
  shots: [
    { n: 'earth', shade: 0 },
    { n: 'rain', from: [3, -0.5], fade: 1, shade: 0 },
    { n: 'palms', from: [4, -0.5], fade: 1, shade: 0 },
    { n: 'town', from: [5, -0.5], fade: 1, shade: 0 },
  ],
};
const sky = (C, sd) => {
  FS = sd;
  const p = felt(
    [
      [-60, -60],
      [1140, -60],
      [1140, H + 60],
      [-60, H + 60],
    ],
    C[1],
    { c2: C[2], sh: 0, flat: 1, dir: 0.05, d: 1.25 },
  );
  const x = cv(p.w, p.h);
  x.fillStyle = (() => {
    const g = x.createLinearGradient(0, 0, 0, 1500);
    C.forEach((c, i) => g.addColorStop(i / (C.length - 1), c));
    return g;
  })();
  x.fillRect(0, 0, p.w, p.h);
  x.globalAlpha = 0.5;
  x.globalCompositeOperation = 'source-over';
  x.drawImage(p.c, 0, 0);
  x.globalAlpha = 0.55;
  x.globalCompositeOperation = 'soft-light';
  x.drawImage(p.c, 0, 0);
  return { ...p, c: x.c };
};
const mount = (x0, x1, base, amp, sd, c, o = {}) => {
  const P = ridge(x0, x1, base, amp, sd, 44),
    bt = base + 70,
    m = (x0 + x1) / 2,
    hw = (x1 - x0) / 2;
  return felt(
    spl(
      [
        ...P.map(([a, b]) => [a, lerp(bt - 20, b, Math.pow(cl(1 - Math.pow(Math.abs((a - m) / hw), 3.2)), 0.6))]),
        [x1 + 30, bt],
        [x0 - 20, bt],
      ],
      true,
      16,
    ),
    c,
    { dir: 1.1, ...o },
  );
};
const gathered = (L) => {
  const x0 = Math.min(...L.map((p) => p.x)),
    y0 = Math.min(...L.map((p) => p.y)),
    x = cv(Math.max(...L.map((p) => p.x + p.w)) - x0, Math.max(...L.map((p) => p.y + p.h)) - y0);
  x.translate(-x0, -y0);
  L.forEach((p) => put(x, p));
  return placed(x.c, x0, y0);
};
const whole = (p) => {
  const x = cv(W, H);
  put(x, p);
  return placed(x.c);
};
const row = (name, list, make) => Object.fromEntries(list.map((each, i) => [name + i, make(each, i)]));
function tuft(a, b, s, kind, sd) {
  FS = sd * 13 + 400;
  const r = rng(sd * 7),
    L = [];
  if (kind === 'grain') {
    for (let i = 0; i < 5; i++) {
      const q = (i - 2) * 0.16 + (r() - 0.5) * 0.1,
        h = (150 + r() * 50) * s,
        X = a + Math.sin(q) * h,
        Y = b - Math.cos(q) * h;
      L.push(
        felt(
          spl([
            [a - 4 * s, b],
            [(a + X) / 2 - 4 * s, (b + Y) / 2],
            [X, Y],
            [(a + X) / 2 + 4 * s, (b + Y) / 2],
            [a + 4 * s, b],
          ]),
          '#a9a04c',
          { sh: 4, fz: 4, d: 0.8 },
        ),
        felt(
          spl([
            [X - 9 * s, Y + 26 * s],
            [X - 13 * s, Y - 6 * s],
            [X + Math.sin(q) * 20 * s, Y - 56 * s],
            [X + 13 * s, Y - 6 * s],
            [X + 9 * s, Y + 26 * s],
          ]),
          '#e0ab45',
          { c2: '#f8d987', sh: 7, fz: 9, dir: q - 1.57 },
        ),
      );
    }
  } else if (kind === 'bush') {
    for (const [u, v, k] of [
      [-46, -40, 46],
      [44, -44, 48],
      [0, -78, 56],
      [-18, -34, 44],
      [26, -30, 40],
    ])
      L.push(felt(ell(a + u * s, b + v * s, k * s, k * 0.86 * s, 0.1, sd + k), mix('#3f7a52', '#7fae5c', r()), { c2: '#a8cf7a', sh: 9 }));
    const c = ['#d9604c', '#f0b04a', '#b86aa0'][sd % 3];
    for (let i = 0; i < 8; i++)
      L.push(felt(ell(a + (r() - 0.5) * 120 * s, b - (24 + r() * 90) * s, 9 * s, 9 * s, 0.1, i + 1), c, { sh: 4, fz: 4 }));
  } else {
    const c = [
      ['#e07a5a', '#f7b98f'],
      ['#e8c14e', '#fbe59a'],
      ['#8f7cc0', '#c9bbea'],
      ['#e59bb0', '#fbd4dc'],
    ][sd % 4];
    for (const d of [-1, 1]) {
      const X = a + d * 24 * s,
        Y = b - (100 + r() * 30) * s;
      L.push(
        felt(
          spl([
            [a + d * 5 * s - 4 * s, b],
            [X - 4 * s, Y],
            [X + 4 * s, Y],
            [a + d * 5 * s + 4 * s, b],
          ]),
          '#4f8a55',
          { sh: 4, fz: 4 },
        ),
        felt(
          spl([
            [a + d * 8 * s, b - 30 * s],
            [a + d * 44 * s, b - 62 * s],
            [a + d * 58 * s, b - 52 * s],
            [a + d * 34 * s, b - 34 * s],
          ]),
          '#69a35f',
          { sh: 5, fz: 6 },
        ),
        felt(ell(X, Y, 24 * s, 21 * s, 0.14, sd + d + 3), c[0], { c2: c[1], sh: 7 }),
        felt(ell(X, Y - 2 * s, 9 * s, 8 * s, 0.1, 2), '#fdf0c0', { sh: 3, fz: 4 }),
      );
    }
  }
  return gathered(L);
}
const cloud = (a, b, s, c, sd) => {
  const r = rng(sd * 5),
    L = [];
  FS = sd * 50 + 900;
  for (const [u, v, k] of [
    [-190, 20, 86],
    [-90, -30, 112],
    [40, -52, 128],
    [160, -10, 104],
    [250, 30, 76],
    [20, 30, 110],
    [-120, 40, 84],
    [130, 44, 86],
  ])
    L.push(felt(ell(a + u * s, b + v * s, k * s, k * 0.72 * s, 0.12, sd + k), mix(c[0], c[1], r()), { c2: c[2], fz: 26, sh: 12, d: 0.9 }));
  return gathered(L);
};
const { FLOWERS, CROPS, REVIVED, PALMS } = LIVE.qaf;
const LAYERS = {
  earth() {
    const night = whole(sky(['#0c1634', '#152450', '#24406e', '#3a5f86'], 3)),
      day = whole(sky(['#17375a', '#2c5f7c', '#6f9aa0', '#e6c79a'], 7));
    FS = 60;
    const lights = ['#fbe9b8', '#e9eefc', '#f7cf82'].map((c) =>
      [7, 11, 16].map((k) => felt(ell(0, 0, k, k, 0.12, k), c, { sh: 9, fz: 9, c2: '#ffffff' })),
    );
    FS = 120;
    const far = felt(strip(1300, 16, 4), '#7f8a62', { c2: '#a9ac7a', dir: 0.1 }),
      G = felt(strip(1392, 18, 5), '#b98a54', { c2: '#dcb47c', dir: 0.08 }),
      G2 = felt(strip(1590, 22, 6), '#a06f45', { c2: '#c99b66', dir: 0.08 }),
      G3 = felt(strip(1770, 18, 9), '#6f4a3a', { c2: '#94694c', dir: 0.08 });
    const M = [
      mount(560, 1230, 1400, 330, 21, '#6d6f92', { c2: '#9c9dba' }),
      mount(-160, 470, 1405, 390, 8, '#5a6088', { c2: '#8b92b4' }),
      mount(240, 800, 1420, 250, 33, '#8b6f7f', { c2: '#b99aa2' }),
    ];
    return {
      night,
      day,
      ...Object.fromEntries(lights.flatMap((sizes, c) => sizes.map((light, k) => [`star${c}${k}`, light]))),
      far: seenIn(far, 1240, 1480),
      land0: seenIn(G, 1330, 1660),
      land1: seenIn(G2, 1520, 1840),
      land2: seenIn(G3, 1710, H),
      ...row('peak', M, (each) => each),
      ...row('flower', FLOWERS, ({ x, y, size }, i) => tuft(x, y, size, 'f', i + 1)),
    };
  },
  rain() {
    const heaven = whole(sky(['#1c3448', '#34566a', '#6b8a92', '#b9c2b4'], 11));
    FS = 200;
    const h = felt(strip(1240, 34, 14), '#5d7f78', { c2: '#86a596', dir: 0.2 }),
      G = felt(strip(1350, 16, 15), '#8a6a48', { c2: '#b08e64', dir: 0.08 }),
      GG = felt(strip(1350, 16, 15), '#5d8a50', { c2: '#93bb6c', dir: 0.08 }),
      G2 = felt(strip(1560, 18, 16), '#74553d', { c2: '#9a7853', dir: 0.08 }),
      GG2 = felt(strip(1560, 18, 16), '#477345', { c2: '#7ba75c', dir: 0.08 }),
      G3 = felt(strip(1800, 14, 17), '#33513a', { c2: '#557a4e' });
    const line = [8, 15, 21];
    return {
      sky: heaven,
      hills: seenIn(h, 1160, 1420),
      dry0: seenIn(G, 1290, 1630),
      green0: seenIn(GG, 1290, 1630),
      dry1: seenIn(G2, 1500, 1860),
      green1: seenIn(GG2, 1500, 1860),
      front: seenIn(G3, 1740, H),
      ...row('cloud', [0, 1, 2], (i) =>
        [
          () => cloud(250, 860, 1.1, ['#8d9aab', '#c3cad2', '#eef0f0'], 1),
          () => cloud(830, 830, 1.2, ['#7b8a9e', '#b4bdc8', '#e6eaec'], 2),
          () => cloud(540, 960, 0.95, ['#a3aebb', '#d7dcdf', '#ffffff'], 3),
        ][i](),
      ),
      ...row('crop', CROPS, ({ x, y, size }, i) => {
        const before = line.findLast((end) => end <= i) ?? 0;
        return tuft(x, y, size, before % 2 ? 'grain' : 'bush', i + 21);
      }),
    };
  },
  palms() {
    const heaven = whole(sky(['#1d4f6b', '#357a8e', '#7fb0ab', '#f2d6a0'], 13));
    FS = 300;
    const G = felt(strip(3040, 16, 18, 3500), '#4f7a48', { c2: '#86ae60' }),
      h = felt(strip(2900, 40, 19, 3500), '#6d9583', { c2: '#93b59d' });
    const palm = ({ x: a, top, size: s }, sd) => {
      const b = 3110,
        L = [],
        F = [];
      FS = sd * 60 + 2e3;
      const r = rng(sd);
      for (let y = b; y > top + 40; y -= 52 * s)
        L.push(
          felt(
            spl([
              [a - 34 * s, y],
              [a - 42 * s, y - 46 * s],
              [a, y - 60 * s],
              [a + 42 * s, y - 46 * s],
              [a + 34 * s, y],
              [a, y + 10 * s],
            ]),
            mix('#7a5238', '#9d7049', r()),
            { c2: '#c49a6b', sh: 9, fz: 10, dir: 1.5 },
          ),
        );
      for (let i = 0; i < 13; i++) {
        const q = -Math.PI * (-0.16 + (1.32 * i) / 12),
          l = (330 + (i % 2) * 40) * s,
          ex = a + Math.cos(q) * l,
          ey = top + Math.sin(q) * l * 0.72 + 110 * s * Math.abs(Math.cos(q)),
          mx = a + Math.cos(q) * l * 0.55,
          my = top + Math.sin(q) * l * 0.85 - 26 * s,
          nx = -(ey - top) / l,
          ny = (ex - a) / l,
          P = [[a, top]],
          Q = [];
        for (let k = 1; k <= 8; k++) {
          const u = k / 8,
            X = (1 - u) * (1 - u) * a + 2 * u * (1 - u) * mx + u * u * ex,
            Y = (1 - u) * (1 - u) * top + 2 * u * (1 - u) * my + u * u * ey,
            w = (k === 8 ? 0 : (k % 2 ? 46 : 26) * Math.sin(Math.PI * (0.12 + u * 0.8))) * s;
          P.push([X + nx * w, Y + ny * w]);
          Q.unshift([X - nx * w, Y - ny * w]);
        }
        F.push([
          felt(spl([...P, ...Q], true, 14), i % 2 ? '#4c8a55' : '#336b4a', { c2: i % 2 ? '#93c26e' : '#5f9c62', sh: 12, fz: 12, dir: q }),
          i,
        ]);
      }
      const N = [];
      for (const e of [-1, 1])
        for (let j = 0; j < 5; j++)
          for (let i = 0; i < 4 - (j > 3 ? 1 : 0); i++)
            (N[j] ??= []).push(
              felt(
                ell(a + e * (46 + i * 25 - j * 4) * s, top + (52 + j * 27 + (i % 2) * 9) * s, 16 * s, 19 * s, 0.08, i + j),
                j % 2 ? '#e9b34a' : '#f6d58a',
                { c2: '#fff0c0', sh: 6, fz: 6 },
              ),
            );
      return { trunk: gathered(L), F, N };
    };
    return {
      sky: heaven,
      hills: seenIn(h, 2800, 3300),
      ground: seenIn(G, 2980, 3500),
      ...Object.assign({}, ...PALMS.map((each, j) => {
        const { trunk, F, N } = palm(each, [3, 2, 1][j]);
        return { [`trunk${j}`]: trunk, ...row(`frond${j}-`, F, ([f]) => f), ...row(`spathe${j}-`, N, gathered) };
      })),
    };
  },
  town() {
    const grey = whole(sky(['#4a4a58', '#7b7672', '#b3a48e', '#e0cba0'], 17)),
      clear = whole(sky(['#1b4a66', '#34778e', '#86b7ae', '#f6dca6'], 18));
    FS = 500;
    const D = [
      [strip(1210, 40, 24), '#a7987f', '#6f9a78'],
      [strip(1360, 20, 25), '#b59c78', '#6a9c58'],
      [strip(1590, 20, 26), '#a08663', '#4f8449'],
      [strip(1790, 14, 27), '#7d674f', '#345f3d'],
    ].map(([P, a, b]) => [felt(P, a, { c2: mix(a, '#fff4da', 0.35), dir: 0.08 }), felt(P, b, { c2: mix(b, '#f3f3a0', 0.35), dir: 0.08 })]);
    const hs = [
      [120, 1400, 170, 130],
      [330, 1385, 140, 170],
      [500, 1410, 200, 140],
      [740, 1390, 150, 185],
      [900, 1412, 180, 130],
    ].map(([a, b, w, h], i) => [
      felt(
        [
          [a, b],
          [a + 4, b - h],
          [a + w - 4, b - h - 6],
          [a + w, b],
        ].flatMap((p, k, A2) => {
          const q = A2[(k + 1) % 4];
          return [p, [lerp(p[0], q[0], 0.5), lerp(p[1], q[1], 0.5)]];
        }),
        ['#c69a6c', '#d6ae7c', '#b98a60'][i % 3],
        { c2: '#efcf9f', sh: 14 },
      ),
      felt(
        spl([
          [a + w * 0.36, b],
          [a + w * 0.36, b - h * 0.44],
          [a + w * 0.5, b - h * 0.54],
          [a + w * 0.64, b - h * 0.44],
          [a + w * 0.64, b],
        ]),
        '#4a3230',
        { sh: 2, fz: 5 },
      ),
      ...(h > 150 ? [felt(ell(a + w * 0.78, b - h * 0.78, 10, 13), '#4a3230', { sh: 2, fz: 4 })] : []),
    ]);
    const LANDS = [[1110, 1430], [1290, 1660], [1520, 1860], [1730, H]],
      line = [0, 7, 13];
    return {
      grey,
      clear,
      ...row('dead', D, ([dead], i) => seenIn(dead, ...LANDS[i])),
      ...row('alive', D, ([, alive], i) => seenIn(alive, ...LANDS[i])),
      houses: gathered(hs.flat()),
      ...row('plant', REVIVED, ({ x, y, size }, i) => {
        const before = line.findLast((start) => start <= i);
        return tuft(x, y, size, ['f', 'bush', 'grain'][((i - before) * 2 + i) % 3], i + 61);
      }),
    };
  },
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.qaf);
