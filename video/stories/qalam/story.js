const LI = { ink: '#221b2b', au: '#7a3a22' },
  pg = (d, s, ref, o = {}) => ({ d, s, f: 'Hf', ref: 'سورة القلم ' + ref, ...o });
const STORY = {
  title: ['أصحاب', 'الجنة'],
  ts: 190,
  sub: 'سورة القلم، الآيات ١٧ إلى ٣٣',
  ref: 'سورة القلم، الآيات ١٧ إلى ٣٣',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 1.4,
  fps: 15,
  flat: 1,
  shade: '30,16,46',
  colors: { ink: '#fdf5e6', gold: '#ffd79a' },
  pages: {
    0: pg(8, 68, '١٧ و١٨'),
    1: pg(6.5, 78, '١٩'),
    2: pg(4, 88, '٢٠'),
    3: pg(7, 72, '٢١ و٢٢'),
    4: pg(8.5, 68, '٢٣ إلى ٢٥'),
    5: pg(6, 76, '٢٦ و٢٧'),
    6: pg(9, 68, '٢٨ و٢٩'),
    7: pg(12, 64, '٣٠ إلى ٣٢'),
    8: pg(7, 76, '٣٣'),
  },
  shots: [
    { n: 'eve' },
    { n: 'night', from: [1, -0.5], fade: 1.4 },
    { n: 'morn', from: [2, -0.5], fade: 1.4 },
    { n: 'tools', from: [3, -0.5], fade: 1 },
    { n: 'road', from: [4, -0.5], fade: 1 },
    { n: 'gate', from: [5, -0.5], fade: 1 },
    { n: 'grey', from: [6, -0.5], fade: 1.2 },
    { n: 'hope', from: [7, -0.5], fade: 1.2 },
    { n: 'last', from: [8, -0.5], fade: 1.4 },
  ],
};
function tree(x, a, b, s, sd, c, life) {
  const r = rng(sd),
    tips = [];
  x.strokeStyle = c.t;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  const br = (u, v, q, l, w, n) => {
    const p = u + Math.cos(q) * l,
      k = v + Math.sin(q) * l;
    x.lineWidth = w;
    x.beginPath();
    x.moveTo(u, v);
    x.quadraticCurveTo((u + p) / 2 + (r() - 0.5) * l * 0.3, (v + k) / 2, p, k);
    x.stroke();
    if (n) for (const d of [-1, 1]) br(p, k, q + d * (0.28 + r() * 0.4), l * (0.62 + r() * 0.18), w * 0.62, n - 1);
    else tips.push([p, k]);
  };
  br(a, b + 6, -1.57 + (r() - 0.5) * 0.14, 96 * s, 20 * s, 4);
  if (life <= 0) return;
  const L = [];
  tips.forEach(([p, k]) => L.push([p, k, (34 + r() * 22) * s * life]));
  for (const [dy, cc] of [
    [9, c.d],
    [0, c.l],
  ])
    for (const [p, k, R] of L) {
      x.fillStyle = cc;
      x.beginPath();
      x.arc(p - (dy ? 0 : 5 * s), k + dy * s - (dy ? 0 : 6 * s), R * (dy ? 1 : 0.84), 0, TAU);
      x.fill();
    }
  L.forEach(([p, k, R], i) => {
    if (i % 2) return;
    const u = p + (r() - 0.5) * R,
      v = k + R * 0.3 + r() * R * 0.5;
    x.fillStyle = c.f;
    x.beginPath();
    x.arc(u, v, 9.5 * s * life, 0, TAU);
    x.fill();
    x.fillStyle = c.h;
    x.beginPath();
    x.arc(u - 2.6 * s, v - 3 * s, 3 * s * life, 0, TAU);
    x.fill();
  });
}
function palm(x, a, b, h, s, c, life, sw = 0) {
  x.fillStyle = c.t;
  x.beginPath();
  x.moveTo(a - 11 * s, b);
  x.quadraticCurveTo(a - 2 * s, b - h * 0.5, a + 8 * s, b - h);
  x.lineTo(a + 18 * s, b - h);
  x.quadraticCurveTo(a + 10 * s, b - h * 0.5, a + 12 * s, b);
  x.fill();
  const X = a + 13 * s,
    Y2 = b - h;
  for (let i = 0; i < (life ? 11 : 6); i++) {
    const n = life ? 10 : 5,
      q = -Math.PI * (-0.1 + (1.2 * i) / n) + sw * 0.04,
      l = (life ? 150 + (i % 2) * 20 : 95) * s,
      ex = X + Math.cos(q) * l,
      ey = Y2 + Math.sin(q) * l * 0.62 + (life ? 56 : 120) * s,
      mx = X + Math.cos(q) * l * 0.6,
      my = Y2 + Math.sin(q) * l * 0.8 - 10 * s,
      w = life ? 17 * s : 5 * s;
    x.fillStyle = life ? (i % 2 ? c.d : c.l) : c.t;
    x.beginPath();
    x.moveTo(X, Y2);
    x.quadraticCurveTo(mx, my - w, ex, ey);
    x.quadraticCurveTo(mx, my + w, X, Y2 + 6 * s);
    x.fill();
  }
  if (life)
    for (const d of [-1, 1]) {
      x.fillStyle = c.f;
      for (let i = 0; i < 12; i++) {
        x.beginPath();
        x.arc(X + d * (16 + (i % 3) * 8) * s, Y2 + (18 + ((i / 3) | 0) * 13) * s, 6.4 * s, 0, TAU);
        x.fill();
      }
    }
}
const PAL = {
  eve: {
    sky: ['#2c2b55', '#6a4675', '#c26a72', '#f3a86b', '#ffd995'],
    h: ['#a5627a', '#7a4a6c', '#54345a'],
    wl: '#d58a5c',
    ws: '#8f4f4d',
    g: ['#6d4a4a', '#3a2540'],
    b: { t: '#4a2b3c', d: '#4d5a45', l: '#75834f', f: '#c8412f', h: '#ff9d6b' },
    m: '#f9b678',
    ma: 0.34,
  },
  night: {
    sky: ['#0a0f26', '#111a3a', '#1c2a52', '#2f4169', '#4a5c80'],
    h: ['#2c3c62', '#223053', '#192443'],
    wl: '#3f4a6b',
    ws: '#252d4b',
    g: ['#1f2843', '#0d1226'],
    b: { t: '#11152b', d: '#1b2a3d', l: '#27394b', f: '#4b3a52', h: '#6a5a70' },
    m: '#6d80a8',
    ma: 0.16,
  },
  dawn: {
    sky: ['#2f3857', '#4d5575', '#827f92', '#cbb0a2', '#ecd6ba'],
    h: ['#a89ea6', '#8c8593', '#706b7d'],
    wl: '#a88f84',
    ws: '#766568',
    g: ['#5c545c', '#2c2933'],
    b: { t: '#1b181f', d: '#000000', l: '#000000', f: '#000000', h: '#000000' },
    m: '#d9cdc4',
    ma: 0.5,
  },
  grey: {
    sky: ['#363d4d', '#525866', '#7d7f86', '#aaa59e', '#cdc5b8'],
    h: ['#9b999d', '#83828a', '#6b6a75'],
    wl: '#94877f',
    ws: '#6a6162',
    g: ['#4f4b52', '#24222a'],
    b: { t: '#1a181d' },
    m: '#cbc6c0',
    ma: 0.5,
  },
};
const Y = 1330;
function back(x, P, t, o = {}) {
  x.fillStyle = lg(x, 0, 1240, P.sky);
  x.fillRect(0, 0, W, H);
  o.orb?.();
  fl(x, hill(1150, 34, 3, 1.3), P.h[0]);
  mist(x, 1180, 70, P.m, P.ma);
  fl(x, hill(1215, 26, 8, 1.5), P.h[1]);
  mist(x, 1250, 60, P.m, P.ma);
}
function garden(x, P, life, t, o = {}) {
  const S = Math.sin(t * 0.8);
  for (const [a, s, k] of [
    [60, 0.62, 0],
    [250, 0.58, 1],
    [430, 0.6, 0],
    [640, 0.56, 1],
    [830, 0.62, 0],
    [1010, 0.6, 1],
  ]) {
    const c = {
      ...P.b,
      t: mix(P.b.t, P.h[1], 0.45),
      d: mix(P.b.d || '#000000', P.h[1], 0.4),
      l: mix(P.b.l || '#000000', P.h[1], 0.4),
      f: mix(P.b.f || '#000000', P.h[1], 0.3),
      h: P.b.h || '#000000',
    };
    k ? palm(x, a, Y - 20, 240, s, c, life, S) : tree(x, a, Y - 20, s, a, c, life);
  }
  mist(x, Y - 50, 90, P.m, P.ma * 0.9);
  for (const [a, s, k, h] of [
    [150, 1.05, 0],
    [395, 0.95, 1, 330],
    [690, 1.1, 0],
    [925, 1, 1, 370],
  ])
    k ? palm(x, a, Y + 30, h, s, P.b, life, S) : tree(x, a, Y + 30, s, a + 3, P.b, life);
}
function wall(x, P, open = 0, y = Y) {
  const r = rng(5);
  fl(
    x,
    [
      [-40, y - 60],
      [330, y - 64],
      [334, y + 128],
      [-40, y + 130],
    ],
    P.wl,
  );
  fl(
    x,
    [
      [748, y - 64],
      [1120, y - 58],
      [1120, y + 130],
      [744, y + 128],
    ],
    P.wl,
  );
  for (let i = 0; i < 34; i++) {
    const a = r() < 0.5 ? r() * 300 : 770 + r() * 320,
      b = y - 36 + r() * 150,
      w = 24 + r() * 46;
    x.fillStyle = a2(P.ws, 0.22 + r() * 0.2);
    x.beginPath();
    x.roundRect(a, b, w, 13, 6);
    x.fill();
  }
  fl(
    x,
    [
      [-40, y - 76],
      [340, y - 80],
      [340, y - 58],
      [-40, y - 54],
    ],
    P.ws,
  );
  fl(
    x,
    [
      [740, y - 80],
      [1120, y - 74],
      [1120, y - 52],
      [740, y - 58],
    ],
    P.ws,
  );
  for (const a of [318, 716]) {
    fl(
      x,
      [
        [a, y - 150],
        [a + 48, y - 150],
        [a + 50, y + 134],
        [a - 2, y + 134],
      ],
      P.ws,
    );
    fl(
      x,
      [
        [a - 8, y - 166],
        [a + 56, y - 166],
        [a + 52, y - 146],
        [a - 4, y - 146],
      ],
      P.wl,
    );
  }
  const D = (a, d) => {
    const w = 176 * (1 - open * 0.78),
      c = mix(P.ws, '#1a1018', 0.34);
    for (let i = 0; i < 5; i++) {
      const u = a + (d * w * i) / 5,
        v = a + (d * w * (i + 0.86)) / 5,
        k = open * 22;
      fl(
        x,
        [
          [u, y - 118 + ((k * i) / 5) * 0.8],
          [v, y - 118 + ((k * (i + 0.86)) / 5) * 0.8],
          [v, y + 130 + (k * (i + 0.86)) / 5],
          [u, y + 130 + (k * i) / 5],
        ],
        mix(c, P.wl, (i % 2) * 0.14),
      );
    }
    for (const b of [-70, 60])
      fl(
        x,
        [
          [a, y + b],
          [a + d * w, y + b + open * 18],
          [a + d * w, y + b + 16 + open * 18],
          [a, y + b + 16],
        ],
        mix(c, '#0a0610', 0.3),
      );
  };
  D(366, 1);
  D(716, -1);
}
function front(x, P) {
  x.fillStyle = lg(x, Y + 120, H, P.g);
  x.fillRect(0, Y + 124, W, H);
  fl(
    x,
    [
      [372, Y + 126],
      [712, Y + 126],
      [930, H + 20],
      [90, H + 20],
    ],
    a2(P.wl, 0.34),
  );
  fl(x, hill(1760, 18, 14, 2), a2(P.g[1], 0.6));
  mist(x, Y + 150, 50, P.m, P.ma * 0.5);
}
const fr = (x, P) => {
  fl(x, hill(1812, 22, 22, 2.4), mix(P.g[1], '#000000', 0.25));
};
const basket = (x, a, b, s, c) => {
  fl(
    x,
    [
      [a - 70 * s, b - 70 * s],
      [a + 70 * s, b - 70 * s],
      [a + 50 * s, b],
      [a - 50 * s, b],
    ],
    c[0],
  );
  x.strokeStyle = c[1];
  x.lineWidth = 5 * s;
  for (let i = 0; i < 4; i++) {
    x.beginPath();
    x.moveTo(a - (68 - i * 4) * s, b - (58 - i * 17) * s);
    x.quadraticCurveTo(a, b - (46 - i * 17) * s, a + (68 - i * 4) * s, b - (58 - i * 17) * s);
    x.stroke();
  }
  x.lineWidth = 7 * s;
  x.beginPath();
  x.ellipse(a, b - 70 * s, 70 * s, 12 * s, 0, 0, TAU);
  x.stroke();
  x.beginPath();
  x.arc(a, b - 74 * s, 56 * s, Math.PI * 1.08, -0.08 * Math.PI);
  x.stroke();
};
const sickle = (x, a, b, s, q, c) => {
  x.save();
  x.translate(a, b);
  x.rotate(q);
  x.lineCap = 'round';
  x.strokeStyle = c[0];
  x.lineWidth = 13 * s;
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(0, -86 * s);
  x.stroke();
  x.fillStyle = c[1];
  x.beginPath();
  x.moveTo(-5 * s, -84 * s);
  x.bezierCurveTo(-20 * s, -190 * s, 80 * s, -236 * s, 150 * s, -170 * s);
  x.bezierCurveTo(84 * s, -206 * s, 18 * s, -172 * s, 8 * s, -84 * s);
  x.fill();
  x.restore();
};
const stars = (x, n, a = 1) => {
  const r = rng(31);
  for (let i = 0; i < n; i++) {
    x.globalAlpha = (0.3 + r() * 0.6) * a;
    x.fillStyle = '#f4eddc';
    x.beginPath();
    x.arc(r() * W, 50 + r() * 1e3, 1 + r() * r() * 2.4, 0, TAU);
    x.fill();
  }
  x.globalAlpha = 1;
};
const Z = (x, z) => {
    x.translate(540, Y + 60);
    x.scale(z, z);
    x.translate(-540, -Y - 60);
  },
  p01 = (t, d) => ease(t / d);
