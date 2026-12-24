const STORY = {
  title: ['قِبَلَ البيت'],
  sub: 'صحيح البخاري ٤٠',
  ref: 'صحيح البخاري ٤٠',
  isnad: 1,
  hold: 2.4,
  fps: 15,
  shade: '7,10,34',
  colors: { ink: '#fdf4df', gold: '#eac479' },
  pages: { 2: { d: 9 }, 8: { d: 8 }, 13: { d: 5 }, 14: { d: 7 } },
  shots: [
    { n: 'city', shade: 0 },
    { n: 'months', from: [2, -0.5], fade: 1.4, shade: 0 },
    { n: 'road', from: [5, -0.4], fade: 1.2, shade: 0 },
    { n: 'turning', from: [6, -0.4], fade: 1.2, shade: 0 },
    { n: 'south', from: [9, -0.6], fade: 1.6, shade: 0 },
  ],
};
const INK = {
  sky0: '#0a1036',
  sky1: '#1d2c66',
  far: '#26356e',
  mid: '#1b2756',
  near: '#121b42',
  clay: '#5d4a5c',
  clay2: '#3a3052',
  leaf: '#1f4f56',
  leaf2: '#12353f',
};
const layer = (paint, w = W) => {
  const x = cv(w, H);
  paint(x);
  return x.c;
};
const night = (x, w, top, bottom, end) =>
  wash(
    x,
    [
      [-10, -10],
      [w + 10, -10],
      [w + 10, end],
      [-10, end],
    ],
    top,
    bottom,
    { gold: 0 },
  );
