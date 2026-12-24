const STORY = {
  title: ['كدية', 'الخندق'],
  ts: 190,
  sub: 'صحيح البخاري ٤١٠١',
  ref: 'صحيح البخاري ٤١٠١',
  isnad: 1,
  hold: 1.2,
  fps: 15,
  shade: '8,16,22',
  colors: { gold: '#ffd58a' },
  pages: { 0: { s: 66, d: 3.8 }, 3: { d: 5.4 }, 4: { d: 5.6 }, 12: { d: 5 }, 13: { d: 4.6 }, 16: { d: 4.6 } },
  shots: [
    { n: 'dig' },
    { n: 'days', from: [3, -0.3], fade: 0.7 },
    { n: 'strike', from: [4, -0.3], fade: 0.7 },
    { n: 'house', from: [5, -0.3], fade: 0.7 },
    { n: 'grain', from: [6, -0.3], fade: 0.7 },
    { n: 'pot', from: [8, -0.3], fade: 0.7 },
    { n: 'door', from: [11, -0.3], fade: 0.7 },
    { n: 'spread', from: [14, -0.3], fade: 0.7 },
    { n: 'rest', from: [17, -0.3], fade: 0.8 },
  ],
};
const SKYD = ['#12303c', '#1a4350', '#2b6068', '#4d8480', '#93ab8d', '#e4c489'],
  SKYE = ['#1b2440', '#33305a', '#5f3f69', '#a4566a', '#dd8460', '#f4bd78'];
