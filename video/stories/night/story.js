const STORY = {
  title: ['يا ليلةً', 'من طولها'],
  ts: 170,
  sub: 'قدوم أبي هريرة، صحيح البخاري ٢٥٣٠',
  ref: 'صحيح البخاري ٢٥٣٠',
  isnad: 1,
  hold: 1.4,
  shade: '10,14,34',
  colors: { ink: '#fbf1dc', gold: '#f2c868' },
  pages: {
    0: { s: 66, d: 4.2 },
    1: { d: 5 },
    2: { d: 5.6 },
    3: { d: 5.6 },
    4: { d: 5 },
    5: { d: 5.2 },
    6: { d: 3 },
    7: { d: 5.6 },
    8: { d: 6 },
  },
  shots: [{ n: 'night', shade: 0.6 }],
};
const WW = 3560,
  GOLD = '#e8b64a',
  COP = '#b9b7cf';
const EXTRA = [];
const under = () => {
  const U = new Under(WW, H, 4);
  U.sh(
    [
      [0, 0],
      [WW, 0],
      [WW, H],
      [0, H],
    ],
    '#000000',
  );
  const band = (y, h, x1, c, s) => {
    const r = rng(s),
      A = [],
      B = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16,
        x = -40 + u * (x1 + 40),
        k = 1 - Math.pow(u, 2.4);
      A.push([x, y - h * k * 0.5 + (r() - 0.5) * 10]);
      B.push([x, y + h * k * 0.5 + (r() - 0.5) * 10]);
    }
    U.sh([...A, ...B.reverse()], c, { a: 0 });
  };
  [
    ['#33386f', 905, 34, 900],
    ['#4b417c', 965, 44, 1120],
    ['#774a80', 1030, 56, 1290],
    ['#b25f78', 1092, 62, 1380],
    ['#e08766', 1150, 66, 1440],
    ['#f3b56a', 1204, 60, 1380],
    ['#fbd98f', 1250, 50, 1240],
  ].forEach(([c, y, h, x], i) => band(y, h, x, c, i + 3));
  const mt = (x0, x1, base, amp, sd, c, l, bot) => mountain(U, ridge(x0, x1, base, amp, sd, 34), bot, c, l, { seed: sd });
  mt(900, 3700, 1290, 230, 14, '#2c3a6b', '#56679c', 1330);
  mt(-80, 1050, 1290, 90, 31, '#6b4a78', '#a56a86', 1330);
  mt(1900, 3700, 1390, 250, 52, '#24305c', '#7583b4', 1430);
  const g = (y, amp, c, sd, a = 0) => {
    const r = rng(sd),
      P = [];
    for (let x = -60; x <= WW + 80; x += 110) P.push([x, y + Math.sin(x * 31e-4 + sd) * amp + (r() - 0.5) * amp * 0.5]);
    const Q = spline(P);
    for (let i = 0; i < Q.length - 1; i++) {
      const k = cl(1 - Q[i][0] / 1700),
        q = Math.atan2(Q[i + 1][1] - Q[i][1], Q[i + 1][0] - Q[i][0]);
      U.sh([Q[i], [Q[i + 1][0] + 1, Q[i + 1][1]], [Q[i + 1][0] + 1, H], [Q[i][0], H]], mix(c[0], c[1], ease(k)), { a: q + a });
    }
  };
  g(1322, 16, ['#33406f', '#c98a5e'], 1);
  g(1412, 22, ['#2a3562', '#a96a54'], 2);
  g(1520, 24, ['#222b55', '#85505a'], 4);
  g(1650, 24, ['#1b2347', '#5e3b56'], 5);
  g(1770, 20, ['#151b3b', '#3f2a48'], 6);
  const thorn = (a, b, s, sd) => {
    const r = rng(sd);
    U.sh(
      [
        [a - 9 * s, b],
        [a - 5 * s, b - 90 * s],
        [a - 46 * s, b - 150 * s],
        [a - 36 * s, b - 154 * s],
        [a, b - 104 * s],
        [a + 40 * s, b - 160 * s],
        [a + 50 * s, b - 154 * s],
        [a + 7 * s, b - 86 * s],
        [a + 11 * s, b],
      ],
      '#8a6a5c',
      { a: 1.5, f: 1 },
    );
    for (let i = 0; i < 9; i++) {
      const u = a + (r() - 0.5) * 150 * s,
        v = b - (150 + r() * 44) * s,
        w = (26 + r() * 22) * s;
      U.sh(
        [
          [u - w, v + 8 * s],
          [u - w * 0.4, v - 13 * s],
          [u + w * 0.5, v - 12 * s],
          [u + w, v + 7 * s],
        ],
        ['#3f6a63', '#5a8674', '#2f5557'][i % 3],
        { a: 0.25 + r() * 0.5, f: 1 },
      );
    }
  };
  thorn(3130, 1500, 1.15, 3);
  thorn(2330, 1440, 0.9, 4);
  thorn(1560, 1475, 1.05, 8);
  thorn(1960, 1660, 1.3, 6);
  const er = rng(61),
    palm = (a, b, h, s) => {
      const L = [];
      for (let y = 0; y < h; y += 7)
        L.push([
          a + Math.sin((y / h) * 2) * 9 * s,
          b - y,
          ((y / 7) | 0) % 2 ? 0.3 : -0.3,
          (26 - (9 * y) / h) * s,
          7.5,
          mix('#7a4a3a', '#c08a5e', er() * 0.8),
          er(),
        ]);
      const tx = a + Math.sin(2) * 9 * s,
        ty = b - h;
      for (let i = 0; i < 11; i++) {
        const q = -Math.PI * (-0.08 + (1.16 * i) / 10),
          l = (128 + (i % 2) * 22) * s;
        let px = tx,
          py = ty;
        for (let k = 1; k <= 9; k++) {
          const u = k / 9,
            x = tx + Math.cos(q) * l * u,
            y = ty + Math.sin(q) * l * u * 0.72 + u * u * 70 * s * (0.35 + Math.abs(Math.cos(q))),
            d = Math.atan2(y - py, x - px),
            c = mix(i % 2 ? '#2f6650' : '#4d8c66', '#a9c07a', er() * 0.45);
          for (const z of [-1, 1])
            L.push([x + Math.cos(d + z * 0.9) * 13 * s, y + Math.sin(d + z * 0.9) * 13 * s, d + z * 0.75, (34 - 16 * u) * s, 5.4, c, er()]);
          L.push([(x + px) / 2, (y + py) / 2, d, l / 7, 5, '#8fb07a', er()]);
          px = x;
          py = y;
        }
      }
      EXTRA.push(...L);
    };
  palm(80, 1400, 300, 1.15);
  palm(770, 1392, 250, 1);
  palm(905, 1410, 330, 1.15);
  const C = ['#d99a64', '#9c5f55', '#6f4450', '#3b2338'];
  box(U, 560, 1404, 190, 128, C, {
    holes: [
      [0.2, 0.72, 0.14, 0.2],
      [0.6, 0.72, 0.14, 0.2],
    ],
  });
  box(U, 168, 1430, 330, 176, ['#e6ad72', '#a86a58', '#7a4a50', '#3b2338'], { holes: [[0.72, 0.76, 0.12, 0.2]] });
  U.sh(
    [
      [262, 1430],
      [262, 1310],
      [338, 1308],
      [340, 1430],
    ],
    '#ffdc8c',
    { a: 1.5, f: 1 },
  );
  palm(150, 1452, 250, 0.95);
  return U;
};
const PA = spline([
  [3640, 1600],
  [3300, 1580],
  [2960, 1612],
  [2640, 1596],
  [2380, 1630],
  [2060, 1580],
  [1700, 1622],
  [1330, 1570],
  [960, 1600],
  [640, 1560],
  [420, 1530],
  [316, 1486],
  [300, 1446],
]);
const PB = spline([
  [3640, 1634],
  [3300, 1614],
  [2960, 1646],
  [2720, 1622],
  [2560, 1540],
  [2470, 1440],
  [2330, 1360],
  [2130, 1330],
  [1990, 1390],
  [2030, 1480],
  [2150, 1470],
  [2170, 1370],
  [2040, 1290],
  [1840, 1300],
  [1720, 1400],
  [1740, 1510],
  [1600, 1540],
  [1400, 1440],
  [1190, 1400],
  [1010, 1470],
  [820, 1500],
  [600, 1500],
  [440, 1500],
  [352, 1476],
  [318, 1448],
]);
const SCENES = {
  night() {
    const U = under(),
      S = sew(U),
      w0 = cloth(WW, H),
      x0 = w0;
    const r = rng(21),
      pg = (i) => STORY.P[i].a,
      CAM = [
        [0, 2480],
        [pg(1), 2440],
        [pg(2), 2300],
        [pg(3) - 0.2, 1180],
        [pg(3) + 2.6, 0],
        [pg(6) - 0.2, 0],
        [pg(7) + 3.6, 1900],
        [pg(8) + 3.2, 0],
        [99, 0],
      ];
    const cam = (t) => {
      for (let i = 0; i < CAM.length - 1; i++)
        if (t < CAM[i + 1][0]) return lerp(CAM[i][1], CAM[i + 1][1], ease((t - CAM[i][0]) / (CAM[i + 1][0] - CAM[i][0])));
      return 0;
    };
    const enter = (X) => {
      for (let t = 0; t < pg(4); t += 0.1) if (cam(t) < X + 60 && X < cam(t) + W + 500) return t;
      return pg(3);
    };
    const E = [];
    for (let X = 0; X <= WW; X += 40) E.push(enter(X));
    for (const s of S) {
      const e = E[(s[0] / 40) | 0],
        k = 0.5 + 0.5 * noise(s[0] * 1.4, s[1] * 1.2);
      s.t = e < 0.05 ? -1.9 + k * 3.6 + r() * 0.8 : e - 0.7 + k * 1.7 + r() * 0.5;
    }
    EXTRA.forEach((s, i) => {
      s.t = E[cl((s[0] / 40) | 0, 0, E.length - 1)] + 1.1 + ((i % 150) / 150) * 1.6 + Math.floor(i / 150) * 0.12;
    });
    S.push(...EXTRA);
    S.sort((a, b) => a.t - b.t);
    const ST = [];
    for (let i = 0; i < 260; i++) {
      const X = 700 + Math.pow(r(), 0.8) * (WW - 700),
        Y = 90 + r() * 1010,
        s = 0.5 + r() * r() * 1.3;
      if (Y > 1040 && X > 1100) continue;
      if (Y > 210 && Y < 700 && r() < 0.72) continue;
      ST.push({ X, Y, s, t: Math.max(0.2, E[(X / 40) | 0] - 0.2) + r() * 3, c: r() < 0.3 ? '#f2cf7c' : '#c9cfe8', q: r() * 3 });
    }
    ST.sort((a, b) => a.t - b.t);
    const A = new Cord(PA, { w: 15 }),
      B = new Cord(PB, { w: 15 }),
      nA = A.n,
      nB = B.n,
      fA = (X) => {
        let b = 0;
        A.P.forEach((p, i) => {
          if (p[0] > X) b = i;
        });
        return b;
      },
      fB = (X) => {
        let b = 0;
        for (let i = 0; i < B.n; i++)
          if (B.P[i][0] > X) b = i;
          else if (X > 2600) break;
        return b;
      };
    const kA = [
        [pg(1) - 0.2, 0],
        [pg(2), fA(2700)],
        [pg(3) - 0.6, fA(1500)],
        [pg(3) + 2.2, nA],
      ],
      kB = [
        [pg(1) - 0.2, 0],
        [pg(2), fB(2700)],
        [pg(3) - 0.2, fB(1900)],
        [pg(3) + 2.4, fB(1e3)],
        [pg(4) + 1.6, nB],
      ];
    const len = (K, t) => {
      if (t <= K[0][0]) return 0;
      for (let i = 0; i < K.length - 1; i++)
        if (t < K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], (t - K[i][0]) / (K[i + 1][0] - K[i][0]));
      return K.at(-1)[1];
    };
    let si = 0,
      ti = 0,
      la = 0,
      lb = 0,
      lg = 0,
      ray = 0,
      lt = -1;
    const x = w0,
      y = cv(WW, H);
    const tie = (i) => {
      const p = A.P[i],
        q = B.P[Math.min(i, B.n - 1)];
      stitch(y, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.PI / 2 + 0.3, 46, 5, '#f3e2b8');
    };
    const RAY = [];
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < 46; i++) {
        const q = (-Math.PI * (i + 0.5 + (k % 2) * 0.5)) / 46,
          R = [70, 122, 176, 232][k] + r() * 14;
        RAY.push([
          610 + Math.cos(q) * R,
          1262 + Math.sin(q) * R,
          q,
          54,
          7,
          ['#fff0bf', '#fbd98f', '#f3b56a', '#e08766'][k],
          r(),
          k * 1 + r() * 0.9,
        ]);
      }
    for (let j = 0; j < 11; j++) {
      const h = Math.sqrt(1 - Math.pow(j / 11, 2)) * 44;
      RAY.push([610, 1264 - j * 4.6, 0, h * 2, 9, '#fff3cd', r(), (10 - j) * 0.04 - 0.4]);
    }
    RAY.sort((a, b) => a[7] - b[7]);
    let mark = false;
    const town = S.filter((s) => s[0] < 1e3 && s[1] > 1180);
    return (c, t) => {
      if (t < lt - 1e-6) throw Error('ask for frames in rising time');
      lt = t;
      while (si < S.length && S[si].t <= t) {
        stitch(x, ...S[si]);
        si++;
      }
      while (ti < ST.length && ST[ti].t <= t) {
        const s = ST[ti++];
        for (const q of [0, Math.PI / 2, ...(s.s > 1.1 ? [Math.PI / 4, -Math.PI / 4] : [])])
          stitch(x, s.X, s.Y, q + 0.12, (q % (Math.PI / 2) ? 13 : 20) * s.s, 3.4 * Math.min(1.2, s.s), s.c);
      }
      const q4 = (v) => (v >= 0 ? Math.floor(v / 4) * 4 : 0),
        a = len(kA, t) >= nA ? nA : q4(len(kA, t)),
        b = len(kB, t) >= nB ? nB : q4(len(kB, t));
      if (a - la >= 4 || (a >= nA && la < nA)) {
        const o = la;
        A.draw(y, Math.max(0, la - 1), a, GOLD);
        la = a;
        for (let i = o | 0; i < a; i++) if (i % 26 === 13 && A.P[i][0] > 2730 && i < B.n) tie(i);
      }
      if (b - lb >= 4 || (b >= nB && lb < nB)) {
        B.draw(y, Math.max(0, lb - 1), b, COP);
        lb = b;
      }
      const g0 = cl((t - pg(5) - 1.6) / 3.2) * nB,
        g = g0 >= nB ? nB : q4(g0);
      if (g - lg >= 4 || (g >= nB && lg < nB)) {
        B.draw(y, Math.max(0, nB - g), nB - lg, GOLD);
        lg = g;
      }
      while (ray < RAY.length && RAY[ray][7] + pg(8) + 1.6 <= t) {
        stitch(x, ...RAY[ray].slice(0, 7));
        ray++;
      }
      if (!mark && ray >= RAY.length) {
        mark = true;
      }
      for (const k of [w0, y]) c.drawImage(k.c, cam(t), 0, W, H, 0, 0, W, H);
    };
  },
};
