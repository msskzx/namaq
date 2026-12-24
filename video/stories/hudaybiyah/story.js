const STORY = {
  title: ['بئر', 'الحديبية'],
  ts: 180,
  sub: 'صحيح البخاري ٤١٥٠',
  ref: 'صحيح البخاري ٤١٥٠',
  isnad: 1,
  hold: 1.6,
  shade: '18,9,24',
  colors: { gold: '#f3cf86' },
  pages: { 0: { s: 66, d: 3.6 }, 1: { d: 6.6 }, 2: { s: 92, d: 4 }, 3: { d: 5.4 }, 4: { d: 4.4 }, 5: { d: 6.8 }, 6: { d: 7, s: 80 } },
  shots: [
    { n: 'tree' },
    { n: 'camp', from: [2, -0.4], fade: 0.9 },
    { n: 'dry', from: [3, -0.4], fade: 0.9 },
    { n: 'rim', from: [4, -0.4], fade: 0.9 },
    { n: 'fill', from: [5, 3.4], fade: 0.8 },
    { n: 'full', from: [6, 4.1], fade: 1.1 },
  ],
};
const V = (z, fx = 540, fy = 1200) => [fx - fx / z, fy - fy / z, z];
const EV = ['#2b1f45', '#4d2b55', '#8c4257', '#cf6a4a', '#f0a257', '#ffd68a'],
  SUN = '#ffe2a0';
const dome =
  (cx, cy, R = 520, A = 150) =>
  (x, y) => {
    const k = Math.exp(-Math.pow((x - cx) / R, 2)) * Math.exp(-Math.pow((y - cy + 220) / 420, 2));
    return y + A * k + 10 * Math.sin(x * 9e-3 + y * 3e-3);
  };
