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
    { n: 'dry' },
    { n: 'door', from: [1, -0.3], fade: 0.6 },
    { n: 'road', from: [2, -0.3], fade: 0.6 },
    { n: 'sky', from: [3, -0.3], fade: 0.6 },
    { n: 'six', from: [8, -0.4], fade: 0.9 },
    { n: 'door2', from: [9, -0.3], fade: 0.6 },
    { n: 'flood', from: [10, -0.3], fade: 0.6 },
    { n: 'part', from: [11, -0.3], fade: 0.7 },
    { n: 'sun', from: [13, -0.4], fade: 1 },
  ],
};
const HZ = 1240,
  at = (i, s) => STORY.P[i].a - STORY.shots.find((q) => q.n === s).a;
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
const bed = (k) => {
  const A = [],
    B = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26,
      y = HZ + 14 + Math.pow(u, 1.6) * 720,
      c = 600 + Math.sin(u * 5.2) * 140 * u - 190 * u * u,
      w = (10 + Math.pow(u, 1.35) * 285) * k * (1 + 0.12 * Math.sin(u * 13));
    A.push([c - w, y]);
    B.push([c + w, y]);
  }
  return [...A, ...B.reverse()];
};
function wadi(k, t, c = [0.62, 0.12, 0.06]) {
  f(bed(1), [0.34, 0.6, 0.56], 0.9);
  f(bed(0.8), [0.18, 0.5, 0.42], 0.9);
  if (k > 0) {
    f(bed(k), c);
    const P = bed(1),
      n = 27;
    for (let i = 4; i < n; i++) {
      const l = P[i],
        r = P[2 * n - 1 - i],
        s = ((r[0] - l[0]) / 2) * k,
        m = (l[0] + r[0]) / 2,
        q = i / n;
      for (let j = 0; j < 2; j++) {
        const u = (i * 0.37 + j * 0.33 + t * 0.16) % 1,
          a = m + Math.sin(i * 5 + j * 9) * s * 0.6,
          b = l[1] + u * 24 * q;
        G.globalAlpha = Math.sin(u * Math.PI) * 0.8;
        line(
          [
            [a - s * 0.16, b],
            [a + s * 0.16, b + 2],
          ],
          2 + 5 * q,
          [0.2, 0.05, 0.02],
        );
        G.globalAlpha = 1;
      }
    }
  }
}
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
const LUMP = (() => {
  const r = rng(44),
    o = [];
  for (let i = 0; i < 64; i++) {
    const q = r() * TAU,
      R = Math.sqrt(r()) * 78,
      u = (i + 0.5) / 64;
    o.push({
      x: Math.cos(q) * R,
      y: Math.sin(q) * R * 0.92,
      X: (u - 0.5) * 1420 + (r() - 0.5) * 120,
      Y: (r() - 0.5) * 150,
      s: 34 + r() * 22,
      S: 96 + r() * 70,
      d: Math.abs(u - 0.5) * 1.1,
      p: r() * 9,
    });
  }
  return o;
})();
function cloud(cx, cy, k, t, dk) {
  const L2 = LUMP.map((l) => {
    const q = ease(k * 2.1 - l.d * 1.9);
    return [cx + lerp(l.x, l.X, q), cy + lerp(l.y, l.Y, q) + Math.sin(t * 0.5 + l.p) * 3, lerp(l.s, l.S, q)];
  });
  const c = [
    m3([0.5, 0.08, 0.12], [0.9, 0.06, 0.16], dk),
    m3([0.3, 0.05, 0.06], [0.72, 0.04, 0.1], dk),
    m3([0.1, 0.03, 0.02], [0.46, 0.03, 0.05], dk),
  ];
  L2.forEach(([a, b, s]) => disc(a, b + s * 0.34, s, s * 0.86, c[0]));
  L2.forEach(([a, b, s]) => disc(a - s * 0.05, b, s * 0.92, s * 0.78, c[1]));
  L2.forEach(([a, b, s], i) => {
    if (i % 2) disc(a + s * 0.1, b - s * 0.3, s * 0.6, s * 0.42, c[2]);
  });
}
const DROP = (() => {
  const r = rng(90),
    o = [];
  for (let i = 0; i < 340; i++) o.push([r() * 1500 - 200, r(), 0.6 + r() * 0.8, r()]);
  return o;
})();
function rain(t, k, y0, c, x0 = -300, x1 = 1400, y1 = H) {
  if (k <= 0) return;
  G.strokeStyle = ink(...c);
  G.lineCap = 'round';
  DROP.forEach(([a, u, s, q]) => {
    if (q > k) return;
    const v = (u + t * s * 0.95) % 1,
      y = lerp(y0, y1, v),
      l = 46 * s,
      x = a - v * 120;
    if (x < x0 || x > x1) return;
    G.globalAlpha = Math.min(1, v * 9);
    G.lineWidth = 2.2 + s * 2.4;
    G.beginPath();
    G.moveTo(x, y);
    G.lineTo(x - l * 0.13, y + l);
    G.stroke();
  });
  G.globalAlpha = 1;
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
const veil = (k = 1) => {
  const g = G.createLinearGradient(0, 0, 0, 1e3);
  g.addColorStop(0, `rgba(245,20,60,${0.9 * k})`);
  g.addColorStop(0.62, `rgba(240,18,55,${0.74 * k})`);
  g.addColorStop(1, 'rgba(235,15,50,0)');
  G.fillStyle = g;
  G.fillRect(-300, -300, W + 600, 1300);
};
const deck = (t, y = 640, dk = 1) => {
  G.save();
  for (const [dy, s, o] of [
    [-330, 1.25, 1],
    [-120, 1.15, 2],
    [y - 560, 1.05, 3],
  ]) {
    G.save();
    G.translate(540 + Math.sin(t * 0.12 + o) * 24, 560 + dy);
    G.scale(s, s);
    cloud(0, 0, 1, t + o * 4, dk);
    G.restore();
  }
  G.restore();
  veil();
};
const dryland = (t, z) => {
  hot();
  sunD(820, 960, 92);
  zoom(z, 560, 1300);
  sal(0, 0);
  ground(1, 0, 0);
  wadi(0, t);
  shrub(190, 1470, 1.25, 0, 3);
  shrub(965, 1330, 0.62, 0, 8);
};
const inside = (rn) =>
  scene((t, d) => {
    zoom(1 + 0.05 * ease(t / d), 540, 1300);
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
    G.save();
    G.beginPath();
    G.moveTo(392, 1502);
    G.lineTo(388, 880);
    G.lineTo(692, 876);
    G.lineTo(688, 1502);
    G.clip();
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
      rain(t, 0.95, 840, [0.95, 0.05, 0.2], 300, 800, 1540);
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
    G.restore();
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
    else
      for (let i = 0; i < 5; i++) {
        const u = (t * 0.45 + i * 0.21) % 1;
        G.globalAlpha = 1 - u;
        G.strokeStyle = ink(0.8, 0.1, 0.2);
        G.lineWidth = 4;
        ell(430 + i * 62, 1590 + (i % 2) * 56, 8 + u * 46, 3 + u * 13);
        G.stroke();
        G.globalAlpha = 1;
      }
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
const SCENES = {
  dry: scene((t, d) => dryland(t, 1 + 0.05 * ease(t / d))),
  door: inside(0),
  door2: inside(1),
  road: scene((t, d) => {
    const p = ease(t / d);
    G.translate(0, -190 * p);
    dryland(t, 1.12 + 0.2 * p);
  }),
  sky: scene((t, d) => {
    const r0 = at(6, 'sky'),
      s0 = at(7, 'sky'),
      up = ease((t - r0) / 4.3),
      sp = cl((t - s0 - 0.2) / 3.4),
      w = ease((t - s0 - 1) / 3.4);
    full(
      vg(0, HZ, [
        m3([0.05, 0.12, 0.02], [0.24, 0.08, 0.05], w),
        m3([0.02, 0.2, 0.04], [0.24, 0.1, 0.06], w),
        m3([0, 0.36, 0.1], [0.36, 0.1, 0.1], w),
        m3([0, 0.5, 0.24], [0.4, 0.1, 0.12], w),
      ]),
    );
    const z = 1.1 - 0.1 * ease(t / r0);
    zoom(z, 540, 1300);
    sunD(860, 850, 70);
    if (t > r0 - 0.2) cloud(lerp(410, 540, up), lerp(HZ - 60, 840, up), sp, t, w);
    rain(t, ease((t - s0 - 2.2) / 2.4) * 0.95, 900, [0.8, 0.05, 0.1]);
    sal(w, 0);
    ground(1 - 0.55 * w, w * 0.8, 0);
    wadi(0, t);
    shrub(190, 1470, 1.25, 0, 3);
    shrub(965, 1330, 0.62, 0, 8);
    rain(t + 3, ease((t - s0 - 2.6) / 2.2) * 0.6, 1200, [0.72, 0.05, 0.1]);
  }),
  six: scene((t, d) => {
    grey();
    zoom(1 + (0.05 * t) / d, 540, 1300);
    deck(t);
    rain(t, 0.9, 820, [0.12, 0.02, 0.02], -300, 1400, 1300);
    sal(1, 0);
    ground(0.45 * (1 - ease(t / 3)), 1, 0.12 * ease(t / d));
    wadi(0.12 + 0.86 * ease((t - 0.3) / (d - 0.8)), t);
    shrub(190, 1470, 1.25, 0.35 * ease(t / d), 3);
    shrub(965, 1330, 0.62, 0.35 * ease(t / d), 8);
    rain(t + 3, 0.75, 1180, [0.16, 0.02, 0.02]);
  }),
  flood: scene((t, d) => {
    const p = ease(t / d);
    G.translate(0, -120);
    zoom(1.22, 540, 1300);
    grey();
    deck(t);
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
    [
      [180, 1452, 210, 34],
      [800, 1420, 170, 24],
      [470, 1590, 250, 40],
      [960, 1640, 210, 42],
      [90, 1730, 230, 46],
    ].forEach(([a, b, w, h], i) => {
      const k = 1 - 0.42 * p;
      f(
        spl([
          [a - w * k, b],
          [a - w * 0.4 * k, b - h * k],
          [a + w * 0.5 * k, b - h * 0.8 * k],
          [a + w * k, b + 4],
          [a + w * 0.3 * k, b + h * 0.5 * k],
          [a - w * 0.5 * k, b + h * 0.5 * k],
        ]),
        [0.84, 0.12, 0.14],
      );
      f(
        spl([
          [a - w * k, b - 5],
          [a - w * 0.4 * k, b - h * k - 5],
          [a + w * 0.5 * k, b - h * 0.8 * k - 5],
          [a + w * k, b - 2],
          [a + w * 0.3 * k, b + h * 0.3 * k],
          [a - w * 0.5 * k, b + h * 0.3 * k],
        ]),
        [0.4, 0.4, 0.42],
      );
    });
    for (let i = 0; i < 46; i++) {
      const q = rng(i * 7 + 2),
        a = q() * 1300 - 100,
        b = 1340 + q() * 560,
        u = (t * (0.6 + q() * 0.3) + q()) % 1,
        s = (b - 1200) / 420;
      G.globalAlpha = (1 - u) * 0.9;
      G.strokeStyle = ink(0.16, 0.03, 0.02);
      G.lineWidth = 2 + 2.5 * s;
      ell(a, b, (5 + u * 40) * s, (2 + u * 11) * s);
      G.stroke();
      G.globalAlpha = 1;
    }
    shrub(190, 1462, 1.1, 0.35, 3);
    rain(t + 3, 0.9, 960, [0.14, 0.02, 0.02]);
  }),
  // the clouds draw back to the hills around; rain goes on there, not over the middle
  part: scene((t, d) => {
    const o = ease((t - 0.8) / 4.4),
      q = ease((t - at(12, 'part')) / 3);
    zoom(1.12 - 0.12 * q, 540, 1300);
    full(
      vg(0, HZ, [
        [0.95, 0.05, 0.2],
        m3([0.88, 0.05, 0.16], [0.72, 0.05, 0.12], o),
        m3([0.7, 0.05, 0.1], [0.2, 0.12, 0.05], o),
        m3([0.42, 0.08, 0.1], [0, 0.3, 0.06], o),
      ]),
    );
    deck2(t, o);
    const cl0 = (a, b) => rain(t, 0.95, 860, [0.7, 0.05, 0.1], a, b, 1330);
    cl0(-300, lerp(540, 250, o));
    cl0(lerp(540, 830, o), 1400);
    sal(1 - 0.5 * o, 0.35 * o);
    ground(0, 1 - 0.6 * o, 0.35 * o);
    wadi(0.95, t, m3([0.62, 0.12, 0.06], [0.5, 0.1, 0.02], o));
    f(
      [
        [420 - 30 * o, HZ + 6],
        [660 + 40 * o, HZ + 6],
        [900, H + 60],
        [180, H + 60],
      ],
      [0.18, 0.62, 0.1],
      0,
    );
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
    rain(t + 3, 0.95, 1e3, [0.16, 0.02, 0.02], -300, lerp(540, 230, o));
    rain(t + 5, 0.95, 1e3, [0.16, 0.02, 0.02], lerp(540, 860, o), 1400);
  }),
  sun: scene((t, d) => {
    full(
      vg(0, HZ, [
        [0.26, 0.05, 0.02],
        [0.16, 0.08, 0.02],
        [0.05, 0.16, 0.02],
        [0, 0.4, 0.08],
      ]),
    );
    sunD(820, 880, 96);
    zoom(1 + 0.05 * ease(t / d), 540, 1300);
    G.save();
    G.translate(-60 - t * 5, 980);
    G.scale(0.32, 0.32);
    cloud(0, 0, 0, t, 0);
    G.restore();
    for (const [a, b, s] of [
      [60, 1020, 1.5],
      [1060, 1080, 1.2],
    ]) {
      G.save();
      G.translate(a + (a < 540 ? -1 : 1) * t * 7, b);
      G.scale(s, s * 0.6);
      cloud(0, 0, 0, t, 0);
      G.restore();
    }
    sal(0.1, 0.9);
    ground(0, 0.1, 0.95);
    wadi(0.62, t, [0.5, 0.06, 0.02]);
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
    const n = (t - 1) * 2.1;
    for (let i = 0; i < 12; i++) {
      const u = i / 12,
        a = cl(n - i);
      if (a <= 0) continue;
      const y = lerp(1840, 1440, Math.pow(u, 0.8)),
        c = lerp(236, 452, Math.pow(u, 0.8)),
        s = lerp(1.25, 0.42, u),
        X = c + (i % 2 ? 26 : -26) * s;
      G.save();
      G.translate(X, y);
      G.rotate(0.42);
      G.scale(s, s * 0.72);
      disc(0, -14, 15, 27, [0.5, 0.6, 0.6], a);
      disc(0, 27, 11, 13, [0.5, 0.6, 0.6], a);
      G.restore();
    }
    shrub(940, 1500, 1.35, 1, 3);
    shrub(200, 1345, 0.62, 1, 8);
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
};
function deck2(t, o) {
  for (const [y, s, q] of [
    [230, 1.25, 1],
    [440, 1.15, 2],
    [720, 1.05, 3],
  ]) {
    G.save();
    G.translate(540, y);
    const L2 = LUMP;
    const c = [
      [0.92, 0.06, 0.16],
      [0.74, 0.04, 0.1],
      [0.5, 0.03, 0.05],
    ];
    const g = q === 3 ? 430 : q === 2 ? 150 : 0;
    const P = L2.map((l) => {
      const sd = l.X < 0 ? -1 : 1;
      return [
        l.X * s + sd * g * o * (1 - Math.min(1, Math.abs(l.X) / 900) * 0.4),
        l.Y + Math.sin(t * 0.5 + l.p + q) * 3,
        l.S * s * (q === 3 ? 1 - 0.2 * o : 1),
      ];
    });
    P.forEach(([a, b, r]) => disc(a, b + r * 0.34, r, r * 0.86, c[0]));
    P.forEach(([a, b, r]) => disc(a - r * 0.05, b, r * 0.92, r * 0.78, c[1]));
    P.forEach(([a, b, r], i) => {
      if (i % 2) disc(a + r * 0.1, b - r * 0.3, r * 0.6, r * 0.42, c[2]);
    });
    G.restore();
  }
  veil();
}