function skyL(C, y0 = 150, y1 = 1e3) {
  return C.map((c, i) =>
    i
      ? cut(wave(y0 + ((y1 - y0) * (i - 1)) / (C.length - 1), 26, 40 + i), c, { sh: 20, sa: 0.32, rim: 3 })
      : cut(
          seg(
            [
              [-120, -120],
              [1200, -120],
              [1200, H + 100],
              [-120, H + 100],
            ],
            60,
          ),
          c,
          { sh: 0 },
        ),
  );
}
const drawSky = (x, L, t, k = 1) => L.forEach((p, i) => put(x, p, Math.sin(t * 0.25 + i * 1.3) * 9 * k, i * -2));
const palm = (x0, y0, h, s = 1, c = ['#5b3a2c', '#2f5a46', '#3f7552']) => {
  const o = [
    cut(
      spl([
        [x0 - 9 * s, y0],
        [x0 - 6 * s, y0 - h * 0.5],
        [x0 - 3 * s, y0 - h],
        [x0 + 5 * s, y0 - h],
        [x0 + 7 * s, y0 - h * 0.5],
        [x0 + 11 * s, y0],
      ]),
      c[0],
      { sh: 6, rim: 1 },
    ),
  ];
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (0.02 + (0.96 * i) / 8),
      l = (78 + (i % 2) * 12) * s,
      ex = x0 + Math.cos(a) * l,
      ey = y0 - h + Math.sin(a) * l * 0.55 + 26 * s * Math.abs(Math.cos(a)),
      mx = x0 + Math.cos(a) * l * 0.55,
      my = y0 - h + Math.sin(a) * l * 0.62 - 8 * s;
    o.push(
      cut(
        spl([
          [x0, y0 - h],
          [mx, my - 9 * s],
          [ex, ey],
          [mx, my + 9 * s],
        ]),
        c[1 + (i % 2)],
        { sh: 5, rim: 1 },
      ),
    );
  }
  return o;
};
const hut = (a, b, w, h, c, o = []) => [
  cut(
    seg([
      [a, b],
      [a, b - h],
      [a + w, b - h - 4],
      [a + w, b],
    ]),
    c,
    { sh: 9, rim: 2 },
  ),
  ...o.map(([dx, dy, dw, dh]) =>
    cut(
      seg([
        [a + w * dx, b - h * dy],
        [a + w * (dx + dw), b - h * dy],
        [a + w * (dx + dw), b - h * (dy - dh)],
        [a + w * dx, b - h * (dy - dh)],
      ]),
      '#3a2028',
      { sh: 0, rim: 1 },
    ),
  ),
];
const pick = (a, b, r) => [
  cut(
    seg([
      [a - 9, b],
      [a - 7, b - 330],
      [a + 7, b - 330],
      [a + 9, b],
    ]),
    '#8a5a36',
    { sh: 12 },
  ),
  cut(
    spl([
      [a - 150, b - 262],
      [a - 70, b - 330],
      [a, b - 350],
      [a + 70, b - 332],
      [a + 140, b - 276],
      [a + 66, b - 306],
      [a, b - 316],
      [a - 66, b - 304],
    ]),
    '#4a5663',
    { sh: 12, rim: 3 },
  ),
];
const ROCK = (() => {
  const P = [
      [236, 1572],
      [214, 1446],
      [300, 1352],
      [346, 1262],
      [452, 1236],
      [508, 1160],
      [640, 1192],
      [716, 1300],
      [812, 1330],
      [874, 1450],
      [850, 1572],
    ],
    I = [
      [372, 1424],
      [540, 1296],
      [680, 1410],
      [590, 1498],
      [418, 1512],
    ];
  const F = [
    [0, 1, 'I0', 'I4'],
    [1, 2, 3, 'I0'],
    [3, 4, 'I1', 'I0'],
    [4, 5, 6, 'I1'],
    [6, 7, 'I2', 'I1'],
    [7, 8, 9, 'I2'],
    [9, 10, 'I3', 'I2'],
    [10, 0, 'I4', 'I3'],
    ['I0', 'I1', 'I3', 'I4'],
    ['I1', 'I2', 'I3'],
  ];
  return F.map((f) => f.map((k) => (typeof k === 'string' ? I[+k[1]] : P[k])));
})();
const mkRock = () => {
  const C = ['#6d6076', '#93848c', '#b3a4a1', '#cbbab0', '#94858b', '#776a7a', '#564b64', '#453b55', '#857684', '#675a70'];
  return ROCK.map((f, i) => cut(seg(f), C[i], { sh: 5, sa: 0.35, rim: 0.8, t: 2 }));
};
function trenchSet() {
  const S0 = skyL(SKYD),
    sun = [cut(ell(250, 930, 150), '#f3cf8e', { sh: 14 }), cut(ell(250, 930, 96), '#fff0c8', { sh: 10 })];
  const h1 = cut(strip(1010, 150, 17), '#7a8f83', { sh: 18 }),
    h2 = cut(strip(1075, 110, 29), '#5b7268', { sh: 18 });
  const town = [
    ...palm(120, 1190, 150, 0.9),
    ...hut(170, 1196, 110, 84, '#c98f5f', [[0.4, 0.62, 0.22, 0.62]]),
    ...hut(268, 1200, 140, 112, '#dba66f', [
      [0.18, 0.72, 0.14, 0.2],
      [0.62, 0.72, 0.14, 0.2],
    ]),
    ...hut(620, 1198, 120, 88, '#c98f5f', [[0.38, 0.6, 0.22, 0.6]]),
    ...hut(728, 1202, 150, 118, '#e0b07a', [
      [0.2, 0.72, 0.14, 0.2],
      [0.6, 0.72, 0.14, 0.2],
    ]),
    ...palm(920, 1200, 190, 1.05),
    ...palm(1010, 1204, 140, 0.85),
  ];
  const g = cut(wave(1190, 10, 3), '#c4955c', { sh: 18 });
  const st = [
    ['#a5683f', 1236],
    ['#8a4f37', 1330],
    ['#6e3d34', 1430],
    ['#552f32', 1540],
  ].map(([c, y], i) => cut(wave(y, 14, 60 + i), c, { sh: 16 }));
  const hole = cut(
    seg([
      [92, 1236],
      [996, 1226],
      [930, 1600],
      [160, 1604],
    ]),
    '#2b1a24',
    { sh: 0 },
  );
  const fl = cut(
    spl([
      [60, 1590],
      [300, 1560],
      [560, 1572],
      [820, 1556],
      [1030, 1586],
      [1030, 1760],
      [60, 1760],
    ]),
    '#7d4d3a',
    { sh: 18 },
  );
  const wl = cut(
      spl([
        [-140, 1212],
        [60, 1222],
        [128, 1236],
        [150, 1330],
        [196, 1420],
        [180, 1520],
        [236, 1600],
        [200, 1700],
        [-140, 1700],
      ]),
      '#9a5f3c',
      { sh: 26 },
    ),
    wr = cut(
      spl([
        [1220, 1206],
        [1010, 1218],
        [950, 1232],
        [938, 1320],
        [884, 1410],
        [906, 1520],
        [850, 1604],
        [890, 1700],
        [1220, 1700],
      ]),
      '#8c5437',
      { sh: 26 },
    );
  const fg = cut(wave(1700, 16, 71), '#4a2a30', { sh: 26 }),
    fg2 = cut(wave(1800, 18, 73), '#351f29', { sh: 26 });
  const basket = [
    cut(
      spl([
        [708, 1640],
        [724, 1720],
        [850, 1720],
        [868, 1640],
        [790, 1652],
      ]),
      '#c79a55',
      {
        sh: 14,
        deco: (q) => {
          q.strokeStyle = 'rgba(80,45,20,.5)';
          q.lineWidth = 5;
          for (let i = 0; i < 5; i++) {
            q.beginPath();
            q.moveTo(700, 1658 + i * 15);
            q.quadraticCurveTo(790, 1670 + i * 15, 880, 1656 + i * 15);
            q.stroke();
          }
        },
      },
    ),
    cut(
      spl([
        [716, 1640],
        [760, 1596],
        [820, 1592],
        [862, 1638],
        [790, 1654],
      ]),
      '#a86b42',
      { sh: 8 },
    ),
  ];
  return {
    back(x, t, par) {
      const L = (k, f) => {
        x.save();
        cam(x, 1 + (par - 1) * k, 540, 1400);
        f();
        x.restore();
      };
      L(0.2, () => {
        drawSky(x, S0, t);
        sun.forEach((p) => put(x, p));
      });
      L(0.4, () => {
        put(x, h1);
        put(x, h2);
      });
      L(0.7, () => {
        put(x, g, 0, -12);
        town.forEach((p) => put(x, p));
      });
      L(1, () => {
        put(x, g);
        st.forEach((p) => put(x, p));
        put(x, hole);
        put(x, fl);
      });
    },
    front(x, t, par, bk = 1) {
      x.save();
      cam(x, 1 + (par - 1) * 1.15, 540, 1400);
      put(x, wl);
      put(x, wr);
      put(x, fg);
      if (bk) basket.forEach((p) => put(x, p));
      put(x, fg2);
      x.restore();
    },
  };
}
const dig = () => {
  const T = trenchSet(),
    R = mkRock(),
    cover = ['#8f5a3b', '#a56a42', '#b97c4d'].map((c, i) =>
      cut(
        spl([
          [120, 1300 + i * 88],
          [300, 1270 + i * 92],
          [540, 1262 + i * 90],
          [800, 1274 + i * 92],
          [970, 1304 + i * 88],
          [930, 1700],
          [150, 1700],
        ]),
        c,
        { sh: 20 },
      ),
    ),
    pk = pick(300, 1660);
  return (x, t, d) => {
    const a = STORY.P[1].a,
      b = STORY.P[2].a,
      z = 1 + 0.05 * ease(t / a) + 0.13 * ease((t - b + 0.3) / 3);
    T.back(x, t, z);
    x.save();
    cam(x, z, 540, 1400);
    R.forEach((p) => put(x, p));
    cover.forEach((p, i) => put(x, p, 0, 430 * ease((t - a - 0.2 - (2 - i) * 0.4) / 1.5)));
    x.restore();
    T.front(x, t, z);
    x.save();
    cam(x, z * 1.02, 540, 1400);
    pk.forEach((p) => {
      x.save();
      x.translate(250, 1690);
      x.rotate(-0.34);
      x.translate(-300, -1660);
      put(x, p);
      x.restore();
    });
    x.restore();
  };
};
const days = () => {
  const D = skyL(['#205a70', '#2f7486', '#5f9a9a', '#a3b893', '#ecd39a'], 180, 1040),
    N = skyL(['#0d1626', '#13233a', '#1c3450', '#2b4a63', '#456577'], 180, 1040),
    sun = [cut(ell(0, 0, 112), '#f3c878', { sh: 16 }), cut(ell(0, 0, 74), '#fff0c8', { sh: 10 })],
    g = cut(wave(1180, 12, 5), '#b98a58', { sh: 24 }),
    g2 = cut(wave(1420, 16, 9), '#95643f', { sh: 24 }),
    g3 = cut(wave(1720, 16, 12), '#5d3a33', { sh: 24 }),
    h = cut(strip(1060, 120, 23), '#5f776f', { sh: 18 });
  const ash = [cut(ell(540, 1600, 250, 50), '#4a3f45', { sh: 10 }), cut(ell(556, 1594, 170, 30), '#8b8084', { sh: 4 })],
    stones = [
      [330, 1590, 84, 62],
      [748, 1588, 88, 64],
      [540, 1660, 96, 66],
    ].map(([a, b, w, h2], i) =>
      cut(
        spl([
          [a - w, b + h2 * 0.7],
          [a - w * 0.8, b - h2 * 0.5],
          [a - w * 0.1, b - h2],
          [a + w * 0.7, b - h2 * 0.6],
          [a + w, b + h2 * 0.6],
          [a, b + h2 * 0.9],
        ]),
        ['#6d6273', '#8d7f8a', '#7d7080'][i],
        { sh: 16, rim: 3 },
      ),
    );
  const pot2 = potPieces(560, 1500, 1.05, 1);
  return (x, t, d) => {
    const u = ((t - 0.2) / (d - 0.5)) * 3;
    x.save();
    cam(x, 1 + (0.06 * t) / d, 540, 1500);
    drawSky(x, D, t);
    for (let i = 0; i < 3; i++) {
      const v = u - i;
      if (v > -0.1 && v < 1.1) {
        const p = cl(v, -0.1, 1.1);
        const a = lerp(1180, -100, p),
          b = 1080 - Math.sin(cl(p) * Math.PI) * 330;
        sun.forEach((q) => put(x, q, a, b));
      }
    }
    const nk = Math.max(...[1, 2].map((i) => 1 - Math.abs(u - i) / 0.36), 0);
    if (nk > 0) N.forEach((p, i) => put(x, p, 0, 0, 0, 1, ease(nk * 1.25)));
    put(x, h);
    put(x, g);
    put(x, g2);
    ash.forEach((p) => put(x, p));
    put(x, stones[0]);
    put(x, stones[1]);
    x.save();
    x.translate(560, 1500);
    x.rotate(1.92);
    x.scale(0.92, 0.92);
    x.translate(-560, -1440);
    pot2.body.forEach((p) => put(x, p));
    x.restore();
    put(x, stones[2], -190, 40);
    put(x, g3);
    x.restore();
  };
};
function potPieces(a, b, s = 1, empty) {
  const P = (A) => spl(A.map(([p, q]) => [a + p * s, b + q * s]));
  return {
    body: [
      cut(
        P([
          [-108, -120],
          [-176, -40],
          [-168, 70],
          [-90, 132],
          [90, 132],
          [168, 70],
          [176, -40],
          [108, -120],
        ]),
        '#8c4a38',
        {
          sh: 20,
          rim: 3,
          deco: (q) => {
            q.fillStyle = 'rgba(20,5,15,.30)';
            q.beginPath();
            q.ellipse(a + 120 * s, b + 30 * s, 120 * s, 170 * s, 0.2, 0, TAU);
            q.fill();
            q.strokeStyle = 'rgba(250,200,140,.75)';
            q.lineWidth = 7 * s;
            q.beginPath();
            for (let i = 0; i <= 22; i++) {
              const u = -190 + i * 18;
              q.lineTo(a + u * s, b + (-34 + (i % 2 ? 14 : -8)) * s);
            }
            q.stroke();
          },
        },
      ),
      cut(
        P([
          [-126, -124],
          [-120, -152],
          [0, -160],
          [120, -152],
          [126, -124],
          [0, -112],
        ]),
        '#b0654a',
        { sh: 12, rim: 3 },
      ),
    ],
    mouth: cut(ell(a, b - 136 * s, 104 * s, 17 * s), empty ? '#2a1820' : '#5a2c26', { sh: 0, rim: 1 }),
  };
}
const strike = () => {
  const T = trenchSet(),
    R = mkRock(),
    pk = pick(300, 1660);
  const heap = [
    [350, 262, 540, 1580, '#b97f49'],
    [250, 196, 392, 1592, '#cb9559'],
    [250, 176, 700, 1594, '#d6a266'],
    [230, 128, 556, 1606, '#e6bb7f'],
    [150, 70, 430, 1612, '#f3d197'],
    [140, 58, 672, 1614, '#f3d197'],
  ].map(([w, h, c0, y, c], i) =>
    cut(
      spl([
        [c0 - w, y],
        [c0 - w * 0.7, y - h * 0.4],
        [c0 - w * 0.28, y - h * 0.86],
        [c0 + w * 0.08, y - h],
        [c0 + w * 0.44, y - h * 0.74],
        [c0 + w * 0.8, y - h * 0.3],
        [c0 + w, y],
        [c0 + w * 0.4, y + 16],
        [c0 - w * 0.4, y + 18],
      ]),
      c,
      { sh: 14 },
    ),
  );
  const run = [];
  {
    const r = rng(8);
    for (let i = 0; i < 26; i++) {
      const sd = r() < 0.5 ? -1 : 1;
      run.push([
        cut(
          spl([
            [540 - 26, 1400],
            [540, 1392],
            [540 + 30, 1400],
            [540, 1408],
          ]),
          ['#f7dba6', '#e2b579', '#c78f55'][i % 3],
          { sh: 4, rim: 1 },
        ),
        sd,
        r(),
        r(),
      ]);
    }
  }
  return (x, t, d) => {
    const z = 1.18,
      h0 = 1.9,
      u = t - h0;
    T.back(x, t, z);
    x.save();
    const shk = u > 0 && u < 0.25 ? Math.sin(u * 70) * 5 * (1 - u / 0.25) : 0;
    cam(x, z, 540, 1400, shk, 0);
    const k = ease(u / 1.7);
    heap.forEach((p, i) => {
      const q = ease((u - 0.15 - i * 0.13) / 1.5);
      if (q > 0) {
        x.save();
        x.translate(540, 1590);
        x.scale(0.72 + 0.42 * q, q * 1.1);
        x.translate(-540, -1590);
        put(x, p);
        x.restore();
      }
    });
    if (u < 2.4)
      R.map((p, i) => [p, i]).forEach(([p, i]) => {
        const dl = [0.5, 0.35, 0.2, 0, 0.15, 0.4, 0.6, 0.7, 0.3, 0.25][i],
          v = Math.max(0, u - 0.12 - dl * 0.8),
          f = v * v * 560,
          ap = u > 0 ? ease(u / 0.3) * 7 : 0,
          dx = (p.cx - 540) / 300;
        put(
          x,
          p,
          dx * ap + dx * v * 90,
          ap * 0.3 + Math.min(f, 330),
          dx * Math.min(v, 0.8) * 0.35,
          1 - cl((f - 150) / 260) * 0.5,
          cl(1 - (f - 190) / 140),
        );
      });
    if (u > 0.6)
      run.forEach(([p, sd, a, b]) => {
        const v = (u * 0.34 + a) % 1;
        const al = cl(v * 6) * cl((1 - v) * 5) * cl((u - 1) / 1) * cl(1.2 - (u - 1) * 0.22);
        put(
          x,
          p,
          sd * (14 + v * 250 * (0.5 + b * 0.5)),
          -22 + Math.pow(v, 1.15) * 172 * 1 - 30 * (1 - v),
          sd * 0.55 * Math.min(1, v * 2),
          0.8 + 0.3 * b,
          al,
        );
      });
    x.restore();
    T.front(x, t, z);
    x.save();
    cam(x, z * 1.02, 540, 1400);
    pk.forEach((p) => {
      x.save();
      x.translate(212, 1690);
      x.rotate(-0.34);
      x.translate(-300, -1660);
      put(x, p);
      x.restore();
    });
    x.restore();
  };
};
const house = () => {
  const S0 = skyL(SKYE, 150, 1040),
    sun = [cut(ell(800, 1e3, 160), '#f6c27c', { sh: 14 }), cut(ell(800, 1e3, 100), '#ffe9ba', { sh: 10 })],
    h = cut(strip(1100, 130, 37), '#6b4a68', { sh: 18 }),
    g = cut(wave(1330, 12, 15), '#b9794f', { sh: 22 }),
    g2 = cut(wave(1560, 18, 19), '#8e5541', { sh: 24 }),
    g3 = cut(wave(1760, 16, 21), '#4d2d3a', { sh: 24 });
  const path = cut(
    spl([
      [500, 1420],
      [560, 1420],
      [560, 1500],
      [640, 1600],
      [600, 1760],
      [640, 1980],
      [330, 1980],
      [390, 1760],
      [440, 1600],
      [470, 1500],
    ]),
    '#e3b07a',
    { sh: 8 },
  );
  const wall = cut(
      seg([
        [236, 1430],
        [232, 1078],
        [800, 1066],
        [806, 1430],
      ]),
      '#cf8f62',
      { sh: 26, rim: 4 },
    ),
    side = cut(
      seg([
        [804, 1430],
        [800, 1068],
        [930, 1110],
        [934, 1420],
      ]),
      '#93573f',
      { sh: 16, rim: 3 },
    ),
    roof = cut(
      seg([
        [206, 1086],
        [210, 1052],
        [826, 1036],
        [828, 1070],
      ]),
      '#7a4a38',
      { sh: 16 },
    ),
    beams = [0, 1, 2, 3, 4, 5].map((i) => cut(ell(280 + i * 96, 1104 - i * 1.6, 13), '#5b3430', { sh: 8, rim: 2 }));
  const dr = cut(
      seg([
        [470, 1430],
        [466, 1190],
        [600, 1186],
        [604, 1430],
      ]),
      '#2a1826',
      { sh: 0, rim: 2 },
    ),
    leaf = cut(
      seg([
        [470, 1430],
        [466, 1190],
        [540, 1212],
        [542, 1446],
      ]),
      '#8a5638',
      {
        sh: 18,
        deco: (q) => {
          q.strokeStyle = 'rgba(40,15,10,.5)';
          q.lineWidth = 4;
          for (const u of [490, 512]) q.strokeRect(u, 1150, 0.1, 330);
        },
      },
    ),
    win = cut(
      seg([
        [672, 1246],
        [670, 1180],
        [732, 1178],
        [734, 1244],
      ]),
      '#ffd48a',
      { sh: 0, rim: 2 },
    ),
    glow = cut(
      seg([
        [546, 1430],
        [546, 1222],
        [598, 1190],
        [602, 1430],
      ]),
      '#f3b468',
      { sh: 0, rim: 0 },
    ),
    P1 = palm(150, 1440, 330, 1.7),
    P2 = palm(1e3, 1420, 250, 1.3);
  return (x, t, d) => {
    const p = ease(t / d),
      L = (k, f) => {
        x.save();
        cam(x, 1 + (0.02 + 0.22 * p) * k, 540, 1330);
        f();
        x.restore();
      };
    L(0.2, () => {
      drawSky(x, S0, t);
      sun.forEach((q) => put(x, q, 0, 14 * p));
    });
    L(0.45, () => put(x, h));
    L(0.8, () => {
      P2.forEach((q, i) => put(x, q, 0, 0, i ? Math.sin(t * 0.9 + i) * 0.012 : 0));
    });
    L(1, () => {
      put(x, g);
      put(x, side);
      put(x, wall);
      put(x, roof);
      beams.forEach((q) => put(x, q));
      put(x, dr);
      put(x, glow);
      put(x, leaf);
      put(x, win);
      put(x, path);
    });
    L(1.15, () => {
      P1.forEach((q, i) => put(x, q, 0, 0, i ? Math.sin(t * 1.1 + i) * 0.014 : 0));
      put(x, g2, 0, 90);
      put(x, g3);
    });
  };
};
function room(c0, c1, fy = 1330) {
  const w = cut(
      seg(
        [
          [-120, -120],
          [1200, -120],
          [1200, H],
          [-120, H],
        ],
        60,
      ),
      c0,
      { sh: 0 },
    ),
    pl = [0, 1, 2, 3].map((i) => cut(wave(330 + i * 250, 22, 80 + i), mix(c0, c1, (i + 1) / 4), { sh: 14, sa: 0.28, rim: 2 })),
    f = cut(wave(fy, 8, 33), '#a86c48', { sh: 20 }),
    f2 = cut(wave(fy + 230, 14, 35), '#7f4b3b', { sh: 20 }),
    f3 = cut(wave(fy + 430, 14, 36), '#4e2d34', { sh: 22 });
  return (x) => {
    put(x, w);
    pl.forEach((p) => put(x, p));
    put(x, f);
    put(x, f2);
    return () => put(x, f3);
  };
}
const grain = () => {
  const R = room('#2a1a30', '#7a4448'),
    sack = [
      cut(
        spl([
          [110, 1560],
          [84, 1400],
          [130, 1240],
          [190, 1190],
          [330, 1190],
          [392, 1250],
          [430, 1400],
          [404, 1560],
          [260, 1584],
        ]),
        '#c9a06a',
        {
          sh: 22,
          rim: 3,
          deco: (q) => {
            q.strokeStyle = 'rgba(95,55,30,.45)';
            q.lineWidth = 5;
            for (const [a, b] of [
              [170, 1300],
              [250, 1260],
              [330, 1310],
            ]) {
              q.beginPath();
              q.moveTo(a, b);
              q.quadraticCurveTo(a - 16, b + 130, a + 10, b + 250);
              q.stroke();
            }
          },
        },
      ),
      cut(ell(260, 1196, 104, 30), '#e9c377', {
        sh: 12,
        deco: (q) => {
          const r = rng(4);
          q.fillStyle = 'rgba(150,95,40,.65)';
          for (let i = 0; i < 70; i++) {
            q.beginPath();
            q.ellipse(160 + r() * 200, 1172 + r() * 48, 8, 3.4, r() * 3, 0, TAU);
            q.fill();
          }
        },
      }),
    ];
  const ears = [-0.42, -0.16, 0.1, 0.36].map((a, i) => {
    const L = [
      cut(
        seg([
          [258, 1190],
          [262, 1190],
          [264, 960],
          [256, 960],
        ]),
        '#c99a4c',
        { sh: 6, rim: 1 },
      ),
    ];
    for (let j = 0; j < 7; j++)
      for (const s of [-1, 1])
        L.push(
          cut(
            spl([
              [260, 1e3 - j * 17],
              [260 + s * 20, 984 - j * 17],
              [260 + s * 12, 962 - j * 17],
              [260, 978 - j * 17],
            ]),
            j % 2 ? '#e6bb62' : '#f3cf82',
            { sh: 4, rim: 1 },
          ),
        );
    return [a, L];
  });
  const ST = '#8d8088',
    base = cut(
      spl([
        [486, 1640],
        [470, 1580],
        [520, 1540],
        [720, 1524],
        [920, 1540],
        [968, 1580],
        [952, 1640],
        [720, 1668],
      ]),
      '#6b5f6d',
      { sh: 22, rim: 3 },
    ),
    flour = [0, 1, 2].map((i) => cut(ell(720, 1640 + i * 4, 300 - i * 52, 46 - i * 9), ['#d9bf95', '#ecd8b4', '#faeccf'][i], { sh: 10 })),
    top = cut(
      spl([
        [530, 1540],
        [522, 1486],
        [720, 1460],
        [918, 1486],
        [910, 1540],
        [720, 1566],
      ]),
      ST,
      { sh: 18, rim: 3 },
    ),
    face = cut(ell(720, 1486, 196, 42), '#a89ba0', { sh: 4, rim: 3 }),
    eye = cut(ell(720, 1484, 34, 10), '#33222e', { sh: 0 }),
    hnd = cut(
      seg([
        [-10, 0],
        [-8, -104],
        [8, -104],
        [10, 0],
      ]),
      '#8a5638',
      { sh: 12 },
    ),
    dots = [0, 1, 2, 3, 4, 5].map((i) => cut(ell(0, 0, 22, 5), '#7f7280', { sh: 0, rim: 1 }));
  const bowl = potPieces(200, 1700, 0.8);
  return (x, t, d) => {
    const a = STORY.P[7].a - STORY.shots.find((s) => s.n === 'grain').a,
      pan = ease((t - a + 0.4) / 1.2);
    x.save();
    cam(x, 1.06 + 0.08 * pan, lerp(300, 760, pan), 1450, lerp(120, -60, pan));
    const fr = R(x);
    ears.forEach(([r, L]) => {
      x.save();
      x.translate(260, 1196);
      x.rotate(r + Math.sin(t * 0.8 + r * 5) * 0.015);
      x.translate(-260, -1196);
      L.forEach((p) => put(x, p));
      x.restore();
    });
    sack.forEach((p) => put(x, p));
    const g = ease((t - a) / 2.6);
    flour.forEach((p, i) => {
      x.save();
      x.translate(720, 1650);
      x.scale(0.92 + 0.24 * g, 0.8 + 0.75 * g);
      x.translate(-720, -1650);
      if (g > i * 0.2) put(x, p);
      x.restore();
    });
    put(x, base);
    put(x, top);
    put(x, face);
    const w = Math.max(0, t - a + 0.3) * 2.1;
    dots.forEach((p, i) => {
      const q = w + (i * TAU) / 6;
      put(x, p, 720 + Math.cos(q) * 140 - p.cx + 0, 1486 + Math.sin(q) * 29, 0);
    });
    put(x, eye);
    x.save();
    x.translate(720 + Math.cos(w) * 158, 1486 + Math.sin(w) * 33);
    put(x, hnd);
    x.restore();
    fr();
    x.restore();
  };
};
const steam = (n, seed) => {
  const r = rng(seed),
    A = [];
  for (let i = 0; i < n; i++) {
    A.push([
      cut(
        spl([
          [0, 0],
          [20, -50],
          [-8, -110],
          [14, -176],
          [24, -172],
          [8, -106],
          [38, -52],
          [16, 4],
        ]),
        '#f1e4cf',
        { sh: 6, sa: 0.25, rim: 0 },
      ),
      r(),
      r(),
    ]);
  }
  return (x, a, b, w, t, k = 0.5) =>
    A.forEach(([p, u, v], i) => {
      const q = (t * 0.2 + u) % 1;
      put(x, p, a + (v * 2 - 1) * w - p.cx, b - q * 230 - p.cy - 60, Math.sin(t + i) * 0.12, 0.7 + q * 0.6, k * Math.sin(q * Math.PI));
    });
};
const flame = (t, a, b, s, F) => (x) =>
  F.forEach((p, i) => {
    x.save();
    x.translate(a + ((i % 3) - 1) * 62 * s, b);
    x.scale(s * (0.9 + 0.1 * Math.sin(t * 5 + i * 2)), s * (0.82 + 0.2 * Math.sin(t * 6.3 + i * 1.7)));
    x.rotate(Math.sin(t * 3 + i) * 0.05);
    put(x, p);
    x.restore();
  });