function sky(U, h, sx, sy, t) {
  U.grad(
    0,
    h,
    EV.map((c, i) => [i / (EV.length - 1), c]),
  );
  [
    [430, 0.16],
    [300, 0.22],
    [190, 0.4],
  ].forEach(([r2, a]) => U.sh((q) => q.arc(sx, sy, r2, 0, 7), '#f7c777', { al: a }));
  U.sh((q) => q.arc(sx, sy, 92, 0, 7), SUN);
  const r = rng(6);
  for (let i = 0; i < 7; i++) {
    const y = h * 0.52 + i * h * 0.062,
      X0 = r() * 1100 - 60 + t * 7 * (1 + r()),
      L = 170 + r() * 330;
    U.sh((q) => q.ellipse(X0, y, L / 2, 9 + r() * 9, 0, 0, 7), ['#f0a860', '#93495a', '#d97f4c'][i % 3], { al: 0.8 });
  }
}
function hills(U, b, seed = 11) {
  mountain(U, ridge(-40, 1120, b, 130, seed), b + 160, '#8a4a48', '#c97a55', { seed: 3 });
  mountain(U, ridge(-40, 1120, b + 70, 90, seed + 8), b + 230, '#6d3a3e', '#a85f49', { seed: 5 });
}
function acacia(U, x, y, s) {
  const P = (a, b) => [x + a * s, y + b * s];
  U.sh((q) => q.ellipse(...P(60, 8), 250 * s, 16 * s, 0, 0, 7), '#7a4a34', { al: 0.8 });
  const br = (a, b, c, d, w0, w1) => U.sh([P(a - w0, b), P(a + w0, b), P(c + w1, d), P(c - w1, d)], '#4a2a24');
  br(0, 8, -6, -120, 20, 13);
  br(-4, -112, -120, -262, 11, 6);
  br(-4, -112, 110, -270, 11, 6);
  br(-6, -116, -30, -290, 9, 5);
  br(-70, -196, -190, -262, 6, 4);
  br(60, -196, 190, -262, 6, 4);
  const r = rng(13);
  for (const [a, b, w, h, c] of [
    [0, -292, 270, 44, '#3f5a34'],
    [-140, -276, 130, 34, '#4b6a3a'],
    [150, -280, 130, 34, '#48663a'],
    [-40, -322, 190, 34, '#6f8a45'],
    [80, -318, 130, 26, '#87a052'],
    [-130, -300, 80, 18, '#87a052'],
  ])
    U.sh((q) => q.ellipse(...P(a, b), w * s, h * s, 0, 0, 7), c);
  for (let i = 0; i < 16; i++) {
    const a = (r() * 2 - 1) * 230;
    U.sh((q) => q.ellipse(...P(a, -300 + (r() - 0.5) * 60), 22 * s, 7 * s, 0, 0, 7), r() < 0.5 ? '#a3b765' : '#33502f');
  }
}
const ground = (U, y) => {
  U.grad(y, H, [
    [0, '#d99f5d'],
    [0.35, '#c98a4e'],
    [0.7, '#a86a3f'],
    [1, '#7c4a32'],
  ]);
  const r = rng(23);
  for (let i = 0; i < 34; i++) {
    const b = y + 20 + r() * (H - y);
    U.sh((q) => q.ellipse(r() * 1080, b, 60 + r() * 200, 6 + (b - y) * 0.03, 0, 0, 7), r() < 0.5 ? '#e3b06c' : '#9a5f3b', { al: 0.55 });
  }
};
const tree = () => {
  const U = new Under(W),
    M = new Mosaic(U, { seed: 2, g: 12.5, field: dome(740, 1060) });
  return (x, t, d) => {
    const p = ease(t / d);
    sky(U, 1200, 740, 1010 - 30 * p, t);
    hills(U, 1170);
    ground(U, 1290);
    acacia(U, 430, 1520, 1.22);
    M.draw(x, V(lerp(1, 1.09, p), 480, 1350), t);
  };
};
function tent(U, x, y, s, k) {
  const [c, d] = k < 0.45 ? ['#ecd9b4', '#a88465'] : k < 0.75 ? ['#7d3440', '#4d2230'] : ['#d8a566', '#8e5a40'],
    P = (a) => a.map(([p, q]) => [x + p * s, y + q * s]);
  U.sh((q) => q.ellipse(x + 10 * s, y + 3 * s, 76 * s, 8 * s, 0, 0, 7), '#7a452f');
  U.sh(
    P([
      [-74, 0],
      [-40, -30],
      [-22, -42],
      [4, -34],
      [28, -44],
      [46, -30],
      [76, 0],
    ]),
    c,
  );
  U.sh(
    P([
      [4, -34],
      [28, -44],
      [46, -30],
      [76, 0],
      [22, 0],
    ]),
    d,
  );
  U.sh(
    P([
      [-18, 0],
      [-4, -28],
      [12, 0],
    ]),
    '#1f1220',
  );
}
const camp = () => {
  const U = new Under(W, H, 3),
    M = new Mosaic(U, { seed: 4, g: 11, field: dome(300, 1e3) }),
    T = [],
    r = rng(31);
  for (let i = 0; i < 9; i++) {
    const k = i / 8,
      y = 1250 + Math.pow(k, 1.35) * 560,
      s = 0.6 + k * 1.5,
      n = Math.round(1080 / (150 * s)) + 1;
    for (let j = 0; j < n; j++) {
      const a = (j + 0.5 * (i % 2) + (r() - 0.5) * 0.55) * 150 * s - 20;
      if (r() < 0.86) T.push([a, y + (r() - 0.5) * 22 * s, s * (0.85 + r() * 0.3), r()]);
    }
  }
  T.sort((a, b) => a[1] - b[1]);
  return (x, t, d) => {
    const p = ease(t / d);
    sky(U, 1180, 300, 985, t);
    hills(U, 1130, 17);
    ground(U, 1215);
    const n = T.length;
    T.forEach((q, i) => {
      if (t > 0.15 + (i / n) * 1.7 - 1) tent(U, ...q);
    });
    M.draw(x, V(lerp(1.16, 1, p), 540, 1300), t);
  };
};
const TOPY = 1010,
  BOT = 1640,
  SX = 540,
  SW = 178;
