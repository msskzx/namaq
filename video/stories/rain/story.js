const DK = '#1c3157',
  AU = '#a03a1e',
  L = { ink: DK, au: AU };
const STORY = {
  title: ['سحابة', 'مثل الترس'],
  ts: 170,
  sub: 'صحيح البخاري ١٠١٣',
  ref: 'صحيح البخاري ١٠١٣',
  isnad: 1,
  tink: DK,
  tau: AU,
  hold: 1.2,
  fps: 15,
  flat: 1,
  colors: { ink: '#fbf3e0', gold: '#f8cf7e' },
  pages: {
    0: { s: 66, d: 4.4, ...L },
    2: { d: 5.4, ...L },
    3: { d: 5, ...L },
    4: { d: 4.6, ...L },
    5: { d: 3.8, ...L },
    6: { d: 4.8, ...L },
    7: { d: 6, ...L },
    8: { d: 5.2 },
    10: { d: 5 },
    11: { d: 5.2 },
    12: { d: 5.4 },
    13: { d: 5, ...L },
    14: { d: 4.6, ...L },
  },
  shots: [
    { n: 'dry', shade: 0 },
    { n: 'door', from: [1, -0.3], fade: 0.6, shade: 0 },
    { n: 'road', from: [2, -0.3], fade: 0.6, shade: 0 },
    { n: 'sky', from: [3, -0.3], fade: 0.6, shade: 0 },
    { n: 'six', from: [8, -0.4], fade: 0.9, shade: 0 },
    { n: 'open', from: [9, -0.3], fade: 0.6, shade: 0 },
    { n: 'flood', from: [10, -0.3], fade: 0.6, shade: 0 },
    { n: 'part', from: [11, -0.3], fade: 0.7, shade: 0 },
    { n: 'sun', from: [13, -0.4], fade: 1, shade: 0 },
  ],
};
const { HORIZON: HZ, LUMPS, LUMP, ISLAND, TREES, GREEN_TREES } = LIVE.rain;
const bed = (k) => {
  const flat = LIVE.rain.bed(k);
  return flat.flatMap((x, i) => (i % 2 ? [] : [[x, flat[i + 1]]]));
};
const SAL = ridge(-160, 1240, HZ - 10, 215, 23, 30),
  SAL2 = ridge(-200, 1300, HZ - 10, 120, 41, 34);
