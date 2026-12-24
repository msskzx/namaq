const pg = (d, s) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['سورة ق'],
  sub: 'الآيات ٦ إلى ١١',
  ref: 'سورة ق، الآيات ٦ إلى ١١',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 1.8,
  fps: 15,
  shade: '10,18,34',
  colors: { ink: '#fdf6e6', gold: '#f8d28c' },
  pages: { 0: pg(8.5, 70), 1: pg(9, 68), 2: pg(5, 80), 3: pg(8.5, 70), 4: pg(7, 84), 5: pg(9, 72) },
  shots: [
    { n: 'earth', shade: 0.6 },
    { n: 'rain', from: [3, -0.5], fade: 1, shade: 0.75 },
    { n: 'palms', from: [4, -0.5], fade: 1, shade: 0.7 },
    { n: 'town', from: [5, -0.5], fade: 1, shade: 0.75 },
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
const settle = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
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
  return { a, b, L };
}
const grow = (x, T, k, q = 0) => {
  if (k <= 0) return;
  x.save();
  x.translate(T.a, T.b);
  x.rotate(q);
  x.scale(0.5 + 0.5 * k, k);
  x.translate(-T.a, -T.b);
  T.L.forEach((p) => put(x, p));
  x.restore();
};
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
  return L;
};
const SCENES = {
  earth() {
    const A = sky(['#0c1634', '#152450', '#24406e', '#3a5f86'], 3),
      B = sky(['#17375a', '#2c5f7c', '#6f9aa0', '#e6c79a'], 7),
      r = rng(12),
      ST = [];
    FS = 60;
    const bl = ['#fbe9b8', '#e9eefc', '#f7cf82'].map((c) =>
      [7, 11, 16].map((k) => felt(ell(0, 0, k, k, 0.12, k), c, { sh: 9, fz: 9, c2: '#ffffff' })),
    );
    for (let i = 0; i < 74; i++) {
      const Y = 70 + Math.pow(r(), 0.9) * 1500,
        X = r() * 1040 + 20;
      if (Y > 205 && Y < 700 && X > 90 && X < 900) continue;
      ST.push([X, Y, bl[(r() * 3) | 0][r() < 0.55 ? 0 : r() < 0.7 ? 1 : 2], r()]);
    }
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
    const T = [
      [150, 1560, 0.95, 'f', 1],
      [330, 1610, 1, 'f', 2],
      [520, 1548, 0.85, 'f', 3],
      [700, 1625, 1.05, 'f', 4],
      [890, 1560, 0.95, 'f', 5],
      [1010, 1650, 1.1, 'f', 6],
      [230, 1742, 1.2, 'f', 7],
      [600, 1760, 1.25, 'f', 8],
      [850, 1752, 1.15, 'f', 9],
    ].map((a) => tuft(...a));
    return (x, t, d) => {
      const p = (i) => STORY.P[i].a,
        dn = ease((t - p(2) + 0.6) / 4),
        e = t - p(1);
      put(x, A);
      put(x, B, 0, 0, dn);
      ST.forEach(([X, Y, b, s]) => {
        const k = settle((t - s * p(0) * 0.6 - (s > 0.25 ? p(0) * 0.4 + s * 4.2 : 0)) / 0.7);
        if (k > 0) at(x, { ...b, x: b.x + X, y: b.y + Y }, X, Y, 0.4 + 0.6 * k, 0.4 + 0.6 * k, s * 6, k * (1 - dn * 0.9));
      });
      const sp = (L, s) => {
        const k = ease((e - s) / 2.2);
        if (k <= 0) return;
        x.save();
        const edge = lerp(1240, -520, k);
        x.beginPath();
        x.moveTo(1300, 1100);
        for (let y = 1100; y <= H + 60; y += 30)
          x.lineTo(edge + Math.pow((H + 60 - y) / 900, 1.4) * 420 + Math.sin(y * 0.018 + s * 9) * 16, y);
        x.lineTo(1300, H + 60);
        x.closePath();
        x.clip();
        put(x, L, 0, 26 * (1 - k));
        x.restore();
      };
      sp(far, -0.2);
      M.forEach((m, i) => {
        const k = cl((e - 2.3 - i * 0.75) / 1),
          q = k * k * (3 - 2 * k);
        if (k > 0) put(x, m, 0, -150 * (1 - q), ease(k * 1.4));
      });
      sp(G, 0.1);
      sp(G2, 0.4);
      sp(G3, 0.7);
      T.forEach((g, i) => grow(x, g, settle((e - 5 - i * 0.22) / 1.3), Math.sin(t * 1.1 + i) * 0.02));
    };
  },
  rain() {
    const A = sky(['#1c3448', '#34566a', '#6b8a92', '#b9c2b4'], 11);
    FS = 200;
    const h = felt(strip(1240, 34, 14), '#5d7f78', { c2: '#86a596', dir: 0.2 }),
      G = felt(strip(1350, 16, 15), '#8a6a48', { c2: '#b08e64', dir: 0.08 }),
      GG = felt(strip(1350, 16, 15), '#5d8a50', { c2: '#93bb6c', dir: 0.08 }),
      G2 = felt(strip(1560, 18, 16), '#74553d', { c2: '#9a7853', dir: 0.08 }),
      GG2 = felt(strip(1560, 18, 16), '#477345', { c2: '#7ba75c', dir: 0.08 }),
      G3 = felt(strip(1800, 14, 17), '#33513a', { c2: '#557a4e' });
    const C = [
        cloud(250, 860, 1.1, ['#8d9aab', '#c3cad2', '#eef0f0'], 1),
        cloud(830, 830, 1.2, ['#7b8a9e', '#b4bdc8', '#e6eaec'], 2),
        cloud(540, 960, 0.95, ['#a3aebb', '#d7dcdf', '#ffffff'], 3),
      ],
      K = [];
    const r = rng(40);
    let n = 0;
    for (const [y, s, m] of [
      [1470, 0.62, 8],
      [1560, 0.8, 7],
      [1680, 1, 6],
      [1800, 1.2, 5],
    ])
      for (let i = 0; i < m; i++)
        K.push(tuft(((i + 0.5 + (r() - 0.5) * 0.4) / m) * 1140 - 30, y + (r() - 0.5) * 24, s, (i + n) % 2 ? 'grain' : 'bush', ++n + 20));
    const D = Array.from({ length: 120 }, () => [r() * 1160 - 30, r(), 0.7 + r() * 0.6, r()]);
    return (x, t, d) => {
      put(x, A);
      const g = ease(t / 2.6);
      put(x, h);
      const w = ease((t - 3) / 3);
      put(x, G);
      put(x, GG, 0, 0, w);
      K.forEach((k, i) => {
        if (k.b < 1545) grow(x, k, settle((t - 3.4 - i * 0.08) / 2.4), Math.sin(t * 1.2 + i) * 0.02);
      });
      put(x, G2);
      put(x, GG2, 0, 0, w);
      K.forEach((k, i) => {
        if (k.b >= 1545) grow(x, k, settle((t - 3.4 - i * 0.08) / 2.4), Math.sin(t * 1.2 + i) * 0.02);
      });
      put(x, G3);
      const f = ease((t - 1.6) / 1.4) * (1 - 0.45 * ease((t - 6) / 2));
      x.lineCap = 'round';
      for (const [a, u, s, q] of D) {
        if (q > f) continue;
        const v = (u + t * s * 0.62) % 1,
          y = 960 + v * 980,
          l = 40 * s;
        x.globalAlpha = Math.min(1, v * 7) * 0.8;
        x.strokeStyle = 'rgba(8,20,36,.35)';
        x.lineWidth = 6;
        x.beginPath();
        x.moveTo(a + 3, y + 4);
        x.lineTo(a + 1, y + l + 4);
        x.stroke();
        x.strokeStyle = q < 0.5 ? '#dfeaf0' : '#b8d3e2';
        x.lineWidth = 4.4;
        x.beginPath();
        x.moveTo(a, y);
        x.quadraticCurveTo(a + 4 * Math.sin(q * 9), y + l / 2, a - 2, y + l);
        x.stroke();
      }
      x.globalAlpha = 1;
      [
        [-760, 1],
        [760, 1],
        [0, 0],
      ].forEach(([dx], i) =>
        C[i].forEach((p, j) =>
          put(
            x,
            p,
            dx * (1 - g) + Math.sin(t * 0.5 + i + j) * 4,
            (i === 2 ? -90 * (1 - ease((t - 0.8) / 2)) : 0) + Math.sin(t * 0.7 + j) * 3,
            i === 2 ? ease((t - 0.8) / 1.6) : 1,
          ),
        ),
      );
    };
  },
  palms() {
    const A = sky(['#1d4f6b', '#357a8e', '#7fb0ab', '#f2d6a0'], 13);
    FS = 300;
    const G = felt(strip(3040, 16, 18, 3500), '#4f7a48', { c2: '#86ae60' }),
      h = felt(strip(2900, 40, 19, 3500), '#6d9583', { c2: '#93b59d' });
    const palm = (a, top, s, sd) => {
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
            N.push(
              felt(
                ell(a + e * (46 + i * 25 - j * 4) * s, top + (52 + j * 27 + (i % 2) * 9) * s, 16 * s, 19 * s, 0.08, i + j),
                j % 2 ? '#e9b34a' : '#f6d58a',
                { c2: '#fff0c0', sh: 6, fz: 6 },
              ),
            );
      return { a, top, L, F, N, s };
    };
    const PM = [palm(850, 1130, 0.62, 3), palm(170, 1010, 0.72, 2), palm(520, 880, 1, 1)];
    return (x, t, d) => {
      put(x, A);
      const p = ease((t - 0.3) / 4.6),
        cy = lerp(-960, -150, p);
      x.save();
      x.translate(0, -cy);
      put(x, h, 0, cy * 0.35);
      put(x, G);
      PM.forEach((m, j) => {
        x.save();
        x.translate(0, j < 2 ? cy * 0.12 : 0);
        m.L.forEach((q) => put(x, q));
        m.F.forEach(([f, i]) => at(x, f, m.a, m.top, 1, 1, Math.sin(t * 1 + i * 0.7 + j) * 0.022));
        m.N.forEach((q, i) => {
          const k = settle((t - 3.4 - i * 0.035 - j * 0.1) / 0.8);
          if (k > 0) at(x, q, q.x + q.w / 2, q.y + q.h / 2, k);
        });
        x.restore();
      });
      put(x, G, 0, 60);
      x.restore();
    };
  },
  town() {
    const A = sky(['#4a4a58', '#7b7672', '#b3a48e', '#e0cba0'], 17),
      B = sky(['#1b4a66', '#34778e', '#86b7ae', '#f6dca6'], 18);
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
    const r = rng(70),
      K = [];
    let n = 0;
    for (const [y, s, m] of [
      [1520, 0.7, 7],
      [1660, 0.95, 6],
      [1800, 1.2, 5],
    ])
      for (let i = 0; i < m; i++)
        K.push(
          tuft(((i + 0.5 + (r() - 0.5) * 0.4) / m) * 1140 - 30, y + (r() - 0.5) * 24, s, ['f', 'bush', 'grain'][(i * 2 + n) % 3], ++n + 60),
        );
    return (x, t, d) => {
      const k = ease((t - 2.6) / 4.2),
        u = (p, y) => {
          const X = 1240 - 1460 * ease((t - 2.6 - y * 0.25) / 3.6);
          x.save();
          x.beginPath();
          x.moveTo(1300, -50);
          for (let b = -50; b <= H + 50; b += 60) x.lineTo(X + Math.sin(b * 0.02 + y) * 46, b);
          x.lineTo(1300, H + 50);
          x.closePath();
          x.clip();
          put(x, p);
          x.restore();
        };
      put(x, A);
      put(x, B, 0, 0, k);
      D.forEach(([a, b], i) => {
        put(x, a);
        u(b, i);
        if (i === 1) hs.forEach((h) => h.forEach((p) => put(x, p)));
        K.forEach((g, j) => {
          if ((i === 1 && g.b < 1580) || (i === 2 && g.b >= 1580 && g.b < 1740) || (i === 3 && g.b >= 1740))
            grow(x, g, settle((t - 3.2 - (1 - g.a / 1140) * 2.8) / 1.5), Math.sin(t * 1.1 + j) * 0.02);
        });
      });
    };
  },
};