function section(U, t, { lv, bucket, stream, wet = 0, rope = true }) {
  sky(U, TOPY + 20, 820, 900, t);
  hills(U, TOPY - 70, 29);
  U.sh(
    [
      [-10, TOPY - 8],
      [1090, TOPY - 8],
      [1090, H],
      [-10, H],
    ],
    '#c98a4e',
  );
  const L = [
    ['#b87645', 70],
    ['#9c5c3b', 190],
    ['#824a35', 330],
    ['#693a30', 480],
    ['#522c2a', 640],
    ['#3d2125', 800],
  ];
  L.forEach(([c, o], i) =>
    U.sh(
      (q) => {
        q.moveTo(-10, TOPY + o + 18 * Math.sin(i));
        q.bezierCurveTo(300, TOPY + o - 34, 740, TOPY + o + 40, 1090, TOPY + o - 14);
        q.lineTo(1090, H);
        q.lineTo(-10, H);
      },
      mix(c, '#2f4a52', wet * 0.34),
    ),
  );
  const r = rng(41);
  for (let i = 0; i < 40; i++) {
    const a = r() * 1080,
      b = TOPY + 60 + r() * 820;
    if (Math.abs(a - SX) < SW + 70 && b < BOT + 80) continue;
    const s = 12 + r() * 30;
    U.sh(
      [
        [a - s, b + s * 0.3],
        [a - s * 0.6, b - s * 0.6],
        [a + s * 0.4, b - s * 0.7],
        [a + s, b],
        [a + s * 0.4, b + s * 0.6],
      ],
      r() < 0.5 ? '#a87350' : '#4c2c2c',
      { al: 0.9 },
    );
  }
  U.sh(
    [
      [SX - SW - 44, TOPY - 64],
      [SX + SW + 44, TOPY - 64],
      [SX + SW + 30, BOT + 50],
      [SX - SW - 30, BOT + 50],
    ],
    '#d9b98a',
  );
  {
    let y = TOPY - 64,
      i = 0;
    while (y < BOT + 50) {
      const h = 44 + ((i * 37) % 17);
      for (const sd of [-1, 1]) {
        const a = SX + sd * (SW + 18);
        U.sh(
          [
            [a - 26, y + 3],
            [a + 26, y + 3],
            [a + 24, y + h - 3],
            [a - 25, y + h - 3],
          ],
          ['#c9a273', '#e6cb9c', '#b5895f', '#d8b586'][(i * 3 + (sd > 0 ? 1 : 0)) % 4],
        );
      }
      y += h;
      i++;
    }
  }
  const g = U.c.createLinearGradient(0, TOPY - 64, 0, BOT);
  g.addColorStop(0, '#5b3a34');
  g.addColorStop(0.5, '#33202a');
  g.addColorStop(1, '#211724');
  U.sh(
    [
      [SX - SW, TOPY - 64],
      [SX + SW, TOPY - 64],
      [SX + SW - 6, BOT],
      [SX - SW + 6, BOT],
    ],
    g,
  );
  U.sh(
    (q) => {
      q.moveTo(SX - SW + 6, BOT - 4);
      q.quadraticCurveTo(SX, BOT - 46, SX + SW - 6, BOT - 8);
      q.lineTo(SX + SW - 6, BOT + 44);
      q.lineTo(SX - SW + 6, BOT + 44);
    },
    mix('#a5774f', '#3a5560', cl(lv * 8)),
  );
  if (lv < 0.05)
    for (const [a, b, c, d] of [
      [-120, -20, -60, 20],
      [-60, 20, -20, -24],
      [-10, 30, 60, -20],
      [60, -20, 120, 16],
      [20, 8, 50, 34],
      [-90, 2, -100, 34],
    ])
      U.sh(
        [
          [SX + a, BOT + b],
          [SX + a + 7, BOT + b],
          [SX + c + 7, BOT + d],
          [SX + c, BOT + d],
        ],
        '#3a2226',
        { al: 1 - lv * 20 },
      );
  if (lv > 0) {
    const y = lerp(BOT + 30, TOPY + 6, lv),
      w = (X0) => y + Math.sin(X0 * 0.03 + t * 1.6) * 6 * Math.min(1, lv * 6) + Math.sin(X0 * 0.013 - t * 1.1) * 5 * Math.min(1, lv * 6),
      A = [];
    for (let a = SX - SW; a <= SX + SW; a += 12) A.push([a, w(a)]);
    const gw = U.c.createLinearGradient(0, y, 0, BOT + 44);
    [
      [0, '#4fb6b8'],
      [0.18, '#2a8fa6'],
      [0.5, '#1d5f8c'],
      [1, '#1b3a6b'],
    ].forEach(([p, c]) => gw.addColorStop(p, c));
    U.sh([...A, [SX + SW, BOT + 44], [SX - SW, BOT + 44]], gw, { s: 0.75 });
    U.sh([...A, ...[...A].reverse().map((p) => [p[0], p[1] + 13])], '#c9ecdd', { s: 0.8 });
    const q = rng(3);
    for (let i = 0; i < Math.min(26, (BOT - y) / 22); i++) {
      const b = y + 30 + q() * (BOT - y - 20),
        a = SX + (q() * 2 - 1) * (SW - 50) + Math.sin(t * 0.8 + i) * 14;
      U.sh((z) => z.ellipse(a, b, 20 + q() * 34, 5, 0, 0, 7), i % 4 ? '#5cc0bd' : '#f0d08a', { al: 0.8, s: 0.9 });
    }
  }
  if (bucket !== void 0) {
    for (const c of [U.c, U.d]) {
      c.save();
      c.beginPath();
      c.rect(0, TOPY - 60, W, H);
      c.clip();
    }
    U.sh(
      [
        [SX - 7, TOPY - 300],
        [SX + 7, TOPY - 300],
        [SX + 7, bucket],
        [SX - 7, bucket],
      ],
      '#e2c48e',
    );
    U.sh(
      [
        [SX - 46, bucket],
        [SX + 46, bucket],
        [SX + 36, bucket + 78],
        [SX - 36, bucket + 78],
      ],
      '#7c4630',
    );
    U.sh(
      [
        [SX - 50, bucket - 4],
        [SX + 50, bucket - 4],
        [SX + 48, bucket + 14],
        [SX - 48, bucket + 14],
      ],
      '#d79a5c',
    );
    U.sh(
      [
        [SX - 42, bucket + 20],
        [SX - 20, bucket + 20],
        [SX - 22, bucket + 74],
        [SX - 34, bucket + 74],
      ],
      '#b06a42',
    );
    U.c.restore();
    U.d.restore();
  }
  if (stream) {
    const [y0, y1] = stream;
    if (y1 > y0)
      U.sh(
        [
          [SX - 8, y0],
          [SX + 8, y0],
          [SX + 10 + Math.sin(t * 9) * 2, y1],
          [SX - 10, y1],
        ],
        '#bfe9e2',
        { s: 1 },
      );
  }
}
const EARTH = (x, y) =>
  y + (y < TOPY ? 0 : 26 * Math.sin((x - 540) * 58e-4) * Math.min(1, (y - TOPY) / 300)) + 6 * Math.sin(x * 0.02 + y * 0.01);