function sal(w, g) {
  const c = m3(m3([0.34, 0.5, 0.62], [0.72, 0.32, 0.4], w), [0.62, 0.62, 0.28], g * 0.7),
    l = m3(m3([0.08, 0.42, 0.42], [0.5, 0.22, 0.26], w), [0.34, 0.66, 0.2], g * 0.7);
  f([...SAL2.map(([x, y]) => [x, y - 30]), [1300, HZ + 30], [-200, HZ + 30]], m3([0.18, 0.3, 0.36], [0.5, 0.12, 0.2], w));
  f([...SAL, [1240, HZ + 30], [-160, HZ + 30]], c);
  const r = rng(6);
  for (let i = 1; i < SAL.length - 2; i++) {
    const [a, b] = SAL[i],
      [a2, b2] = SAL[i + 1],
      h = (HZ - b) * (0.45 + r() * 0.5);
    if (b2 > b)
      f(
        [
          [a, b],
          [a2, b2],
          [a2 + h * 0.5, b2 + h * 0.9],
          [a + h * 0.34, b + h],
        ],
        l,
        0.95,
      );
    else if (r() < 0.5)
      f(
        [
          [a, b],
          [a2, b2],
          [a2 - h * 0.1, b2 + h * 0.7],
          [a - h * 0.35, b + h * 0.8],
        ],
        m3(c, [0.95, 0.4, 0.6], 0.4),
        0.8,
      );
  }
}
const CELLS = (() => {
  const r = rng(12),
    N = 15,
    M = 13,
    pt = [],
    o = [];
  for (let j = 0; j <= M; j++) {
    pt.push([]);
    for (let i = 0; i <= N; i++) {
      const u = j / M,
        y = HZ + 18 + Math.pow(u, 1.75) * 760 + (r() - 0.5) * 70 * u,
        k = lerp(0.42, 2.3, Math.pow(u, 1.3));
      pt[j].push([540 + (i + (r() - 0.5) * 0.8 - N / 2) * 150 * k, y]);
    }
  }
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      let P = [pt[j][i], pt[j][i + 1], pt[j + 1][i + 1], pt[j + 1][i]];
      if (r() < 0.4) {
        const q = r() < 0.5;
        const a = q ? [P[0], P[1], P[2]] : [P[1], P[2], P[3]],
          b = q ? [P[0], P[2], P[3]] : [P[0], P[1], P[3]];
        o.push([a, r()], [b, r()]);
      } else o.push([P, r()]);
    }
  return o.map(([P, s]) => {
    const cx = P.reduce((a, p) => a + p[0], 0) / P.length,
      cy = P.reduce((a, p) => a + p[1], 0) / P.length,
      k = 0.93;
    const Q = [];
    P.forEach((p, i) => {
      const n = P[(i + 1) % P.length];
      for (const u of [0.12, 0.5, 0.88]) {
        const jx = (u === 0.5 ? (r() - 0.5) * 0.16 : 0) * (n[1] - p[1]),
          jy = (u === 0.5 ? (r() - 0.5) * 0.16 : 0) * (n[0] - p[0]);
        Q.push([cx + (lerp(p[0], n[0], u) + jx - cx) * k, cy + (lerp(p[1], n[1], u) + jy - cy) * k]);
      }
    });
    return [Q, s];
  });
})();
function ground(crack, wet, g) {
  const lo = m3(m3([0.1, 0.62, 0.42], [0.55, 0.42, 0.42], wet), [0.5, 0.85, 0.12], g),
    hi = m3(m3([0, 0.5, 0.24], [0.34, 0.3, 0.3], wet), [0.3, 0.8, 0.06], g);
  f(
    [
      [-200, HZ],
      [200, HZ - 6],
      [600, HZ + 4],
      [1300, HZ - 3],
      [1300, H + 300],
      [-200, H + 300],
    ],
    vg(HZ, H, [hi, lo]),
  );
  if (crack > 0) {
    f(
      [
        [-200, HZ + 22],
        [1300, HZ + 22],
        [1300, H + 300],
        [-200, H + 300],
      ],
      [0.5, 0.66, 0.72],
      crack * 0.8,
    );
    for (const [Q, s] of CELLS) f(Q, m3(hi, lo, 0.15 + s * 0.7), crack);
  }
}
const wadi = () => {
  f(bed(1), [0.34, 0.6, 0.56], 0.9);
  f(bed(0.8), [0.18, 0.5, 0.42], 0.9);
};
function shrub(a, b, s, leaf, seed) {
  const r = rng(seed),
    T = [0.72, 0.5, 0.6],
    tips = [];
  const br = (x, y, q, l, w, n) => {
    const X = x + Math.cos(q) * l,
      Y = y + Math.sin(q) * l;
    line(
      [
        [x, y],
        [(x + X) / 2 + (r() - 0.5) * l * 0.2, (y + Y) / 2],
        [X, Y],
      ],
      w,
      T,
    );
    if (n) for (const d of [-1, 1]) br(X, Y, q + d * (0.3 + r() * 0.45), l * (0.6 + r() * 0.2), w * 0.62, n - 1);
    else tips.push([X, Y]);
  };
  br(a, b, -1.6, 78 * s, 13 * s, 4);
  if (leaf > 0)
    tips.forEach(([x, y], i) =>
      disc(
        x,
        y,
        (20 + (i % 3) * 8) * s * leaf,
        (13 + (i % 2) * 6) * s * leaf,
        [
          [0.72, 0.9, 0.05],
          [0.5, 0.92, 0.05],
          [0.85, 0.7, 0.1],
        ][i % 3],
      ),
    );
}
const hot = () =>
  full(
    vg(0, HZ, [
      [0.05, 0.12, 0.02],
      [0.02, 0.22, 0.04],
      [0, 0.42, 0.14],
      [0, 0.6, 0.34],
    ]),
  );
const sunD = (a, b, R) => {
  disc(a, b, R * 1.5, R * 1.5, [0, 0.62, 0.2]);
  disc(a, b, R * 1.22, R * 1.22, [0, 0.8, 0.24]);
  disc(a, b, R, R, [0, 0.2, 0]);
};
const grey = () =>
  full(
    vg(0, HZ, [
      [0.95, 0.05, 0.2],
      [0.88, 0.05, 0.16],
      [0.7, 0.05, 0.1],
      [0.42, 0.08, 0.1],
    ]),
  );