const crags = (x, x0, x1, base, amp, sd, top, bottom) => {
  const P = ridge(x0, x1, base, amp, sd, 30);
  wash(x, [...P, [x1 + 60, base + 160], [x0 - 60, base + 160]], top, bottom, { gold: 0 });
  gilt(x, P, 3.4);
  const r = rng(sd);
  for (let i = 2; i < P.length - 2; i += 2) {
    const [a, b] = P[i];
    gilt(
      x,
      [
        [a, b + 8],
        [a + 10 + r() * 16, b + 34 + r() * 26],
        [a + r() * 20 - 14, b + 76 + r() * 40],
      ],
      1.3,
      false,
      0.5,
    );
  }
};
const palm = (x, a, b, s, lean = 0) => {
  const T = bend(a, b, a + lean * 0.3 * s, b - 170 * s, a + lean * s, b - 320 * s, 14);
  for (let i = 0; i < 14; i++) {
    const [p, q] = T[i],
      [u, v] = T[i + 1],
      w = (15 - i * 0.45) * s;
    wash(
      x,
      [
        [p - w * 0.8, q],
        [p + w * 0.8, q],
        [u + w, v],
        [u - w, v],
      ],
      INK.clay,
      INK.clay2,
      { gold: 1.3 * s },
    );
  }
  const [p, q] = T.at(-1);
  for (let i = 0; i < 13; i++) {
    const m = -Math.PI / 2 + (i - 6) * 0.33,
      l = (150 + ((i * 37) % 30)) * s,
      S = bend(
        p,
        q,
        p + Math.cos(m) * l * 0.7,
        q + Math.sin(m) * l * 0.9 - 26 * s,
        p + Math.cos(m) * l,
        q + Math.sin(m) * l * 0.5 + 58 * s * Math.abs(Math.cos(m)),
        18,
      ),
      side = (d) =>
        S.map(([c, e], k) => {
          const n = Math.min(k, 17),
            g = Math.atan2(S[n + 1][1] - S[n][1], S[n + 1][0] - S[n][0]),
            z = 25 * s * Math.sin(Math.PI * Math.pow(k / 18, 0.7)) * (k % 2 ? 1 : 0.45);
          return [c - Math.sin(g) * z * d, e + Math.cos(g) * z * d];
        });
    wash(x, [...side(1), ...side(-1).reverse()], INK.leaf, INK.leaf2, { gold: 1.3 * s });
    gilt(x, S, 1.6 * s);
  }
};
const home = (x, a, b, w, h, d = 0.28) => {
  wash(
    x,
    [
      [a, b - h],
      [a + w, b - h],
      [a + w, b],
      [a, b],
    ],
    '#6b5566',
    '#463a58',
    { gold: 2.6 },
  );
  wash(
    x,
    [
      [a + w, b - h],
      [a + w * (1 + d), b - h - 8],
      [a + w * (1 + d), b - 10],
      [a + w, b],
    ],
    '#352c50',
    '#262145',
    { gold: 2.6 },
  );
  wash(
    x,
    [
      [a + w * 0.38, b - h * 0.52],
      [a + w * 0.6, b - h * 0.52],
      [a + w * 0.6, b],
      [a + w * 0.38, b],
    ],
    '#0b0f2c',
    '#0b0f2c',
    { gold: 2 },
  );
  for (let i = 0; i < 4; i++)
    gilt(
      x,
      [
        [a + w * (0.14 + i * 0.24), b - h - 1],
        [a + w * (0.14 + i * 0.24), b - h + 12],
      ],
      3,
    );
};
const moon = (x, a, b, R, phase = 0.36) => {
  const P = [];
  for (let i = 0; i <= 24; i++) {
    const q = -Math.PI / 2 + (i / 24) * Math.PI;
    P.push([a + Math.cos(q) * R, b + Math.sin(q) * R]);
  }
  for (let i = 24; i >= 0; i--) {
    const q = -Math.PI / 2 + (i / 24) * Math.PI;
    P.push([a + Math.cos(q) * R * (1 - phase * 2), b + Math.sin(q) * R]);
  }
  x.save();
  x.translate(a, b);
  x.rotate(0.5);
  x.translate(-a, -b);
  path(x, P);
  x.fillStyle = '#f3dfae';
  x.fill();
  gilt(x, P, 2, true);
  x.restore();
};
const stars = (x, sd, n, w, top, bottom) => {
  const r = rng(sd);
  for (let i = 0; i < n; i++) {
    const a = r() * w,
      b = top + r() * (bottom - top),
      s = 2 + r() * 5;
    x.fillStyle = r() < 0.6 ? GOLD : '#f6ecd0';
    x.globalAlpha = 0.45 + r() * 0.5;
    if (b > 110 && b < 710) continue;
    x.beginPath();
    for (let k = 0; k < 8; k++) {
      const m = k % 2 ? s * 0.36 : s;
      x.lineTo(a + Math.cos((k / 8) * TAU) * m, b + Math.sin((k / 8) * TAU) * m);
    }
    x.fill();
  }
  x.globalAlpha = 1;
};
const town = (x) => {
  wash(
    x,
    [
      [-10, 1396],
      [W + 10, 1380],
      [W + 10, H + 10],
      [-10, H + 10],
    ],
    '#2b2f5e',
    '#10163a',
    { gold: 0 },
  );
  gilt(
    x,
    [
      [-10, 1396],
      [W + 10, 1380],
    ],
    2,
  );
  const list = [
    [40, 1440, 150, 86],
    [300, 1428, 120, 78],
    [520, 1446, 168, 98],
    [800, 1432, 134, 84],
    [150, 1560, 190, 116],
    [470, 1590, 210, 126],
    [800, 1570, 176, 112],
  ];
  palm(x, 250, 1444, 0.66, -20);
  palm(x, 1000, 1452, 0.72, 24);
  palm(x, 760, 1440, 0.56, 10);
  list.slice(0, 4).forEach((h) => home(x, ...h));
  palm(x, 430, 1570, 0.94, -26);
  palm(x, 90, 1600, 1.02, 22);
  list.slice(4).forEach((h) => home(x, ...h));
  palm(x, 1030, 1640, 1.16, -36);
};
const interior = () => {
  const V = W * 3;
  return layer((x) => {
    wash(
      x,
      [
        [0, 0],
        [V, 0],
        [V, 1500],
        [0, 1500],
      ],
      '#1b1c44',
      '#54445c',
      { gold: 0 },
    );
    for (let row = 0; row < 11; row++) {
      const y = 1010 + row * 46;
      for (let a = (row % 2) * -60; a < V; a += 124)
        gilt(
          x,
          [
            [a, y],
            [a + 124, y],
            [a + 124, y + 46],
          ],
          1,
          false,
          0.34,
        );
    }
    const door = [
      [1440, 1500],
      [1440, 1110],
      [1800, 1110],
      [1800, 1500],
    ];
    wash(x, door, '#f0b765', '#f7dda0', { gold: 0 });
    x.save();
    path(x, door);
    x.clip();
    x.fillStyle = '#fff3cf';
    x.beginPath();
    x.arc(1690, 1264, 46, 0, TAU);
    x.fill();
    gilt(
      x,
      Array.from({ length: 40 }, (_, i) => [1690 + Math.cos((i / 40) * TAU) * 46, 1264 + Math.sin((i / 40) * TAU) * 46]),
      3,
      true,
    );
    const R = ridge(1400, 1840, 1440, 80, 7, 26);
    wash(x, [...R, [1860, 1520], [1400, 1520]], '#7a5668', '#4b3a5a', { gold: 2 });
    palm(x, 1500, 1500, 0.72, 14);
    x.restore();
    wash(
      x,
      [
        [1420, 1500],
        [1420, 1086],
        [1820, 1086],
        [1820, 1500],
        [1800, 1500],
        [1800, 1110],
        [1440, 1110],
        [1440, 1500],
      ],
      '#4a3440',
      '#2c2140',
      { gold: 3 },
    );
    wash(
      x,
      [
        [0, 1500],
        [V, 1500],
        [V, H],
        [0, H],
      ],
      '#8a6a5c',
      '#332a4a',
      { gold: 0 },
    );
    gilt(
      x,
      [
        [0, 1500],
        [V, 1500],
      ],
      4,
    );
    wash(
      x,
      [
        [1440, 1502],
        [1800, 1502],
        [2040, H],
        [1230, H],
      ],
      '#e8b871',
      '#93705f',
      { gold: 0 },
    );
    const r = rng(3);
    for (let i = 0; i < 560; i++) {
      const b = 1512 + Math.pow(r(), 1.3) * 400,
        a = r() * V;
      x.fillStyle = r() < 0.4 ? GOLD : '#c9a48a';
      x.globalAlpha = 0.35;
      x.beginPath();
      x.ellipse(a, b, 2 + (b - 1500) / 90, 1 + (b - 1500) / 190, 0, 0, TAU);
      x.fill();
    }
    x.globalAlpha = 1;
    for (const c of [540, 2700]) {
      wash(
        x,
        [
          [c - 250, 1560],
          [c + 250, 1560],
          [c + 330, 1760],
          [c - 330, 1760],
        ],
        '#a98a62',
        '#7d6150',
        { gold: 3 },
      );
      for (let i = 1; i < 9; i++)
        gilt(
          x,
          [
            [c - 250 + (i * 500) / 9, 1562],
            [c - 330 + (i * 660) / 9, 1758],
          ],
          1.4,
          false,
          0.6,
        );
    }
    for (const c of [150, 930, 1240, 2000, 2310, 3090]) {
      for (let i = 0; i < 15; i++) {
        const y = 1660 - i * 60,
          w = 43 - i * 0.7;
        wash(
          x,
          [
            [c - w * 0.86, y],
            [c + w * 0.86, y],
            [c + w, y - 60],
            [c - w, y - 60],
          ],
          '#6d5058',
          '#3b2d48',
          { gold: 2.2 },
        );
      }
    }
    for (let i = 0; i < 100; i++) {
      const a = i * 33 - 20,
        l = 80 + r() * 60;
      wash(
        x,
        bend(a, 800, a + 24, 800 + l * 0.6, a + 6 + r() * 30, 800 + l).concat(bend(a + 20 + r() * 20, 800 + l * 0.8, a + 44, 800 + l * 0.4, a + 36, 800)),
        INK.leaf,
        INK.leaf2,
        { gold: 1.2 },
      );
    }
    wash(
      x,
      [
        [0, 736],
        [V, 736],
        [V, 812],
        [0, 812],
      ],
      '#4a3546',
      '#2b2140',
      { gold: 3 },
    );
  }, V);
};
let drawnMoon;
const crescent = () =>
  (drawnMoon ??= placed(
    layer((x) => moon(x, 80, 80, 52), 160),
    -80,
    -80,
  ));
