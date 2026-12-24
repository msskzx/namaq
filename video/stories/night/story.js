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
  shots: [{ n: 'night', shade: 0 }],
};
const WW = 3560;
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
const LAYERS = {
  night() {
    const U = under(),
      sewn = cv(WW, H);
    for (const s of [...sew(U), ...EXTRA]) stitch(sewn, ...s);
    return { cloth: placed(cloth(WW, H).c), sewn: placed(sewn.c) };
  },
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.night);