const mk = () => {
  const U = new Under(W, H, 3);
  return [U, new Mosaic(U, { seed: 6, g: 12, field: EARTH })];
};
const dry = () => {
  const [U, M] = mk();
  return (x, t, d) => {
    const p = cl((t - 0.3) / (d - 1.4)),
      trip = p * 2,
      k = trip % 1,
      lv = 0.42 * (1 - ease(p)),
      y = lerp(BOT + 30, TOPY + 6, lv);
    const up = TOPY - 170,
      dn = Math.min(y - 24, BOT - 86);
    const b = p >= 1 ? dn : k < 0.45 ? lerp(up, dn, ease(k / 0.45)) : lerp(dn, up, ease((k - 0.45) / 0.55));
    section(U, t, { lv: p >= 1 ? 0 : lv, bucket: p >= 1 ? up : b });
    M.draw(x, V(lerp(1, 1.12, ease(t / d)), 540, 1500), t);
  };
};
function rimwell(U, cx, cy, s, water, t) {
  const E = (rx, ry, dy, c, o) => U.sh((q) => q.ellipse(cx, cy + dy * s, rx * s, ry * s, 0, 0, 7), c, o);
  E(420, 120, 130, '#8a5535', { al: 0.8 });
  const r = rng(9);
  U.sh((q) => {
    q.ellipse(cx, cy, 330 * s, 112 * s, 0, Math.PI, 0, true);
    q.lineTo(cx + 322 * s, cy + 104 * s);
    q.ellipse(cx, cy + 104 * s, 322 * s, 112 * s, 0, 0, Math.PI);
    q.closePath();
  }, '#a97c55');
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 9; i++) {
      const a0 = (Math.PI * (i + (row ? 0.5 : 0))) / 9 + 0.02,
        a1 = a0 + Math.PI / 9 - 0.045;
      if (a0 > Math.PI - 0.05) continue;
      const f = (a, y) => [cx + Math.cos(a) * (328 - row * 3) * s, cy + Math.sin(a) * 112 * s + y * s],
        y0 = 6 + row * 52,
        y1 = y0 + 44;
      U.sh(
        [f(a0, y0), f((a0 + a1) / 2, y0), f(Math.min(a1, Math.PI), y0), f(Math.min(a1, Math.PI), y1), f((a0 + a1) / 2, y1), f(a0, y1)],
        mix(['#dcb687', '#c69a6c', '#ecd0a0', '#b58a60'][(i * 3 + row) % 4], '#5a3430', cl((a0 - 1.1) / 2.6) * 0.6),
      );
    }
  E(336, 116, 0, '#ecd0a0');
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU;
    U.sh(
      (q) => {
        q.ellipse(cx, cy, 334 * s, 114 * s, 0, a + 0.02, a + TAU / 20 - 0.02);
        q.ellipse(cx, cy + 4 * s, 250 * s, 80 * s, 0, a + TAU / 20 - 0.02, a + 0.02, true);
      },
      ['#e3c08e', '#cda274', '#f0d7a8', '#d2ab7c'][(i * 7) % 4],
    );
  }
  E(250, 80, 4, '#241722');
  U.sh((q) => {
    q.ellipse(cx, cy + 4 * s, 250 * s, 80 * s, 0, Math.PI, 0);
    q.ellipse(cx, cy + 26 * s, 232 * s, 70 * s, 0, 0, Math.PI, true);
  }, '#7a5240');
  if (water) {
    const o = ease(water);
    U.sh((q) => q.ellipse(cx, cy + lerp(40, 16, o) * s, lerp(150, 240, o) * s, lerp(34, 70, o) * s, 0, 0, 7), '#1f6f94', { s: 0.8 });
    U.sh((q) => q.ellipse(cx + 20 * s, cy + lerp(34, 8, o) * s, lerp(100, 200, o) * s, lerp(18, 44, o) * s, 0, 0, 7), '#3a9cae', {
      s: 0.9,
    });
    for (let i = 0; i < 9; i++) {
      U.sh(
        (q) => q.ellipse(cx + (r() * 2 - 1) * 170 * s, cy + (12 + (r() * 2 - 1) * 42) * s, (18 + r() * 34) * s, 5 * s, 0, 0, 7),
        i % 3 ? '#9adbd0' : '#ffdf9a',
        { s: 1 },
      );
    }
  }
}
function bowl(U, x, y, s, t) {
  const B = (w, h, o) => (q) => {
    q.moveTo(x - w * s, y - 26 * s);
    q.bezierCurveTo(x - (w - 4) * s, y + (h - 16) * s, x - w * 0.5 * s, y + h * s, x, y + h * s);
    q.bezierCurveTo(x + w * 0.5 * s, y + h * s, x + (w - 4) * s, y + (h - 16) * s, x + w * s, y - 26 * s);
  };
  U.sh((q) => q.ellipse(x + 14 * s, y + 48 * s, 100 * s, 13 * s, 0, 0, 7), '#5a3028');
  U.sh(B(94, 54), '#43201f');
  U.sh(B(84, 44), '#e08a55');
  U.sh((q) => {
    q.moveTo(x + 14 * s, y - 20 * s);
    q.lineTo(x + 84 * s, y - 26 * s);
    q.bezierCurveTo(x + 80 * s, y + 28 * s, x + 40 * s, y + 44 * s, x + 2 * s, y + 44 * s);
  }, '#a5533c');
  U.sh((q) => q.ellipse(x, y - 26 * s, 94 * s, 29 * s, 0, 0, 7), '#43201f');
  U.sh((q) => q.ellipse(x, y - 26 * s, 86 * s, 24 * s, 0, 0, 7), '#ffcf94');
  U.sh((q) => q.ellipse(x, y - 24 * s, 70 * s, 17 * s, 0, 0, 7), '#2f8fa8', { s: 0.8 });
  U.sh((q) => q.ellipse(x - 14 * s, y - 28 * s, 36 * s, 6 * s, 0, 0, 7), '#c9ecdd', { s: 0.9 });
}
const rim = () => {
  const U = new Under(W, H, 3),
    M = new Mosaic(U, {
      seed: 8,
      g: 12,
      field: (x, y) => y + (y > 1180 ? -46 * Math.cos((x - 520) * 45e-4) * Math.min(1, (y - 1180) / 160) : 0) + 8 * Math.sin(x * 0.012),
    });
  return (x, t, d) => {
    const tb = STORY.P[5].a - STORY.shots.find((s) => s.n === 'rim').a;
    sky(U, 1130, 250, 960, t);
    hills(U, 1100, 43);
    ground(U, 1190);
    rimwell(U, 520, 1430, 1.12, 0, t);
    const k = ease((t - tb - 0.5) / 0.8);
    if (k > 0) {
      for (const c of [U.c, U.d]) {
        c.save();
        c.beginPath();
        c.arc(812, 1700, 240 * k, 0, 7);
        c.clip();
      }
      bowl(U, 812, 1690, 1.7, t);
      U.c.restore();
      U.d.restore();
    }
    M.draw(x, V(lerp(1, 1.13, ease(t / d)), 640, 1450), t);
  };
};
const fill = () => {
  const [U, M] = mk();
  return (x, t, d) => {
    const f = t - 0.9,
      yb = BOT - 30,
      hd = lerp(TOPY - 90, yb, cl(f / 0.8) ** 2),
      end = lerp(TOPY - 90, yb, cl((f - 1.6) / 0.7) ** 2);
    const rise = ease((t - 2.6) / (d - 2.2)),
      lv = cl(cl((f - 0.8) / 2.4) * 0.035 + rise * 0.97);
    section(U, t, { lv: Math.max(0, lv), stream: f > 0 && f < 2.3 ? [end, hd] : null, wet: rise });
    M.draw(x, V(lerp(1.12, 1, ease(t / d)), 540, 1500), t);
  };
};
const full = () => {
  const U = new Under(W, H, 3),
    M = new Mosaic(U, {
      seed: 9,
      g: 12,
      field: (x, y) => y + (y > 1180 ? -46 * Math.cos((x - 520) * 45e-4) * Math.min(1, (y - 1180) / 160) : 0) + 8 * Math.sin(x * 0.012),
    }),
    T = [],
    r = rng(37);
  for (let i = 0; i < 4; i++) {
    const s = 0.42 + i * 0.13,
      n = 9 - i;
    for (let j = 0; j < n; j++) T.push([(((j + 0.5 * (i % 2) + (r() - 0.5) * 0.5) * 1080) / n) * 1.05, 1196 + i * 30, s, r()]);
  }
  return (x, t, d) => {
    const p = ease(t / d);
    sky(U, 1130, 540, 985, t);
    hills(U, 1090, 51);
    ground(U, 1170);
    T.forEach((q) => tent(U, ...q));
    rimwell(U, 520, 1500, 1.12, 0.35 + 0.65 * p, t);
    for (const [a, b, s] of [
      [850, 1740, 1.7],
      [1e3, 1690, 1.35],
      [120, 1730, 1.5],
    ]) {
      U.sh((q) => q.ellipse(a + 8, b + 34 * s, 64 * s, 10 * s, 0, 0, 7), '#7a4a34', { al: 0.8 });
      U.sh((q) => {
        q.moveTo(a - 58 * s, b + 30 * s);
        q.bezierCurveTo(a - 76 * s, b - 34 * s, a - 30 * s, b - 58 * s, a + 6 * s, b - 54 * s);
        q.bezierCurveTo(a + 60 * s, b - 48 * s, a + 66 * s, b + 6 * s, a + 52 * s, b + 32 * s);
      }, '#4a2227');
      U.sh((q) => {
        q.moveTo(a - 46 * s, b + 10 * s);
        q.bezierCurveTo(a - 56 * s, b - 26 * s, a - 22 * s, b - 44 * s, a + 2 * s, b - 42 * s);
        q.bezierCurveTo(a - 18 * s, b - 26 * s, a - 30 * s, b - 8 * s, a - 28 * s, b + 14 * s);
      }, '#b56a4a');
      U.sh(
        [
          [a + 2 * s, b - 50 * s],
          [a + 20 * s, b - 48 * s],
          [a + 34 * s, b - 84 * s],
          [a + 18 * s, b - 88 * s],
        ],
        '#4a2227',
      );
    }
    M.draw(x, V(lerp(1.14, 1, p), 520, 1500), t);
  };
};
const SCENES = { tree, camp, dry, rim, fill, full };