const mkFlames = () =>
  ['#c9482f', '#d9582f', '#c9482f', '#f08a3a', '#f5a144', '#f08a3a', '#ffd070', '#ffe08e', '#ffd070'].map((c, i) => {
    const k = 1 - ((i / 3) | 0) * 0.27;
    return cut(
      spl([
        [-46 * k, 0],
        [-54 * k, -46 * k],
        [-14 * k, -88 * k],
        [4 * k, -150 * k],
        [28 * k, -90 * k],
        [54 * k, -44 * k],
        [44 * k, 0],
      ]),
      c,
      { sh: 8, sa: 0.3, rim: 1 },
    );
  });
const pot = () => {
  const R = room('#21182e', '#6d3a42'),
    P = potPieces(400, 1420, 1.2),
    F = mkFlames(),
    st = steam(6, 5),
    stones = [
      [220, 1610, 86, 74],
      [590, 1612, 88, 72],
      [402, 1668, 92, 64],
    ].map(([a, b, w, h], i) =>
      cut(
        spl([
          [a - w, b + h * 0.7],
          [a - w * 0.8, b - h * 0.5],
          [a - w * 0.1, b - h],
          [a + w * 0.7, b - h * 0.6],
          [a + w, b + h * 0.6],
          [a, b + h * 0.9],
        ]),
        ['#6d6273', '#8d7f8a', '#7d7080'][i],
        { sh: 16, rim: 3 },
      ),
    );
  const ov = [
      cut(
        spl([
          [790, 1640],
          [800, 1380],
          [860, 1220],
          [980, 1176],
          [1110, 1220],
          [1170, 1380],
          [1180, 1640],
          [980, 1670],
        ]),
        '#b3694a',
        {
          sh: 26,
          rim: 4,
          deco: (q) => {
            q.fillStyle = 'rgba(30,5,20,.28)';
            q.beginPath();
            q.ellipse(1130, 1440, 110, 260, 0, 0, TAU);
            q.fill();
          },
        },
      ),
      cut(ell(980, 1210, 118, 30), '#3a1c20', { sh: 0, rim: 3 }),
      cut(ell(980, 1214, 92, 20), '#f08a3a', { sh: 0, rim: 0 }),
      cut(
        spl([
          [906, 1640],
          [910, 1560],
          [980, 1520],
          [1050, 1560],
          [1054, 1640],
        ]),
        '#2c1520',
        { sh: 0, rim: 3 },
      ),
    ],
    F2 = mkFlames();
  const br = [
    [884, 1700],
    [1e3, 1712],
    [944, 1690],
  ].map(([a, b], i) =>
    cut(ell(a, b, 84, 24), ['#e2ad68', '#d99c55', '#f0c488'][i], {
      sh: 12,
      deco: (q) => {
        q.fillStyle = 'rgba(140,70,25,.4)';
        const r = rng(i + 2);
        for (let k = 0; k < 9; k++) {
          q.beginPath();
          q.ellipse(a - 60 + r() * 120, b - 12 + r() * 24, 8, 3, 0, 0, TAU);
          q.fill();
        }
      },
    }),
  );
  return (x, t, d) => {
    const a = STORY.P[10].a - STORY.shots.find((s) => s.n === 'pot').a,
      pan = ease((t - a + 0.2) / 2.4);
    x.save();
    cam(x, 1.05 + 0.06 * ease(t / d), 540, 1450, lerp(110, -150, pan));
    const fr = R(x);
    const gl = x.createRadialGradient(400, 1600, 0, 400, 1600, 520);
    gl.addColorStop(0, `rgba(255,160,80,${0.34 + 0.05 * Math.sin(t * 5)})`);
    gl.addColorStop(1, 'rgba(255,140,70,0)');
    x.fillStyle = gl;
    x.fillRect(-200, 1e3, 1500, 900);
    put(x, stones[0]);
    put(x, stones[1]);
    flame(t, 400, 1660, 1, F)(x);
    P.body.forEach((p) => put(x, p));
    put(x, P.mouth);
    put(x, stones[2], 0, 26);
    st(x, 400, 1240, 80, t, 0.6);
    put(x, ov[0]);
    put(x, ov[1]);
    put(x, ov[2]);
    put(x, ov[3]);
    flame(t + 3, 980, 1636, 0.62, F2)(x);
    br.forEach((p) => put(x, p));
    fr();
    x.restore();
  };
};
const door = () => {
  const R = [
    cut(
      seg(
        [
          [-120, -120],
          [1200, -120],
          [1200, H],
          [-120, H],
        ],
        60,
      ),
      '#24182c',
      { sh: 0 },
    ),
    cut(
      seg(
        [
          [-120, 120],
          [1200, 110],
          [1200, H],
          [-120, H],
        ],
        60,
      ),
      '#33202f',
      { sh: 16 },
    ),
    cut(
      seg(
        [
          [-120, 420],
          [1200, 440],
          [1200, H],
          [-120, H],
        ],
        60,
      ),
      '#4a2b36',
      { sh: 16 },
    ),
  ];
  const out0 = cut(
      seg([
        [300, 1450],
        [300, 860],
        [780, 860],
        [780, 1450],
      ]),
      '#f6cf8e',
      { sh: 0 },
    ),
    sk = [
      ['#efb878', 980],
      ['#e79a68', 1060],
    ].map(([c, y], i) =>
      cut(
        seg([
          [300, y],
          [780, y - 14],
          [780, 1450],
          [300, 1450],
        ]),
        c,
        { sh: 8 },
      ),
    ),
    hl = cut(seg([...ridge(300, 770, 1180, 80, 9), [780, 1450], [300, 1450]]), '#8d5a66', { sh: 10 }),
    gr = cut(
      seg([
        [300, 1250],
        [780, 1236],
        [780, 1450],
        [300, 1450],
      ]),
      '#c98f5f',
      { sh: 10 },
    ),
    pm = palm(700, 1262, 170, 1);
  const fr = [
      cut(
        seg([
          [246, 1470],
          [250, 850],
          [306, 850],
          [306, 1470],
        ]),
        '#8a5638',
        { sh: 18 },
      ),
      cut(
        seg([
          [774, 1470],
          [774, 850],
          [830, 850],
          [834, 1470],
        ]),
        '#7a4a34',
        { sh: 18 },
      ),
      cut(
        seg([
          [226, 866],
          [230, 800],
          [850, 794],
          [854, 862],
        ]),
        '#9c6440',
        { sh: 20 },
      ),
    ],
    leaf = cut(
      seg([
        [834, 1476],
        [834, 860],
        [1010, 810],
        [1014, 1560],
      ]),
      '#6b4030',
      {
        sh: 20,
        deco: (q) => {
          q.strokeStyle = 'rgba(20,5,10,.5)';
          q.lineWidth = 5;
          for (const u of [880, 930, 975]) {
            q.beginPath();
            q.moveTo(u, 780);
            q.lineTo(u, 1580);
            q.stroke();
          }
        },
      },
    );
  const fl = cut(wave(1466, 5, 41), '#96603f', { sh: 16 }),
    lt = cut(
      seg([
        [306, 1470],
        [776, 1470],
        [930, 1930],
        [60, 1930],
      ]),
      '#dca267',
      { sh: 0, rim: 0 },
    ),
    fg = cut(wave(1850, 12, 44), '#3a222c', { sh: 20 });
  const sole = (c, c2) => [
      cut(
        spl([
          [-30, 64],
          [-36, 16],
          [-28, -40],
          [-10, -68],
          [16, -66],
          [30, -34],
          [28, 20],
          [22, 64],
          [-4, 76],
        ]),
        c,
        { sh: 10, rim: 2 },
      ),
      cut(
        spl([
          [-32, -6],
          [-4, -34],
          [28, -8],
          [26, 4],
          [-4, -20],
          [-30, 8],
        ]),
        c2,
        { sh: 6, rim: 1 },
      ),
      cut(
        spl([
          [-8, -58],
          [4, -58],
          [2, -24],
          [-6, -24],
        ]),
        c2,
        { sh: 4, rim: 1 },
      ),
    ],
    K = [sole('#8a5236', '#4b2a28'), sole('#b57d4b', '#6b3b2c'), sole('#5f3a35', '#c08a55'), sole('#a3643f', '#3d2328')];
  const A = [],
    r = rng(12);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5 + (i % 2); j++) {
      const y = 1530 + i * 84;
      A.push([
        540 + (j - (4 + (i % 2)) / 2) * (112 + i * 16) + (r() - 0.5) * 20,
        y + (r() - 0.5) * 14,
        0.52 + i * 0.11,
        (r() - 0.5) * 0.22,
        (r() * 4) | 0,
      ]);
    }
  A.sort((a, b) => r() - 0.5);
  const N = A.length;
  return (x, t, d) => {
    const b = STORY.P[12].a - STORY.shots.find((s) => s.n === 'door').a;
    x.save();
    cam(x, 1.02 + 0.07 * ease(t / d), 540, 1300);
    R.forEach((p) => put(x, p));
    put(x, out0);
    sk.forEach((p) => put(x, p));
    put(x, hl);
    put(x, gr);
    pm.forEach((p) => put(x, p));
    put(x, fl);
    x.globalAlpha = 0.55;
    put(x, lt, 0, 0, 0, 1, 0.55);
    fr.forEach((p) => put(x, p));
    put(x, leaf);
    const vis = A.map((s, i) => [s, (t - b * 0.55 - (i * (d - b * 0.55 - 1.6)) / N) / 0.45])
      .filter((v) => v[1] > 0)
      .sort((p, q) => p[0][1] - q[0][1]);
    for (const [[a, y, s, ro, k], q] of vis) {
      const e = out(q);
      for (const sd of [-1, 1]) {
        x.save();
        x.translate(a + sd * 30 * s * 1.25, y + (1 - e) * 40);
        x.scale(s * (sd < 0 ? -1 : 1), s * 0.82);
        x.rotate(ro * sd + 0.06);
        K[k].forEach((p) => put(x, p, 0, 0, 0, 1, cl(q * 2)));
        x.restore();
      }
    }
    put(x, fg);
    x.restore();
  };
};
const spread = () => {
  const M = [
    cut(
      seg(
        [
          [-120, -120],
          [1200, -120],
          [1200, H + 100],
          [-120, H + 100],
        ],
        60,
      ),
      '#241a2c',
      { sh: 0 },
    ),
    cut(ell(540, 1330, 560, 560), '#5b2f36', { sh: 26, rim: 4 }),
    cut(ell(540, 1330, 505, 505), '#7d4238', { sh: 14, rim: 3 }),
    cut(ell(540, 1330, 380, 380), '#93523f', { sh: 10, rim: 2 }),
  ];
  const bread = (R, c) =>
    cut(ell(0, 0, R), c, {
      sh: 10,
      deco: (q) => {
        const r = rng(R | 0);
        q.fillStyle = 'rgba(140,70,25,.42)';
        for (let k = 0; k < 14; k++) {
          q.beginPath();
          q.ellipse((r() * 2 - 1) * R * 0.8, (r() * 2 - 1) * R * 0.8, R * 0.09, R * 0.06, r() * 3, 0, TAU);
          q.fill();
        }
      },
    });
  const dish = (k) => [
    cut(ell(0, 0, 104), '#c98f5f', { sh: 18, rim: 4 }),
    cut(ell(0, 0, 84), '#8a5140', { sh: 4, rim: 2 }),
    cut(
      spl([
        [-60, -6],
        [-40, -50],
        [10, -58],
        [54, -30],
        [58, 20],
        [20, 56],
        [-34, 48],
      ]),
      ['#e9bd7c', '#dfae6a', '#f0c98c'][k % 3],
      { sh: 8 },
    ),
    cut(
      spl([
        [-18, -24],
        [14, -34],
        [34, -8],
        [12, 16],
        [-22, 8],
      ]),
      '#7c3b2c',
      { sh: 6 },
    ),
    cut(
      spl([
        [-6, 14],
        [20, 12],
        [24, 34],
        [0, 38],
      ]),
      '#93493a',
      { sh: 5 },
    ),
    cut(
      spl([
        [-46, 2],
        [-28, -4],
        [-24, 18],
        [-42, 22],
      ]),
      '#93493a',
      { sh: 5 },
    ),
  ];
  const D = [0, 1, 2, 3, 4, 5, 6, 7].map(dish),
    pt = [
      cut(ell(540, 1330, 178), '#8c4a38', { sh: 26, rim: 4 }),
      cut(ell(540, 1330, 150), '#b0654a', { sh: 6, rim: 3 }),
      cut(ell(540, 1330, 128), '#5a2c26', { sh: 0, rim: 2 }),
    ],
    stew = [0, 1, 2, 3, 4, 5, 6].map((i) =>
      cut(
        spl([
          [-26, -16],
          [10, -26],
          [32, -2],
          [12, 24],
          [-24, 16],
        ]),
        ['#a9563c', '#8c3f30', '#c77a4b'][i % 3],
        { sh: 6 },
      ),
    ),
    cov = cut(
      spl([
        [-190, -40],
        [-120, -160],
        [30, -186],
        [170, -110],
        [196, 40],
        [110, 170],
        [-50, 184],
        [-180, 96],
      ]),
      '#d8b98a',
      {
        sh: 22,
        rim: 3,
        deco: (q) => {
          q.strokeStyle = '#a24a43';
          q.lineWidth = 9;
          for (const u of [-90, 0, 90]) {
            q.beginPath();
            q.moveTo(u - 40, -200);
            q.lineTo(u + 30, 200);
            q.stroke();
          }
        },
      },
    ),
    st = steam(5, 9),
    lf = [bread(82, '#e2ad68'), bread(78, '#efc287')],
    half = [
      cut(
        [
          ...spl(
            [
              [-80, 0],
              [-60, -54],
              [0, -80],
              [60, -54],
              [80, 0],
            ],
            false,
          ),
          ...seg([
            [80, 0],
            [40, 8],
            [0, -4],
            [-40, 8],
            [-80, 0],
          ]),
        ],
        '#efc287',
        { sh: 10 },
      ),
      cut(
        [
          ...spl(
            [
              [-80, 0],
              [-60, 54],
              [0, 80],
              [60, 54],
              [80, 0],
            ],
            false,
          ),
          ...seg([
            [80, 0],
            [40, 10],
            [0, -2],
            [-40, 10],
            [-80, 0],
          ]),
        ],
        '#e2ad68',
        { sh: 10 },
      ),
    ];
  return (x, t, d, T) => {
    const p1 = STORY.P[15].a - STORY.shots.find((s) => s.n === 'spread').a,
      p2 = STORY.P[16].a - STORY.shots.find((s) => s.n === 'spread').a;
    x.save();
    cam(x, 1.03 + 0.05 * ease(t / d), 540, 1330);
    M.forEach((p) => put(x, p));
    const at = [0.9, 2, 3.1, 4.6, 6, 7.2, 8.4, 9.6];
    const sc = (d - 1.5) / 10.2;
    D.forEach((ds, i) => {
      const q2 = (t - at[i] * sc) / 0.6;
      if (q2 <= 0) return;
      const e = out(q2),
        a = -Math.PI / 2 + ([0, 4, 2, 6, 1, 5, 3, 7][i] * TAU) / 8 + TAU / 16,
        R = lerp(210, 356, e);
      x.save();
      x.translate(540 + Math.cos(a) * R, 1330 + Math.sin(a) * R);
      x.rotate(a * 0.7);
      const s = 0.62 + 0.38 * e;
      x.scale(s * 1.02, s * 1.02);
      ds.forEach((p) => put(x, p, 0, 0, 0, 1, cl(q2 * 2.2)));
      x.restore();
    });
    pt.forEach((p) => put(x, p));
    stew.forEach((p, i) => {
      const a = i * 0.9 + 0.3,
        R = i ? 74 : 0;
      put(x, p, 540 + Math.cos(a) * R - 0, 1330 + Math.sin(a) * R + Math.sin(t * 1.2 + i) * 3, a + Math.sin(t * 0.7 + i) * 0.06);
    });
    const cv0 = ease((t - p1 - 0.5) / 0.7) * (1 - ease((t - p2 - 0.1) / 0.7));
    if (cv0 > 0) put(x, cov, lerp(1e3, 540, cv0), lerp(1180, 1330, cv0), lerp(0.5, 0, cv0), 1, cl(cv0 * 3));
    else st(x, 540, 1330, 70, t, 0.42);
    const q = ease((t - 0.5) / 0.6),
      o = 1 - ease((t - 3.2) / 0.8);
    if (o > 0) {
      x.globalAlpha = o;
      half.forEach((p, i) => put(x, p, 300 + (i ? 6 : -6) * q * 2, 1010 + (i ? 1 : -1) * q * 16, (i ? -1 : 1) * q * 0.1, 1, o));
    }
    x.restore();
  };
};
const rest = () => {
  const S0 = skyL(SKYE, 900, 1200),
    R = room('#2a1a30', '#7a4448'),
    wn = [
      cut(
        seg([
          [640, 1210],
          [640, 860],
          [900, 860],
          [900, 1210],
        ]),
        '#2b3a63',
        { sh: 0 },
      ),
      cut(
        seg([
          [640, 1e3],
          [900, 990],
          [900, 1210],
          [640, 1210],
        ]),
        '#8a4f70',
        { sh: 6 },
      ),
      cut(
        seg([
          [640, 1090],
          [900, 1080],
          [900, 1210],
          [640, 1210],
        ]),
        '#e58d62',
        { sh: 6 },
      ),
      cut(seg([...ridge(640, 890, 1170, 50, 3), [900, 1210], [640, 1210]]), '#4a2f4f', { sh: 6 }),
    ],
    wf = [
      cut(
        seg([
          [610, 1240],
          [610, 830],
          [646, 830],
          [646, 1240],
        ]),
        '#9c6440',
        { sh: 14 },
      ),
      cut(
        seg([
          [894, 1240],
          [894, 830],
          [930, 830],
          [930, 1240],
        ]),
        '#8a5638',
        { sh: 14 },
      ),
      cut(
        seg([
          [600, 866],
          [600, 826],
          [940, 822],
          [940, 862],
        ]),
        '#a86e47',
        { sh: 14 },
      ),
      cut(
        seg([
          [590, 1246],
          [590, 1206],
          [950, 1202],
          [950, 1242],
        ]),
        '#a86e47',
        { sh: 16 },
      ),
    ];
  const P = potPieces(380, 1500, 1.1),
    cl2 = cut(
      spl([
        [200, 1370],
        [230, 1310],
        [380, 1282],
        [530, 1310],
        [566, 1376],
        [540, 1450],
        [500, 1396],
        [450, 1470],
        [390, 1400],
        [320, 1476],
        [270, 1398],
        [222, 1452],
      ]),
      '#e2c493',
      {
        sh: 18,
        rim: 3,
        deco: (q) => {
          q.strokeStyle = '#a24a43';
          q.lineWidth = 8;
          for (const u of [270, 350, 430, 510]) {
            q.beginPath();
            q.moveTo(u, 1270);
            q.quadraticCurveTo(u - 14, 1380, u - 6, 1490);
            q.stroke();
          }
        },
      },
    ),
    br = [0, 1, 2, 3].map((i) =>
      cut(ell(780 + (i % 2) * 12, 1660 - i * 26, 128 - i * 5, 34), ['#d99c55', '#efc287', '#e2ad68', '#f5cf98'][i], { sh: 12 }),
    ),
    tie = [
      cut(
        spl([
          [690, 1530],
          [700, 1470],
          [780, 1436],
          [870, 1464],
          [886, 1534],
          [786, 1556],
        ]),
        '#8f3f44',
        { sh: 16, rim: 3 },
      ),
      cut(
        spl([
          [780, 1446],
          [736, 1392],
          [770, 1398],
          [788, 1430],
          [812, 1390],
          [844, 1396],
          [800, 1448],
        ]),
        '#b55a55',
        { sh: 10, rim: 2 },
      ),
    ],
    mat = cut(
      spl([
        [90, 1650],
        [540, 1610],
        [1e3, 1650],
        [1010, 1730],
        [540, 1770],
        [80, 1730],
      ]),
      '#7d3b3c',
      { sh: 16, rim: 4 },
    ),
    st = steam(5, 15);
  return (x, t, d) => {
    x.save();
    cam(x, 1.12 - 0.08 * ease(t / d), 540, 1480);
    const f = R(x);
    wn.forEach((p) => put(x, p));
    wf.forEach((p) => put(x, p));
    put(x, mat);
    P.body.forEach((p) => put(x, p));
    st(x, 380, 1330, 80, t, 0.5);
    put(x, cl2);
    br.forEach((p) => put(x, p));
    tie.forEach((p) => put(x, p, 0, 26));
    f();
    x.restore();
  };
};
const SCENES = { dig, days, strike, house, grain, pot, door, spread, rest };