const TONES = {
  puff: [
    [0.5, 0.08, 0.12],
    [0.3, 0.05, 0.06],
    [0.1, 0.03, 0.02],
  ],
  dark: [
    [0.9, 0.06, 0.16],
    [0.72, 0.04, 0.1],
    [0.46, 0.03, 0.05],
  ],
  row: [
    [0.92, 0.06, 0.16],
    [0.74, 0.04, 0.1],
    [0.5, 0.03, 0.05],
  ],
};
const heap = (P, c) => {
  P.forEach(([a, b, s]) => disc(a, b + s * 0.34, s, s * 0.86, c[0]));
  P.forEach(([a, b, s]) => disc(a - s * 0.05, b, s * 0.92, s * 0.78, c[1]));
  P.forEach(([a, b, s], i) => i % 2 && disc(a + s * 0.1, b - s * 0.3, s * 0.6, s * 0.42, c[2]));
};
const over = (x, y, s, i = 0) => LUMPS.map((l) => [x + l.wideX * s, y + (l.wideY + Math.sin(l.phase + i) * 3) * s, l.wide * s]);
const lump = (c) =>
  placed(
    printed(() => disc(100, 100, LUMP, LUMP, c)),
    -100,
    -100,
  );
const tree = (leaf, [x, y, s], seed = 3) => placed(printed(() => shrub(x, y, s, leaf, seed)));
const land = (draw) => placed(printed(draw));
const view = (rn) =>
  seenIn(
    land(() => {
      if (rn) {
        full(
          vg(860, 1500, [
            [0.6, 0.05, 0.1],
            [0.3, 0.06, 0.06],
          ]),
        );
        f([...ridge(300, 780, 1330, 90, 9, 30), [780, 1510], [300, 1510]], [0.6, 0.2, 0.3]);
        f(
          [
            [300, 1380],
            [780, 1372],
            [780, 1510],
            [300, 1510],
          ],
          [0.42, 0.3, 0.3],
        );
      } else {
        full(
          vg(860, 1500, [
            [0, 0.16, 0.02],
            [0, 0.42, 0.12],
          ]),
        );
        f([...ridge(300, 780, 1330, 90, 9, 30), [780, 1510], [300, 1510]], [0.14, 0.45, 0.4]);
        f(
          [
            [300, 1380],
            [780, 1372],
            [780, 1510],
            [300, 1510],
          ],
          [0, 0.6, 0.3],
        );
      }
    }),
    800,
    1520,
    300,
    780,
  );
const room = (rn) =>
  land(() => {
    full(
      vg(0, 1500, [
        [0.96, 0.3, 0.55],
        [0.86, 0.45, 0.62],
        [0.66, 0.6, 0.68],
      ]),
    );
    const r = rng(4);
    for (let i = 0; i < 46; i++) {
      const y = 640 + r() * 820,
        x = r() * 1080,
        w = 50 + r() * 110;
      f(
        spl([
          [x - w, y],
          [x, y - 7],
          [x + w, y + 2],
          [x, y + 8],
        ]),
        [0.9, 0.55, 0.78],
        0.5,
      );
    }
    f(
      [
        [-200, 1500],
        [1300, 1500],
        [1300, H + 300],
        [-200, H + 300],
      ],
      vg(1500, H, [
        [0.62, 0.6, 0.6],
        [0.92, 0.4, 0.6],
      ]),
    );
    f(
      [
        [352, 1502],
        [346, 838],
        [734, 832],
        [728, 1502],
      ],
      [0.95, 0.6, 0.9],
    );
    G.globalCompositeOperation = 'destination-out';
    f(
      [
        [392, 1502],
        [388, 880],
        [692, 876],
        [688, 1502],
      ],
      '#000',
    );
    G.globalCompositeOperation = 'source-over';
    const lt = rn ? [0.26, 0.2, 0.16] : [0, 0.62, 0.2];
    f(
      [
        [392, 1502],
        [688, 1502],
        [930, H + 80],
        [120, H + 80],
      ],
      lt,
      0.95,
    );
    if (!rn)
      f(
        [
          [440, 1502],
          [640, 1502],
          [800, H + 80],
          [250, H + 80],
        ],
        [0, 0.36, 0.06],
      );
    for (const [a, w] of [
      [96, 66],
      [984, 70],
    ]) {
      f(
        [
          [a - w, H + 60],
          [a - w * 0.86, 560],
          [a + w * 0.86, 560],
          [a + w, H + 60],
        ],
        [0.95, 0.55, 0.75],
      );
      const li = a < 540 ? 1 : -1;
      f(
        [
          [a + li * w * 0.35, H + 60],
          [a + li * w * 0.3, 560],
          [a + li * w * 0.86, 560],
          [a + li * w, H + 60],
        ],
        rn ? [0.62, 0.4, 0.4] : [0.4, 0.72, 0.5],
      );
      const q = rng(a);
      for (let y = 590; y < H; y += 44 + q() * 26)
        f(
          [
            [a - w * 0.94, y],
            [a, y + 17],
            [a + w * 0.94, y - 4],
            [a + w * 0.94, y + 5],
            [a, y + 27],
            [a - w * 0.94, y + 9],
          ],
          [1, 0.5, 0.9],
          0.75,
        );
    }
  });