const plan = (() => {
  const r = rng(17),
    L = [];
  for (let i = 0; i < 150; i++) {
    const a = 150 + r() * 780,
      b = 850 + r() * 760;
    if (Math.abs(a - 540 - Math.sin(b * 6e-3) * 60) < 50) continue;
    if (L.some((q) => Math.hypot(q[0] - a, q[1] - b) < 62)) continue;
    L.push([a, b, 36 + r() * 22, r() < 0.36, r()]);
  }
  return L;
})();
function above(x, P, life, t, sh) {
  fl(
    x,
    [
      [-80, -80],
      [1160, -80],
      [1160, H + 80],
      [-80, H + 80],
    ],
    P.gr,
  );
  const r = rng(4);
  for (let i = 0; i < 60; i++) {
    x.fillStyle = a2(P.dk, 0.1);
    x.beginPath();
    x.ellipse(r() * 1080, r() * H, 60 + r() * 160, 16 + r() * 30, r() * 0.6 - 0.3, 0, TAU);
    x.fill();
  }
  fl(
    x,
    [
      [500, 1660],
      [590, 1660],
      [640, 1800],
      [560, 2e3],
      [400, 2e3],
      [470, 1800],
    ],
    P.pt,
  );
  fl(
    x,
    [
      [92, 792],
      [1e3, 770],
      [1010, 1664],
      [80, 1676],
    ],
    P.wl,
  );
  fl(
    x,
    [
      [118, 820],
      [974, 798],
      [984, 1636],
      [106, 1650],
    ],
    P.in,
  );
  x.lineCap = 'round';
  x.strokeStyle = P.wt;
  x.lineWidth = 30;
  x.beginPath();
  for (let b = 830; b <= 1640; b += 20) {
    const a = 540 + Math.sin(b * 6e-3) * 60;
    b === 830 ? x.moveTo(a, b) : x.lineTo(a, b);
  }
  x.stroke();
  fl(
    x,
    [
      [496, 1628],
      [594, 1626],
      [594, 1684],
      [496, 1686],
    ],
    P.gt,
  );
  for (const [a, b, R, pm, k] of plan) {
    x.fillStyle = a2(P.dk, 0.42);
    if (life) {
      x.beginPath();
      x.ellipse(a + sh * 26, b + 22, R * 1.05, R * 0.95, 0, 0, TAU);
      x.fill();
    }
    if (pm) {
      for (let i = 0; i < 10; i++) {
        const q = (i / 10) * TAU + k * 3 + Math.sin(t * 0.7 + k * 9) * 0.03,
          l = R * (life ? 1.35 : 0.95),
          w = life ? 0.2 : 0.05;
        x.fillStyle = life ? (i % 2 ? P.l1 : P.l2) : P.bk;
        x.beginPath();
        x.moveTo(a, b);
        x.quadraticCurveTo(a + Math.cos(q - w) * l * 0.7, b + Math.sin(q - w) * l * 0.7, a + Math.cos(q) * l, b + Math.sin(q) * l);
        x.quadraticCurveTo(a + Math.cos(q + w) * l * 0.7, b + Math.sin(q + w) * l * 0.7, a, b);
        x.fill();
        if (!life) {
          x.strokeStyle = P.bk;
          x.lineWidth = 3.4;
          x.beginPath();
          x.moveTo(a, b);
          x.lineTo(a + Math.cos(q) * l, b + Math.sin(q) * l);
          x.stroke();
        }
      }
    } else if (life) {
      const s = rng((k * 1e4) | 0);
      for (const [c, m, o] of [
        [P.l2, 1, 0],
        [P.l1, 0.78, -6],
      ]) {
        x.fillStyle = c;
        for (let i = 0; i < 7; i++) {
          const q = (i / 7) * TAU + k * 5;
          x.beginPath();
          x.arc(a + Math.cos(q) * R * 0.52 * m + o, b + Math.sin(q) * R * 0.52 * m + o, R * 0.55 * m, 0, TAU);
          x.fill();
        }
      }
      x.fillStyle = P.fr;
      for (let i = 0; i < 6; i++) {
        x.beginPath();
        x.arc(a + (s() - 0.5) * R * 1.5, b + (s() - 0.5) * R * 1.5, 5.6, 0, TAU);
        x.fill();
      }
    } else {
      const s = rng((k * 1e4) | 0);
      x.strokeStyle = P.bk;
      for (let i = 0; i < 6; i++) {
        const q = (i / 6) * TAU + k * 5;
        let u = a,
          v = b;
        x.lineWidth = 5.5;
        x.beginPath();
        x.moveTo(u, v);
        for (let j = 0; j < 3; j++) {
          const z = q + (s() - 0.5) * 1.1;
          u += Math.cos(z) * R * 0.36;
          v += Math.sin(z) * R * 0.36;
          x.lineTo(u, v);
        }
        x.stroke();
      }
    }
  }
  for (const [a, b] of [
    [92, 792],
    [1e3, 770],
    [1010, 1664],
    [80, 1676],
  ])
    fl(
      x,
      [
        [a - 24, b - 24],
        [a + 24, b - 24],
        [a + 24, b + 24],
        [a - 24, b + 24],
      ],
      P.gt,
    );
}
const UP = {
  eve: {
    gr: '#c78358',
    dk: '#4a2140',
    pt: '#e2a872',
    wl: '#e8b27e',
    in: '#8a5a45',
    wt: '#f2c890',
    gt: '#8a4a48',
    l1: '#87963f',
    l2: '#55692f',
    fr: '#d8432f',
    bk: '#221822',
  },
  night: {
    gr: '#1b2647',
    dk: '#050814',
    pt: '#26335a',
    wl: '#46557e',
    in: '#151e3a',
    wt: '#54699c',
    gt: '#2b375e',
    l1: '#2b4350',
    l2: '#1c2f40',
    fr: '#5a4258',
    bk: '#070913',
  },
  ash: {
    gr: '#5c5257',
    dk: '#17131a',
    pt: '#2a242a',
    wl: '#8a7b76',
    in: '#1f1a20',
    wt: '#5e5a63',
    gt: '#3b333a',
    l1: '#000000',
    l2: '#000000',
    fr: '#000000',
    bk: '#050406',
  },
};
const dusk = (x, c, k = 1) => {
  const g = x.createLinearGradient(0, 0, 0, 1e3);
  g.addColorStop(0, a2(c, 0.97 * k));
  g.addColorStop(0.62, a2(c, 0.86 * k));
  g.addColorStop(1, a2(c, 0));
  x.fillStyle = g;
  x.fillRect(-80, -80, W + 160, 1080);
};
const from = (x, z, a, b, q = 0) => {
  x.translate(a, b);
  x.rotate(q);
  x.scale(z, z);
  x.translate(-a, -b);
};
function bough(x, c, life, t) {
  x.lineCap = 'round';
  x.lineJoin = 'round';
  const sw = Math.sin(t * 0.7) * 5;
  const st = (P, w) => {
    x.strokeStyle = c.t;
    x.lineWidth = w;
    x.beginPath();
    x.moveTo(P[0], P[1]);
    x.bezierCurveTo(...P.slice(2));
    x.stroke();
  };
  st([1160, 1010, 900, 1030, 760, 1150, 560, 1130 + sw], 44);
  st([560, 1130 + sw, 380, 1110, 270, 1200, 60, 1180 + sw], 24);
  st([780, 1110, 700, 1010, 600, 960, 470, 960 + sw], 20);
  st([420, 1140, 360, 1230, 330, 1290, 300, 1400 + sw], 14);
  st([690, 1120, 690, 1230, 660, 1290, 640, 1370 + sw], 15);
  st([930, 1060, 940, 1200, 900, 1330, 890, 1460 + sw], 17);
  const F = [
    [300, 1450, 84],
    [640, 1428, 96],
    [890, 1530, 104],
    [150, 1250, 64],
    [470, 1010, 58],
  ];
  const r = rng(8);
  if (life) {
    for (const [a, b] of [
      [120, 1170],
      [230, 1190],
      [340, 1160],
      [470, 1120],
      [560, 1110],
      [640, 1130],
      [720, 1080],
      [800, 1080],
      [900, 1040],
      [1e3, 1010],
      [520, 960],
      [610, 980],
      [330, 1290],
      [690, 1230],
      [930, 1200],
      [900, 1320],
      [670, 1310],
      [420, 1200],
    ])
      for (let i = 0; i < 4; i++) {
        const q = r() * TAU,
          l = 78 + r() * 50;
        x.save();
        x.translate(a + (r() - 0.5) * 60, b + sw + (r() - 0.5) * 40);
        x.rotate(q + Math.sin(t * 0.9 + a) * 0.04);
        x.fillStyle = i % 2 ? c.l : c.d;
        x.beginPath();
        x.moveTo(0, 0);
        x.quadraticCurveTo(l * 0.5, -l * 0.3, l, 0);
        x.quadraticCurveTo(l * 0.5, l * 0.3, 0, 0);
        x.fill();
        x.strokeStyle = a2(c.t, 0.35);
        x.lineWidth = 2.5;
        x.beginPath();
        x.moveTo(4, 0);
        x.lineTo(l * 0.9, 0);
        x.stroke();
        x.restore();
      }
    for (const [a, b, R] of F) {
      x.fillStyle = c.f;
      x.beginPath();
      x.arc(a, b + sw, R, 0, TAU);
      x.fill();
      x.fillStyle = a2('#5a1230', 0.4);
      x.beginPath();
      x.arc(a, b + sw, R, -0.5, Math.PI * 0.95);
      x.arc(a - R * 0.32, b + sw - R * 0.26, R * 0.98, Math.PI * 0.8, -0.35, true);
      x.fill();
      x.fillStyle = a2(c.h, 0.75);
      x.beginPath();
      x.ellipse(a - R * 0.38, b + sw - R * 0.4, R * 0.2, R * 0.3, 0.6, 0, TAU);
      x.fill();
      const y = b + sw + R * 0.94;
      fl(
        x,
        [
          [a - R * 0.2, y - 6],
          [a - R * 0.3, y + R * 0.3],
          [a - R * 0.08, y + R * 0.14],
          [a, y + R * 0.34],
          [a + R * 0.08, y + R * 0.14],
          [a + R * 0.3, y + R * 0.3],
          [a + R * 0.2, y - 6],
        ],
        mix(c.f, '#5a1230', 0.3),
      );
    }
  } else
    for (const [a, b, R] of F.slice(0, 3)) {
      const k = R * 0.44;
      x.fillStyle = mix(c.t, '#5b4a4a', 0.3);
      x.beginPath();
      x.ellipse(a, b - R * 0.5 + sw, k * 0.86, k, 0.2, 0, TAU);
      x.fill();
      fl(
        x,
        [
          [a - k * 0.3, b - R * 0.5 + k * 0.8 + sw],
          [a - k * 0.4, b - R * 0.5 + k * 1.4 + sw],
          [a, b - R * 0.5 + k * 1.1 + sw],
          [a + k * 0.4, b - R * 0.5 + k * 1.4 + sw],
          [a + k * 0.3, b - R * 0.5 + k * 0.8 + sw],
        ],
        c.t,
      );
    }
}
const SCENES = {
  // 17-18: among the fruit, looking out past a heavy bough to the low sun
  eve: () => (x, t, d) => {
    const P = PAL.eve,
      p = p01(t, d);
    x.save();
    from(x, 1.04, 540, 1300);
    back(x, P, t, { orb: () => orb(x, 250, lerp(1010, 1130, p), 84, '#fff0c4', '#ffdc9a', 0.6) });
    x.save();
    x.translate(0, 120);
    for (const [a, s, k] of [
      [80, 0.5, 1],
      [260, 0.46, 0],
      [470, 0.52, 1],
      [700, 0.46, 0],
      [920, 0.5, 1],
    ]) {
      const c = {
        ...P.b,
        t: mix(P.b.t, P.h[1], 0.4),
        d: mix(P.b.d, P.h[1], 0.42),
        l: mix(P.b.l, P.h[1], 0.42),
        f: mix(P.b.f, P.h[1], 0.3),
      };
      k ? palm(x, a, Y + 40, 250, s, c, 1, Math.sin(t * 0.8)) : tree(x, a, Y + 40, s, a, c, 1);
    }
    x.restore();
    x.fillStyle = lg(x, Y + 150, H, ['#8a5148', '#2f1b38']);
    x.fillRect(-60, Y + 150, W + 120, H);
    mist(x, Y + 160, 70, P.m, 0.4);
    x.restore();
    x.save();
    from(x, 1 + 0.06 * p, 1080, 1100);
    bough(x, { t: '#3a2036', d: '#4c5f3a', l: '#7f9148', f: '#d3422f', h: '#ffc09a' }, 1, t);
    x.restore();
  },
  // 19: from high above, the whole garden asleep, and the darkness crossing it
  night: () => (x, t, d) => {
    x.save();
    from(x, 1.05 - 0.05 * p01(t, d), 540, 1240, -0.05);
    above(x, UP.night, 1, t, -1);
    const u = lerp(1750, -650, p01(t - 0.6, d - 0.4));
    for (let k = 0; k < 6; k++) {
      const a = u + (k - 2.5) * 150,
        b = 1240 + Math.sin(k * 2) * 160,
        g = x.createRadialGradient(a, b, 0, a, b, 560);
      g.addColorStop(0, 'rgba(1,2,8,.62)');
      g.addColorStop(1, 'rgba(1,2,8,0)');
      x.fillStyle = g;
      x.fillRect(-200, 400, W + 400, H);
    }
    x.restore();
    dusk(x, '#0a1026');
  },
  // 20: the same height, the same garden, in the morning
  morn: () => (x, t, d) => {
    x.save();
    from(x, 1 + 0.03 * p01(t, d), 540, 1240, -0.05);
    above(x, UP.ash, 0, t, -1);
    x.restore();
    dusk(x, '#2c2e3c');
  },
  // 21-22: on the ground beside the tools, before sunrise
  tools: () => (x, t, d) => {
    const p = p01(t, d);
    x.fillStyle = lg(x, 0, 1500, ['#2f3757', '#545878', '#9a8592', '#e8b894', '#ffe2b2']);
    x.fillRect(0, 0, W, H);
    orb(x, 300, lerp(1500, 1400, p), 60, '#fff3cf', '#ffe0a6', 0.5);
    fl(x, hill(1440, 20, 3, 1.3), '#8f7788');
    fl(x, hill(1500, 16, 8, 1.5), '#5d4760');
    x.fillStyle = '#2c2030';
    x.fillRect(0, 1560, W, H);
    mist(x, 1550, 70, '#f2c8a4', 0.35);
    x.save();
    from(x, 1 + 0.04 * p, 540, 1700);
    sickle(x, 820, 1790, 3, -0.34, ['#57352c', '#28304a']);
    sickle(x, 1010, 1800, 2.7, -0.2, ['#4a2c28', '#222940']);
    basket(x, 330, 1800, 3.1, ['#a97545', '#5f3a2c']);
    x.restore();
    fl(x, hill(1800, 14, 22, 2.4), '#19121d');
  },
  // 23-25: from the hill, the long way down to a small shut garden far off
  road: () => (x, t, d) => {
    const p = p01(t, d);
    x.fillStyle = lg(x, 0, 1e3, ['#303a5c', '#565a7e', '#a18896', '#eabd9b', '#ffe0b0']);
    x.fillRect(0, 0, W, H);
    fl(x, hill(960, 40, 3, 1.3), '#a08a9a');
    mist(x, 1e3, 70, '#f6d6b4', 0.6);
    fl(x, hill(1030, 24, 8, 1.2), '#87708a');
    fl(x, hill(1130, 20, 5, 1.1), '#6d5872');
    const g = [610, 1120];
    fl(
      x,
      [
        [g[0] - 120, g[1] - 46],
        [g[0] + 130, g[1] - 50],
        [g[0] + 134, g[1] + 14],
        [g[0] - 124, g[1] + 16],
      ],
      '#c9a48c',
    );
    fl(
      x,
      [
        [g[0] - 20, g[1] - 52],
        [g[0] + 16, g[1] - 52],
        [g[0] + 16, g[1] + 15],
        [g[0] - 20, g[1] + 15],
      ],
      '#54404f',
    );
    mist(x, 1070, 60, '#f6d6b4', 0.75);
    fl(x, hill(1330, 34, 14, 1.2), '#54435d');
    fl(x, hill(1560, 40, 17, 1.1), '#3d3049');
    const C = (u) => [540 + Math.sin(u * 5.4 + 0.5) * lerp(26, 250, u) + lerp(50, -40, u), lerp(1140, 1960, Math.pow(u, 1.35))],
      A = [],
      B = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40,
        [a, b] = C(u),
        w = lerp(7, 110, Math.pow(u, 1.25));
      A.push([a - w, b]);
      B.unshift([a + w, b]);
    }
    fl(x, [...A, ...B], '#b89286');
    const n = 34,
      k = ((t - 0.4) / (d * 0.8)) * n;
    for (let i = 0; i < n; i++) {
      const q = cl(k - i);
      if (!q) continue;
      const u = 1 - 0.93 * (i / n),
        [a, b] = C(u),
        s = lerp(0.12, 1.3, Math.pow(u, 1.25));
      x.globalAlpha = q * 0.72;
      x.fillStyle = '#3a2a3a';
      for (const o of [-46, 34]) {
        x.beginPath();
        x.ellipse(a + (o + (i % 2 ? 13 : -13)) * s, b, 9 * s, 14 * s, 0, 0, TAU);
        x.fill();
      }
      x.globalAlpha = 1;
    }
    x.save();
    from(x, 1, 860, 1700);
    fl(
      x,
      [
        [770, 1690],
        [950, 1690],
        [908, 1766],
        [812, 1766],
      ],
      '#7a4a3e',
    );
    x.fillStyle = '#2a1a22';
    x.beginPath();
    x.ellipse(860, 1690, 90, 18, 0, 0, TAU);
    x.fill();
    x.restore();
  },
  // 26-27: standing in the dark gateway, looking in
  gate: () => (x, t, d) => {
    const P = PAL.dawn,
      o = ease((t - 0.4) / 2.4),
      p = p01(t, d);
    x.save();
    from(x, 1 + 0.1 * p, 540, 1240);
    back(x, P, t);
    garden(x, P, 0, t);
    x.fillStyle = lg(x, Y + 30, H, ['#6a6068', '#2c2933']);
    x.fillRect(-60, Y + 34, W + 120, H);
    mist(x, Y + 20, 110, P.m, 0.55);
    tree(x, 350, 1560, 1.35, 41, P.b, 0);
    tree(x, 770, 1500, 1.1, 52, P.b, 0);
    x.restore();
    const D = '#1a141d',
      w = lerp(330, 34, o);
    for (const s of [-1, 1]) {
      const e = 540 + s * 330;
      for (let i = 0; i < 4; i++) {
        const a = e - (s * w * i) / 4,
          b = e - (s * w * (i + 0.9)) / 4,
          h = o * 46 * (1 - i / 4);
        fl(
          x,
          [
            [a, 880 - (1 - i / 4) * h * 0.3],
            [b, 880],
            [b, 1980],
            [a, 1980],
          ],
          i % 2 ? '#30242e' : '#281d27',
        );
      }
    }
    fl(
      x,
      [
        [-60, -60],
        [212, -60],
        [212, 1980],
        [-60, 1980],
      ],
      D,
    );
    fl(
      x,
      [
        [868, -60],
        [1140, -60],
        [1140, 1980],
        [868, 1980],
      ],
      D,
    );
    x.fillStyle = D;
    x.beginPath();
    x.rect(-60, -60, 1200, 900);
    x.moveTo(868, 840);
    x.lineTo(212, 840);
    x.lineTo(212, 1010);
    x.quadraticCurveTo(230, 860, 540, 850);
    x.quadraticCurveTo(850, 860, 868, 1010);
    x.closePath();
    x.fill();
  },
  // 28-29: under one tree, looking up through the bare branches at the sky
  grey: () => (x, t, d) => {
    const p = p01(t, d);
    x.fillStyle = lg(x, 0, H, ['#363d4d', '#4d5361', '#7c7f88', '#b1aca6', '#d6cec0']);
    x.fillRect(0, 0, W, H);
    x.save();
    from(x, 1.06 - 0.05 * p, 540, H, 0.02 * Math.sin(t * 0.12));
    const r = rng(23);
    x.lineCap = 'round';
    x.lineJoin = 'round';
    const br = (a, b, q, l, w, n) => {
      const u = a + Math.cos(q) * l,
        v = b + Math.sin(q) * l;
      x.strokeStyle = mix('#1a161d', '#5d5a63', (5 - n) * 0.1);
      x.lineWidth = w;
      x.beginPath();
      x.moveTo(a, b);
      x.quadraticCurveTo((a + u) / 2 + (r() - 0.5) * l * 0.35, (b + v) / 2 + (r() - 0.5) * l * 0.2, u, v);
      x.stroke();
      if (n) for (const e of [-1, 1]) br(u, v, q + e * (0.25 + r() * 0.38), l * (0.66 + r() * 0.14), w * 0.58, n - 1);
    };
    for (const [a, q, l, w] of [
      [60, -1.02, 330, 64],
      [1040, -2.2, 310, 58],
      [560, -1.62, 250, 46],
    ])
      br(a, H + 60, q, l, w, 5);
    x.restore();
    dusk(x, '#3a4151', 0.85);
  },
  // 30-32: down at the soil
  hope: () => (x, t, d) => {
    const k = ease((t - d * 0.45) / (d * 0.38)),
      p = p01(t, d);
    x.fillStyle = lg(x, 0, 1420, ['#2f3e58', '#4c6078', '#8a979c', '#dcc9a6', '#f9e2b4']);
    x.fillRect(0, 0, W, H);
    orb(x, 760, lerp(1420, 1270, p), 90, '#fff4d2', '#ffe4ac', 0.55);
    x.save();
    for (const [a, s, sd] of [
      [120, 0.8, 5],
      [330, 0.62, 9],
      [930, 0.86, 12],
    ])
      tree(x, a, 1440, s, sd, { t: '#6d6570' }, 0);
    x.restore();
    mist(x, 1410, 120, '#f4dcb2', 0.75);
    fl(x, hill(1440, 16, 9, 1.8), '#4f4448');
    fl(x, hill(1560, 22, 19, 1.4), '#362d35');
    const r = rng(6);
    for (let i = 0; i < 46; i++) {
      const b = 1500 + r() * 400,
        s = 0.4 + (b - 1500) / 300;
      x.fillStyle = a2('#17121a', 0.55);
      x.beginPath();
      x.ellipse(r() * 1080, b, (12 + r() * 30) * s, (5 + r() * 8) * s, r() * 0.4, 0, TAU);
      x.fill();
    }
    x.save();
    x.translate(470, 1690);
    x.scale(2.9 * k, 2.9 * k);
    x.rotate(Math.sin(t * 0.8) * 0.02);
    x.strokeStyle = '#5f8a45';
    x.lineWidth = 8;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(0, 8);
    x.quadraticCurveTo(-10, -50, 4, -100);
    x.stroke();
    for (const [q, l, c, y] of [
      [-2.62, 80, '#6f9d4c', -50],
      [-0.5, 88, '#8dba5c', -62],
      [-1.95, 58, '#9cc867', -96],
      [-1.05, 56, '#6f9d4c', -98],
    ]) {
      x.save();
      x.translate(0, y);
      x.rotate(q);
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(l * 0.5, -25, l, 0);
      x.quadraticCurveTo(l * 0.5, 21, 0, 0);
      x.fill();
      x.strokeStyle = a2('#3f6a35', 0.6);
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(3, 0);
      x.lineTo(l * 0.86, 0);
      x.stroke();
      x.restore();
    }
    x.restore();
    x.save();
    x.translate(470, 1700);
    x.fillStyle = '#2a222a';
    x.beginPath();
    x.ellipse(0, 6, 120, 24, 0, 0, TAU);
    x.fill();
    x.restore();
    fl(x, hill(1830, 12, 22, 2.4), '#1c161f');
  },
  // 33: almost only sky; the garden is a thin line at the foot
  last: () => (x, t, d) => {
    const P = PAL.night;
    x.fillStyle = lg(x, 0, 1760, P.sky);
    x.fillRect(0, 0, W, H);
    stars(x, 190);
    mist(x, 1700, 110, '#7d8fb8', 0.3);
    fl(x, hill(1720, 14, 3, 1.3), P.h[1]);
    x.save();
    for (let i = 0; i < 9; i++)
      i % 3 === 1
        ? palm(x, 60 + i * 120, 1780, 110, 0.3, { t: '#0a0e20' }, 0)
        : tree(x, 60 + i * 120, 1780, 0.34, i + 3, { t: '#0a0e20' }, 0);
    x.restore();
    fl(x, hill(1772, 8, 12, 1.5), '#0a0e20');
  },
};