const LAYERS = {
  city() {
    const back = layer((x) => {
        night(x, W, INK.sky0, '#4a4a86', 1420);
        stars(x, 3, 90, W, 20, 1130);
        crags(x, -40, W + 40, 1330, 190, 12, '#39457f', '#1f2a5c');
      }),
      front = layer(town);
    return { sky: placed(back), town: placed(front) };
  },
  months() {
    const back = layer((x) => {
      night(x, W, INK.sky0, '#2c3a78', 1700);
      stars(x, 8, 110, W, 20, 1500);
      crags(x, -40, W + 40, 1600, 190, 31, '#2e3b74', '#161f4c');
      wash(
        x,
        [
          [-10, 1650],
          [W + 10, 1640],
          [W + 10, H + 10],
          [-10, H + 10],
        ],
        '#1a2350',
        '#0c1132',
        { gold: 0 },
      );
      gilt(
        x,
        [
          [-10, 1650],
          [W + 10, 1640],
        ],
        2,
      );
      palm(x, 120, 1740, 0.9, 16);
      palm(x, 960, 1760, 1, -20);
    });
    return { sky: placed(back), moon: crescent() };
  },
  road() {
    const V = W * 1.5,
      back = layer((x) => {
        night(x, V, '#141a4a', '#c98a62', 1420);
        crags(x, -40, V + 40, 1360, 200, 44, '#5a4c78', '#2f2c5c');
        x.fillStyle = '#ffe9b4';
        x.beginPath();
        x.arc(420, 1120, 60, 0, TAU);
        x.fill();
        gilt(
          x,
          Array.from({ length: 44 }, (_, i) => [420 + Math.cos((i / 44) * TAU) * 60, 1120 + Math.sin((i / 44) * TAU) * 60]),
          4,
          true,
        );
      }, V),
      front = layer((x) => {
        wash(
          x,
          [
            [-10, 1400],
            [V + 10, 1400],
            [V + 10, H + 10],
            [-10, H + 10],
          ],
          '#6b5268',
          '#1f1c44',
          { gold: 0 },
        );
        gilt(
          x,
          [
            [-10, 1400],
            [V + 10, 1400],
          ],
          2,
        );
        wash(x, [...bend(-10, 1700, 700, 1620, V + 10, 1690), ...bend(V + 10, 1840, 700, 1760, -10, 1880)], '#b98d72', '#7c5f66', { gold: 3 });
        home(x, 60, 1560, 230, 150);
        home(x, 640, 1540, 200, 130);
        home(x, 1220, 1560, 240, 150);
        palm(x, 480, 1610, 1.05, -20);
        palm(x, 1080, 1600, 0.95, 24);
        palm(x, 1560, 1620, 1.1, -20);
      }, V);
    return { sky: placed(back), road: placed(front) };
  },
  turning() {
    const room = interior();
    return Object.fromEntries(
      ['makkah', 'door', 'jerusalem'].map((name, i) => [
        name,
        placed(
          layer((x) => x.drawImage(room, -i * W, 0)),
          i * W,
        ),
      ]),
    );
  },
  south() {
    const back = layer((x) => {
        night(x, W, INK.sky0, '#3b4682', 1420);
        stars(x, 21, 120, W, 20, 1180);
        crags(x, -40, W + 40, 1300, 210, 63, '#39457f', '#222d62');
        crags(x, -40, W + 40, 1400, 130, 71, '#283368', '#18204e');
        wash(
          x,
          [
            [-10, 1420],
            [W + 10, 1420],
            [W + 10, H + 10],
            [-10, H + 10],
          ],
          '#232c60',
          '#0d1236',
          { gold: 0 },
        );
        const L = [],
          R = [];
        for (let i = 0; i <= 30; i++) {
          const u = i / 30,
            y = lerp(1380, 1940, Math.pow(u, 1.5)),
            m = 560 + Math.sin(u * 5) * 130 * (1 - u * 0.4),
            w = 3 + Math.pow(u, 1.5) * 150;
          L.push([m - w, y]);
          R.unshift([m + w, y]);
        }
        wash(x, [...L, ...R], '#8a7384', '#4e426a', { gold: 3 });
      }),
      sides = layer((x) => {
        palm(x, 110, 1700, 1.15, 26);
        palm(x, 985, 1720, 1.2, -30);
        palm(x, 250, 1560, 0.7, -14);
      });
    return { land: placed(back), palms: placed(sides), moon: crescent() };
  },
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.qiblah);