const PICTURES = {
  dry: () => ({
    hot: land(hot),
    sun: land(() => sunD(820, 960, 92)),
    cracked: land(() => {
      sal(0, 0);
      ground(1, 0, 0);
      wadi();
    }),
    bare: tree(0, TREES.left),
  }),
  door: () => ({ view: view(false), room: room(false) }),
  road: () => drawn('dry'),
  sky: () => ({
    ...drawn('dry'),
    cloudy: land(() =>
      full(
        vg(0, HZ, [
          [0.1, 0.05, 0.03],
          [0.12, 0.07, 0.04],
          [0.36, 0.1, 0.1],
          [0.4, 0.1, 0.12],
        ]),
      ),
    ),
    damp: land(() => {
      sal(1, 0);
      ground(0.45, 0.8, 0);
      wadi();
    }),
    ...Object.fromEntries(['puff', 'dark'].flatMap((name) => TONES[name].map((c, i) => [`${name}${i}`, lump(c)]))),
  }),
  six: () => ({
    storm: seenIn(
      land(() => {
        grey();
        for (const [y, s, i] of [
          [230, 1.25, 1],
          [440, 1.15, 2],
          [640, 1.05, 3],
        ])
          heap(over(540, y, s, i), TONES.dark);
      }),
      0,
      1330,
    ),
    soaked: land(() => {
      sal(1, 0);
      ground(0, 1, 0.12);
      wadi();
    }),
    budding: tree(0.35, TREES.left),
  }),
  open: () => ({ wetView: view(true), wetRoom: room(true) }),
  flood: () => ({
    storm: drawn('six').storm,
    budding: drawn('six').budding,
    drowned: land(() => {
      sal(1, 0);
      ground(0, 1, 0.15);
      f(
        spl([
          [-240, 1330],
          [200, 1300],
          [520, 1322],
          [900, 1296],
          [1340, 1326],
          [1340, 2200],
          [-240, 2200],
        ]),
        [0.66, 0.12, 0.08],
      );
    }),
    island: placed(
      printed(() => {
        const { w, h } = ISLAND,
          top = (y, c) =>
            f(
              spl([
                [300 - w, 300 + y],
                [300 - w * 0.4, 300 - h + y],
                [300 + w * 0.5, 300 - h * 0.8 + y],
                [300 + w, 304 + y],
                [300 + w * 0.3, 300 + h * 0.4],
                [300 - w * 0.5, 300 + h * 0.4],
              ]),
              c,
            );
        top(0, [0.84, 0.12, 0.14]);
        top(-6, [0.4, 0.4, 0.42]);
      }),
      -300,
      -300,
    ),
  }),
  part: () => {
    const half = (y, s, i, side) =>
      land(() =>
        heap(
          over(540, y, s, i).filter(([x]) => x < 540 === side < 0),
          TONES.row,
        ),
      );
    return {
      grey: seenIn(land(grey), 0, 1330),
      clearing: seenIn(
        land(() =>
          full(
            vg(0, HZ, [
              [0.95, 0.05, 0.2],
              [0.72, 0.05, 0.12],
              [0.2, 0.12, 0.05],
              [0, 0.3, 0.06],
            ]),
          ),
        ),
        0,
        1330,
      ),
      row0: land(() => heap(over(540, 230, 1.25, 1), TONES.row)),
      left1: half(440, 1.15, 2, -1),
      right1: half(440, 1.15, 2, 1),
      left2: half(720, 1, 3, -1),
      right2: half(720, 1, 3, 1),
      soaked: drawn('six').soaked,
      greening: land(() => {
        sal(0.5, 0.35);
        ground(0, 0.4, 0.35);
        wadi();
      }),
      hills: land(() => {
        for (const [a, b, w, h, s] of [
          [70, 1400, 330, 170, 1],
          [1040, 1380, 320, 190, 2],
          [-10, 1610, 300, 170, 3],
          [1110, 1640, 290, 190, 4],
        ]) {
          f(
            spl([
              [a - w, b + 40],
              [a - w * 0.55, b - h * 0.55],
              [a - w * 0.1, b - h],
              [a + w * 0.4, b - h * 0.62],
              [a + w, b + 40],
              [a, b + 60],
            ]),
            [0.72, 0.5, 0.34],
          );
          f(
            spl([
              [a - w * 0.1, b - h + 6],
              [a + w * 0.38, b - h * 0.6],
              [a + w * 0.9, b + 30],
              [a + w * 0.1, b + 30],
            ]),
            [0.5, 0.62, 0.22],
          );
          const r = rng(s * 9);
          for (let i = 0; i < 7; i++) {
            const x = a + (r() - 0.5) * w * 1.3,
              y = b + 20 - r() * h * 0.55;
            line(
              [
                [x, y],
                [x, y - 30],
              ],
              6,
              [0.9, 0.5, 0.6],
            );
            disc(
              x,
              y - 46,
              30 + r() * 12,
              22 + r() * 8,
              [
                [0.86, 0.8, 0.1],
                [0.66, 0.9, 0.08],
              ][i % 2],
            );
          }
        }
      }),
    };
  },
  sun: () => ({
    fair: seenIn(
      land(() => {
        full(
          vg(0, HZ, [
            [0.1, 0.04, 0.02],
            [0.08, 0.07, 0.02],
            [0.05, 0.16, 0.02],
            [0, 0.4, 0.08],
          ]),
        );
        sunD(820, 880, 96);
      }),
      0,
      1330,
    ),
    cloud: placed(
      printed(() =>
        heap(
          LUMPS.map((l) => [200 + l.x, 200 + l.y, l.size]),
          TONES.puff,
        ),
      ),
      -200,
      -200,
    ),
    green: land(() => {
      sal(0.1, 0.9);
      ground(0, 0.1, 0.95);
      wadi();
      f(bed(0.62), [0.5, 0.06, 0.02]);
      f(
        spl([
          [420, 1420],
          [500, 1418],
          [470, 1540],
          [400, 1700],
          [380, 1990],
          [60, 1990],
          [180, 1700],
          [330, 1540],
        ]),
        [0.06, 0.56, 0.3],
      );
      const r = rng(2);
      for (let i = 0; i < 90; i++) {
        const u = r(),
          y = 1330 + Math.pow(u, 1.3) * 570,
          s = 0.3 + u * 1.1,
          x = r() * 1080;
        if (Math.abs(x - (540 - u * 150)) < 290 * u + 60) continue;
        for (let k = -1; k < 2; k++)
          line(
            [
              [x, y],
              [x + k * 9 * s, y - 26 * s],
            ],
            3.4 * s,
            [0.7, 0.85, 0.05],
          );
      }
    }),
    tread: placed(
      printed(() => {
        disc(100, 90, 15, 19, [0.5, 0.6, 0.6]);
        disc(100, 119, 11, 9, [0.5, 0.6, 0.6]);
      }),
      -100,
      -100,
    ),
    leafy: tree(1, GREEN_TREES.near),
  }),
};
const made = {};
const drawn = (name) => (made[name] ??= PICTURES[name]());
const LAYERS = Object.fromEntries(Object.keys(PICTURES).map((name) => [name, () => drawn(name)]));
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.rain);
