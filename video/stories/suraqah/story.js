TEXT[TEXT.length - 1] += ' …»';
const STORY = {
  title: ['أمان', 'سراقة'],
  ts: 190,
  sub: 'صحيح البخاري ٣٩٠٦',
  ref: 'صحيح البخاري ٣٩٠٦',
  isnad: 1,
  hold: 1.8,
  flat: 1,
  pace: [1.55, 0.215],
  colors: { ink: '#2a1713', gold: '#73340f' },
  pages: { 0: { s: 60, d: 5.6 }, 8: { d: 3.6 }, 13: { d: 6 }, 19: { d: 4.6 } },
  shots: [{ n: 'scroll' }],
};
const PX = 56,
  PY = 858,
  PW = 968,
  PH = 850,
  L = 9400;
const C = {
  sand: '#ecd3a0',
  sand2: '#dcb87e',
  sand3: '#c79a62',
  mauve: '#a98aa6',
  blue: '#6f93ad',
  rose: '#d39a86',
  green: '#7d9a6a',
  sea: '#2f6f8f',
  lapis: '#27457e',
  verm: '#b5402f',
  mal: '#3f7a5e',
  dark: '#4a2a26',
  cream: '#f4e6c4',
};
const paperL = (() => {
  const x = cv(W, H);
  const g = x.createRadialGradient(540, 900, 300, 540, 960, 1250);
  g.addColorStop(0, '#f3e4c3');
  g.addColorStop(0.7, '#ead5aa');
  g.addColorStop(1, '#c9a873');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) {
    x.globalAlpha = 0.24;
    x.fillStyle = x.createPattern(PIG[i], 'repeat');
    x.fillRect(0, 0, W, H);
  }
  x.globalAlpha = 1;
  const r = rng(5);
  x.strokeStyle = 'rgba(120,80,40,.10)';
  for (let i = 0; i < 900; i++) {
    const a = r() * W,
      b = r() * H,
      q = r() * TAU,
      l = 8 + r() * 30;
    x.lineWidth = 0.6 + r();
    x.beginPath();
    x.moveTo(a, b);
    x.lineTo(a + Math.cos(q) * l, b + Math.sin(q) * l);
    x.stroke();
  }
  return x.c;
})();
function rocks(x, cx, y, w, h, seed, cols) {
  const r = rng(seed),
    n = Math.round(w / 46);
  const A = [];
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * 2 - 1,
      k = 1 - u * u * 0.8;
    A.push([cx + (u * w) / 2 + (r() - 0.5) * 30, h * (k * (0.6 + r() * 0.5)), 34 + r() * 34, r()]);
  }
  A.sort((a, b) => b[1] - a[1]);
  A.forEach(([a, hh, ww, q], i) => {
    const ln = (r() - 0.5) * 40,
      P = spl([
        [a - ww, y],
        [a - ww * 1.05, y - hh * 0.45],
        [a - ww * 0.5 + ln, y - hh * 0.86],
        [a + ln, y - hh],
        [a + ww * 0.55 + ln, y - hh * 0.8],
        [a + ww * 0.95, y - hh * 0.38],
        [a + ww, y],
      ]);
    wash(x, P, cols[i % cols.length], { edge: 0.2 });
    for (let j = 1; j < 4; j++) {
      const v = j / 4;
      pen(
        x,
        spl(
          [
            [a - ww * (1 - v) * 0.8, y - hh * 0.1],
            [a - ww * (1 - v) * 0.7 + ln * 0.5, y - hh * 0.5],
            [a + ln * 0.9 - ww * (1 - v) * 0.3, y - hh * (0.86 - 0.1 * j)],
          ],
          false,
        ),
        1.6,
        INK,
        false,
        0.45,
      );
    }
  });
}
function tuft(x, a, b, s, r) {
  for (let i = 0; i < 6; i++) {
    const q = -Math.PI / 2 + (i - 2.5) * 0.24;
    pen(
      x,
      spl(
        [
          [a, b],
          [a + Math.cos(q) * 14 * s, b + Math.sin(q) * 18 * s],
          [a + Math.cos(q) * 30 * s, b + Math.sin(q) * 30 * s],
        ],
        false,
      ),
      2.6 * s,
      C.mal,
      false,
      0.9,
    );
  }
  if (r < 0.4)
    for (let i = 0; i < 3; i++) {
      x.fillStyle = r < 0.2 ? C.verm : '#f4e6c4';
      x.beginPath();
      x.arc(a + (i - 1) * 13 * s, b - (30 + (i % 2) * 8) * s, 4 * s, 0, TAU);
      x.fill();
    }
}
function acacia(x, a, b, s) {
  wash(
    x,
    spl([
      [a - 10 * s, b],
      [a - 6 * s, b - 90 * s],
      [a - 46 * s, b - 170 * s],
      [a - 40 * s, b - 176 * s],
      [a, b - 108 * s],
      [a + 44 * s, b - 182 * s],
      [a + 50 * s, b - 176 * s],
      [a + 9 * s, b - 92 * s],
      [a + 12 * s, b],
    ]),
    '#7a4a34',
    { ink: 2.4 },
  );
  [
    [0, -196, 112, 34, C.mal],
    [-62, -180, 60, 26, '#557f52'],
    [66, -184, 64, 27, '#6a9058'],
    [6, -214, 72, 24, '#86a565'],
  ].forEach(([p, q, w, h, c], i) =>
    wash(x, ell(a + p * s, b + q * s, w * s, h * s), c, {
      ink: 2.2,
      deco: (z, r) => {
        z.strokeStyle = 'rgba(25,45,25,.5)';
        z.lineWidth = 1.6;
        for (let k = 0; k < 26 * s; k++) {
          const u = a + (p + (r() * 2 - 1) * w) * s,
            v = b + (q + (r() * 2 - 1) * h) * s;
          z.beginPath();
          z.arc(u, v, 6 * s, 3.4, 6);
          z.stroke();
        }
      },
    }),
  );
}
function palm(x, a, b, h, s) {
  wash(
    x,
    spl([
      [a - 9 * s, b],
      [a - 5 * s, b - h * 0.5],
      [a + 2 * s, b - h],
      [a + 11 * s, b - h],
      [a + 7 * s, b - h * 0.5],
      [a + 10 * s, b],
    ]),
    '#8a5a3c',
    {
      ink: 2.2,
      deco: (z) => {
        z.strokeStyle = 'rgba(40,20,10,.55)';
        z.lineWidth = 2;
        for (let y = b; y > b - h; y -= 11 * s) {
          z.beginPath();
          z.moveTo(a - 12 * s, y);
          z.lineTo(a, y + 6 * s);
          z.lineTo(a + 16 * s, y);
          z.stroke();
        }
      },
    },
  );
  for (let i = 0; i < 9; i++) {
    const q = -Math.PI * (0.02 + (0.96 * i) / 8),
      l = 92 * s,
      ex = a + 6 * s + Math.cos(q) * l,
      ey = b - h + Math.sin(q) * l * 0.6 + 30 * s * Math.abs(Math.cos(q)),
      mx = a + 6 * s + Math.cos(q) * l * 0.5,
      my = b - h + Math.sin(q) * l * 0.62 - 12 * s;
    wash(
      x,
      spl([
        [a + 6 * s, b - h],
        [mx, my - 10 * s],
        [ex, ey],
        [mx, my + 8 * s],
      ]),
      i % 2 ? C.mal : '#5d8a55',
      { ink: 1.8 },
    );
  }
}
function tent(x, a, b, s, cols, open = 1) {
  const P = (q) => q.map(([u, v]) => [a + u * s, b + v * s]);
  wash(
    x,
    P(
      spl(
        [
          [-250, 0],
          [-214, -60],
          [-150, -108],
          [-120, -122],
          [-60, -102],
          [0, -136],
          [60, -104],
          [126, -126],
          [160, -104],
          [216, -58],
          [252, 0],
        ],
        false,
      ),
    ),
    cols[0],
    {
      ink: 3.4,
      deco: (z) => {
        for (let i = 0; i < 5; i++) {
          z.strokeStyle = cols[1 + (i % 2)];
          z.lineWidth = (i % 2 ? 7 : 15) * s;
          z.beginPath();
          for (let u = -260; u <= 260; u += 20) z.lineTo(a + u * s, b + (-20 - i * 24 - 10 * Math.sin(u * 0.026)) * s);
          z.stroke();
        }
      },
    },
  );
  if (open) {
    wash(
      x,
      P(
        spl(
          [
            [-92, 0],
            [-78, -54],
            [-20, -84],
            [40, -78],
            [74, -46],
            [86, 0],
          ],
          false,
        ),
      ),
      '#33201f',
      { ink: 2.6 },
    );
    wash(
      x,
      P([
        [-92, 0],
        [-78, -54],
        [-52, -66],
        [-60, 0],
      ]),
      cols[1],
      { ink: 2.2 },
    );
  }
  for (const [u, v] of [
    [-330, 16],
    [330, 14],
  ])
    pen(
      x,
      P([
        [u < 0 ? -214 : 216, -58],
        [u, v],
      ]),
      2,
      INK,
      false,
      0.8,
    );
  for (const u of [-120, 0, 126])
    pen(
      x,
      P([
        [u, -122],
        [u + 2, -150],
      ]),
      4,
      INK,
      false,
    );
}
function rug(x, a, b, w, h, c1, c2) {
  const sk = h * 1.1,
    P = [
      [a - w, b],
      [a + w, b],
      [a + w - sk, b - h],
      [a - w + sk, b - h],
    ];
  wash(x, P, c1, {
    ink: 2.8,
    deco: (z) => {
      z.strokeStyle = c2;
      z.lineWidth = 5;
      const Q = [
        [a - w + 26, b - 7],
        [a + w - 26, b - 7],
        [a + w - sk - 8, b - h + 7],
        [a - w + sk + 8, b - h + 7],
      ];
      tr(z, Q);
      z.closePath();
      z.stroke();
      for (let i = -4; i <= 4; i++) {
        z.beginPath();
        const u = a + i * w * 0.17,
          v = b - h / 2;
        z.moveTo(u - 12, v);
        z.lineTo(u, v - 8);
        z.lineTo(u + 12, v);
        z.lineTo(u, v + 8);
        z.closePath();
        z.stroke();
      }
    },
  });
}
function bag(x, a, b, s, c, c2) {
  const P = spl([
    [a - 62 * s, b],
    [a - 74 * s, b - 50 * s],
    [a - 40 * s, b - 96 * s],
    [a - 14 * s, b - 104 * s],
    [a + 14 * s, b - 104 * s],
    [a + 42 * s, b - 94 * s],
    [a + 72 * s, b - 48 * s],
    [a + 60 * s, b],
  ]);
  wash(x, P, c, {
    ink: 3,
    deco: (z) => {
      z.strokeStyle = c2;
      z.lineWidth = 8 * s;
      for (const v of [-24, -52]) {
        z.beginPath();
        z.moveTo(a - 90 * s, b + v * s);
        z.quadraticCurveTo(a, b + (v + 20) * s, a + 90 * s, b + v * s);
        z.stroke();
      }
    },
  });
  wash(
    x,
    spl([
      [a - 14 * s, b - 102 * s],
      [a - 28 * s, b - 128 * s],
      [a, b - 120 * s],
      [a + 28 * s, b - 130 * s],
      [a + 14 * s, b - 102 * s],
    ]),
    c,
    { ink: 2.4 },
  );
}
function arrow(x, a, b, l, q, c) {
  x.save();
  x.translate(a, b);
  x.rotate(q);
  wash(
    x,
    [
      [0, -3.5],
      [l, -3],
      [l, 3],
      [0, 3.5],
    ],
    '#c98f52',
    { ink: 2 },
  );
  for (const s of [-1, 1])
    wash(
      x,
      [
        [4, s * 3],
        [-8, s * 15],
        [34, s * 15],
        [44, s * 3],
      ],
      c,
      { ink: 1.8 },
    );
  x.restore();
}
function hoof(x, a, b, s, q) {
  x.save();
  x.translate(a, b);
  x.scale(1, 0.55);
  x.rotate(q);
  x.globalAlpha = 0.85;
  wash(
    x,
    spl([
      [12 * s, -13 * s],
      [-6 * s, -16 * s],
      [-19 * s, -7 * s],
      [-19 * s, 7 * s],
      [-6 * s, 16 * s],
      [12 * s, 13 * s],
      [0, 7 * s],
      [-6 * s, 0],
      [0, -7 * s],
    ]),
    '#a87444',
    { ink: 2, edge: 0.3 },
  );
  x.restore();
}
const GX = 430;
const T = {
  tents: 8560,
  spear0: 8090,
  spear1: 7480,
  hill: 6960,
  run0: 6760,
  run1: 5990,
  fall: 5760,
  lots: 5420,
  run2: 5130,
  run3: 4140,
  sink: 3860,
  lots2: 3280,
  run4: 3560,
  run5: 2960,
  packs: 2420,
  letter: 1590,
  road: 520,
};
const scroll = () => {
  const far = cv((PW + L * 0.28) | 0, PH),
    mid = cv((PW + L * 0.6) | 0, PH),
    gr = cv(L, PH);
  const fw = far.c.width,
    mw = mid.c.width;
  leaf(
    far,
    [
      [0, 0],
      [fw, 0],
      [fw, GX + 20],
      [0, GX + 20],
    ],
    { ink: 0 },
  );
  {
    const r = rng(8);
    for (let i = 0; i < 15; i++) {
      const a = 100 + (i * fw) / 15 + r() * 80,
        b = 70 + r() * 140,
        s = 0.7 + r() * 0.6;
      wash(
        far,
        spl([
          [a - 130 * s, b + 8],
          [a - 80 * s, b - 18 * s],
          [a - 46 * s, b - 10 * s],
          [a - 14 * s, b - 40 * s],
          [a + 30 * s, b - 22 * s],
          [a + 66 * s, b - 30 * s],
          [a + 90 * s, b - 6 * s],
          [a + 160 * s, b + 2],
          [a + 70 * s, b + 16 * s],
          [a, b + 10 * s],
          [a - 60 * s, b + 18 * s],
        ]),
        i % 2 ? '#f6ecd2' : '#c5d3d3',
        { ink: 2 },
      );
    }
    const h = ridge(0, fw, GX - 46, 130, 21, 34);
    wash(far, [...h, [fw, GX + 30], [0, GX + 30]], '#b89ab0', { ink: 2.6 });
    const h2 = ridge(0, fw, GX - 10, 86, 27, 30);
    wash(far, [...h2, [fw, GX + 30], [0, GX + 30]], '#8fa6ad', { ink: 2.6 });
  }
  const sx = 8e3 * 0.28 + 0;
  const seaR = sx + 40;
  wash(
    far,
    spl(
      [
        [-20, GX - 38],
        [seaR * 0.5, GX - 40],
        [seaR - 120, GX - 36],
        [seaR, GX - 8],
        [seaR - 60, GX + 60],
        [-20, GX + 80],
      ],
      true,
      12,
    ),
    C.sea,
    {
      ink: 2.8,
      deco: (z, r) => {
        z.lineWidth = 2;
        for (let y = GX - 32; y < GX + 80; y += 9) {
          z.strokeStyle = r() < 0.35 ? 'rgba(240,208,126,.8)' : 'rgba(220,238,236,.5)';
          for (let a = 0; a < seaR; a += 26) {
            z.beginPath();
            z.arc(a + (y % 2) * 13 + r() * 6, y, 11, 3.5, 5.9);
            z.stroke();
          }
        }
      },
    },
  );
  {
    const band = (y, c, s) => {
      const r2 = rng(s),
        P = [];
      for (let a = -60; a <= L + 120; a += 170) P.push([a, y + (r2() - 0.5) * 26]);
      wash(gr, [...spl(P, false, 14), [L + 120, PH + 40], [-60, PH + 40]], c, { ink: 2.4, edge: 0.1 });
    };
    band(GX + 34, C.sand, 3);
    band(GX + 176, '#e3c48c', 5);
    band(GX + 330, C.sand2, 7);
    const r = rng(15);
    for (let i = 0; i < 120; i++) {
      const a = r() * L,
        b = GX + 70 + Math.pow(r(), 0.8) * 330,
        s = 0.55 + (b - GX) / 420;
      if ([T.sink, T.lots, T.lots2, T.fall].some((k) => Math.abs(a - k) < 260) && b < GX + 330) continue;
      if (r() < 0.62) tuft(gr, a, b, s, r());
      else
        wash(
          gr,
          spl([
            [a - 20 * s, b],
            [a - 14 * s, b - 13 * s],
            [a + 3 * s, b - 18 * s],
            [a + 19 * s, b - 9 * s],
            [a + 22 * s, b],
          ]),
          [C.mauve, C.blue, C.rose][(r() * 3) | 0],
          { ink: 2 },
        );
    }
  }
  {
    const M = (k) => k * 0.6 + PW * 0.2;
    const r = rng(33);
    const Rk = [
      [8950, 300, 190],
      [7820, 240, 130],
      [7300, 330, 150],
      [6e3, 260, 140],
      [5e3, 300, 160],
      [3050, 320, 170],
      [1900, 280, 150],
      [1150, 360, 190],
      [60, 300, 170],
    ];
    Rk.forEach(([k, w, h], i) =>
      rocks(
        mid,
        M(k),
        GX + 56,
        w,
        h,
        70 + i,
        [
          [C.mauve, C.blue, C.rose],
          [C.rose, '#c9a57e', C.mauve],
          [C.blue, C.green, C.mauve],
        ][i % 3],
      ),
    );
    [
      [8300, 0.95],
      [6350, 0.9],
      [4650, 1],
      [2650, 0.95],
      [1550, 0.85],
    ].forEach(([k, s]) => acacia(mid, M(k), GX + 60, s));
    [
      [760, 170, 1],
      [660, 210, 1.1],
      [430, 180, 1],
      [330, 150, 0.9],
    ].forEach(([k, h, s]) => palm(mid, M(k), GX + 62, h, s));
  }
  tent(gr, T.tents + 330, GX + 196, 1.02, [C.dark, '#8c4a3c', '#d9b980']);
  tent(gr, T.tents - 190, GX + 226, 1.22, ['#7b3a34', C.cream, C.lapis]);
  rug(gr, T.tents + 60, GX + 348, 220, 64, C.verm, '#f0cf8a');
  bag(gr, T.tents + 330, GX + 330, 0.62, C.lapis, '#e8c57a');
  {
    const a = T.hill,
      P = spl(
        [
          [a - 330, GX + 190],
          [a - 250, GX + 70],
          [a - 130, GX - 24],
          [a + 10, GX - 64],
          [a + 140, GX - 18],
          [a + 250, GX + 84],
          [a + 340, GX + 190],
        ],
        false,
      );
    wash(gr, P, '#cf9a78', { ink: 3.2 });
    for (let i = 1; i < 6; i++)
      pen(
        gr,
        spl(
          [
            [a - 300 + i * 30, GX + 180 - i * 8],
            [a - 120 + i * 14, GX + 30 + i * 22],
            [a + 30, GX - 10 + i * 34],
            [a + 200 - i * 10, GX + 60 + i * 22],
          ],
          false,
        ),
        1.8,
        INK,
        false,
        0.4,
      );
    rocks(gr, a + 250, GX + 196, 160, 86, 5, [C.mauve, C.rose, C.blue]);
    tuft(gr, a - 40, GX - 52, 1, 0.1);
    tuft(gr, a + 90, GX - 34, 1, 0.6);
  }
  {
    const a = T.lots,
      b = GX + 246;
    gr.save();
    gr.translate(a + 120, b);
    gr.rotate(-0.5);
    wash(
      gr,
      spl([
        [-34, 96],
        [-40, -60],
        [-34, -92],
        [34, -92],
        [40, -60],
        [34, 96],
        [0, 110],
      ]),
      '#8f3f34',
      {
        ink: 3.2,
        deco: (z) => {
          z.strokeStyle = '#e8c57a';
          z.lineWidth = 7;
          for (const y of [-66, 20, 74]) {
            z.beginPath();
            z.moveTo(-50, y);
            z.lineTo(50, y);
            z.stroke();
          }
        },
      },
    );
    gr.restore();
  }
  rug(gr, T.packs + 20, GX + 356, 270, 56, '#8f3f44', '#e8c57a');
  bag(gr, T.packs - 130, GX + 330, 1.12, C.lapis, '#e8c57a');
  bag(gr, T.packs + 30, GX + 342, 1, '#a5643f', '#f4e6c4');
  bag(gr, T.packs + 170, GX + 330, 0.86, C.mal, '#e8c57a');
  {
    const a = T.letter,
      b = GX + 300;
    rug(gr, a, b + 76, 340, 150, '#27457e', '#e8c57a');
    wash(
      gr,
      spl([
        [a - 150, b + 30],
        [a - 128, b - 20],
        [a - 90, b - 48],
        [a + 20, b - 54],
        [a + 96, b - 44],
        [a + 124, b - 8],
        [a + 112, b + 34],
        [a + 30, b + 46],
        [a - 70, b + 44],
      ]),
      '#c98f5a',
      {
        ink: 3.4,
        deco: (z) => {
          z.strokeStyle = 'rgba(60,25,15,.75)';
          z.lineCap = 'round';
          z.lineWidth = 5;
          for (let i = 0; i < 4; i++) {
            z.beginPath();
            z.moveTo(a + 92 - i * 4, b - 28 + i * 17);
            z.lineTo(a - 96 + i * 9 + (i === 3 ? 70 : 0), b - 28 + i * 17);
            z.stroke();
          }
        },
      },
    );
    wash(
      gr,
      spl([
        [a + 178, b + 38],
        [a + 170, b],
        [a + 190, b - 24],
        [a + 230, b - 24],
        [a + 250, b],
        [a + 242, b + 38],
      ]),
      C.dark,
      { ink: 3 },
    );
    wash(gr, ell(a + 210, b - 24, 24, 8), '#120b0d', { ink: 2.4 });
    gr.save();
    gr.translate(a - 176, b + 52);
    gr.rotate(-0.7);
    wash(
      gr,
      [
        [0, -6],
        [190, -5],
        [214, 0],
        [190, 5],
        [0, 6],
      ],
      '#d8a863',
      { ink: 2.4 },
    );
    gr.restore();
  }
  {
    const a = T.road;
    wash(
      gr,
      spl([
        [a + 520, PH + 20],
        [a + 360, GX + 300],
        [a + 120, GX + 210],
        [a + 150, GX + 130],
        [a + 30, GX + 80],
        [a - 30, GX + 40],
        [a + 4, GX + 40],
        [a + 90, GX + 82],
        [a + 226, GX + 134],
        [a + 220, GX + 196],
        [a + 520, GX + 270],
        [a + 800, PH + 20],
      ]),
      '#f3e0b4',
      { ink: 2.6 },
    );
  }
  const prints = [];
  const lane = (x0, x1) => {
    const r = rng(x0 | 0);
    for (let a = x0, i = 0; a > x1; a -= 88, i++) {
      for (const [d, e] of [
        [0, 0],
        [34, 26],
        [70, 6],
        [104, 34],
      ].slice(0, i % 2 ? 2 : 4))
        prints.push([a - d, GX + 262 + e + Math.sin(a * 4e-3) * 26 + (r() - 0.5) * 8, 1 + (r() - 0.5) * 0.1]);
    }
  };
  lane(T.run0, T.run1);
  lane(T.run2, T.run3);
  lane(T.run4, T.run5);
  const hp = (() => {
    const x = cv(60, 60);
    x.translate(30, 30);
    hoof(x, 0, 0, 1.15, 0);
    return x.c;
  })();
  const sun = (() => {
    const x = cv(260, 260);
    x.translate(130, 130);
    for (let i = 0; i < 24; i++) {
      x.save();
      x.rotate((i / 24) * TAU);
      wash(
        x,
        spl([
          [62, -9],
          [92, -4],
          [i % 2 ? 120 : 106, 0],
          [92, 4],
          [62, 9],
        ]),
        i % 2 ? '#e9c469' : C.verm,
        { ink: 1.6 },
      );
      x.restore();
    }
    leaf(x, ell(0, 0, 62, 62), { ink: 3 });
    pen(x, ell(0, 0, 50, 50), 1.8, C.verm);
    return x.c;
  })();
  const spear = (() => {
    const x = cv(640, 90);
    x.translate(20, 45);
    wash(
      x,
      [
        [0, -6],
        [520, -5],
        [520, 5],
        [0, 6],
      ],
      '#9a5f38',
      { ink: 2.4 },
    );
    wash(
      x,
      [
        [-16, 0],
        [4, -9],
        [30, -7],
        [30, 7],
        [4, 9],
      ],
      '#6f7f8a',
      { ink: 2.4 },
    );
    wash(
      x,
      spl([
        [516, -7],
        [548, -20],
        [606, 0],
        [548, 20],
        [516, 7],
      ]),
      '#a9b7bb',
      { ink: 2.8 },
    );
    for (const u of [492, 502])
      pen(
        x,
        [
          [u, -7],
          [u, 7],
        ],
        4,
        C.verm,
        false,
      );
    return x.c;
  })();
  const puff = [0, 1, 2, 3].map((i) => {
    const x = cv(320, 320),
      r = rng(i + 60);
    x.translate(160, 160);
    const A = [];
    const n = 7;
    for (let k = 0; k < n; k++) {
      const q = (k / n) * TAU + r() * 0.3;
      A.push([Math.cos(q) * 66, Math.sin(q) * 56, 46 + r() * 22]);
    }
    A.push([0, 0, 74]);
    const c = ['#efe3c8', '#dfcba6', '#cfb48e', '#f6eeda'][i];
    x.fillStyle = INK;
    for (const [a, b, R] of A) {
      x.beginPath();
      x.arc(a, b, R + 3, 0, TAU);
      x.fill();
    }
    x.fillStyle = c;
    for (const [a, b, R] of A) {
      x.beginPath();
      x.arc(a, b, R, 0, TAU);
      x.fill();
    }
    x.save();
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = x.createPattern(PIG[i % 3], 'repeat');
    x.fillRect(-160, -160, 320, 320);
    x.restore();
    const Q = [],
      q0 = r() * 6;
    for (let k = 0; k < 22; k++) {
      const R = 10 + k * 2.6;
      Q.push([Math.cos(q0 + k * 0.42) * R, Math.sin(q0 + k * 0.42) * R * 0.9]);
    }
    pen(x, Q, 3, INK, false, 0.6);
    return x.c;
  });
  const at = (i) => STORY.P[i].a;
  const K = [
    [0, T.tents + 60],
    [at(1), T.tents + 110],
    [at(1) + 1.6, T.tents + 190],
    [at(2), T.tents + 170],
    [at(2) + 1.6, T.tents - 20],
    [at(3) + 1.2, T.tents - 90],
    [at(3) + 3.6, 7700],
    [at(4), 7660],
    [at(4) + 1.8, T.tents - 180],
    [at(5), T.tents - 190],
    [at(5) + 3.5, T.tents - 330],
    [at(6), T.spear0 + 20],
    [at(7) - 0.4, T.spear1 - 60],
    [at(7) + 0.5, T.hill - 10],
    [at(8) - 0.2, T.run1 + 30],
    [at(8) + 1.2, T.fall],
    [at(9) - 0.2, T.fall - 30],
    [at(9) + 1.3, T.lots + 20],
    [at(10), T.lots - 20],
    [at(11) - 0.3, T.run3 + 30],
    [at(11) + 0.9, T.sink],
    [at(14) - 0.2, T.sink - 30],
    [at(14) + 1.2, T.lots2],
    [at(15), T.lots2 - 120],
    [at(16), T.packs + 260],
    [at(16) + 1.4, T.packs + 20],
    [at(17) + 1, T.packs - 60],
    [at(18), T.letter + 230],
    [at(18) + 1.3, T.letter],
    [at(19) - 0.2, T.letter - 40],
    [at(19) + 2.2, T.road + 60],
    [STORY.END + 3, T.road + 10],
  ];
  const cx = (t) => {
    let i = 0;
    while (i < K.length - 2 && t >= K[i + 1][0]) i++;
    const m = (j) => {
      const a2 = K[Math.max(0, j - 1)],
        b2 = K[Math.min(K.length - 1, j + 1)];
      const s1 = j > 0 ? (K[j][1] - a2[1]) / (K[j][0] - a2[0]) : 0,
        s2 = j < K.length - 1 ? (b2[1] - K[j][1]) / (b2[0] - K[j][0]) : 0;
      return s1 * s2 <= 0 ? 0 : (2 * s1 * s2) / (s1 + s2);
    };
    const [a, p] = K[i],
      [b, q] = K[i + 1],
      h = b - a,
      u = cl((t - a) / h),
      u2 = u * u,
      u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * q + (u3 - u2) * h * m(i + 1);
  };
  const ZK = [
    [0, 1.12],
    [at(1), 1.2],
    [at(1) + 1.6, 1.5],
    [at(2), 1.52],
    [at(2) + 1.6, 1.2],
    [at(3) + 1, 1.22],
    [at(3) + 3.6, 1.12],
    [at(4), 1.14],
    [at(4) + 1.8, 1.4],
    [at(5) + 3, 1.45],
    [at(6), 1.25],
    [at(7), 1.25],
    [at(7) + 1, 1.1],
    [at(8), 1.12],
    [at(8) + 1, 1.3],
    [at(9) + 1.5, 1.4],
    [at(10), 1.4],
    [at(10) + 1.4, 1.12],
    [at(11) - 0.2, 1.12],
    [at(11) + 1.4, 1.42],
    [at(13), 1.36],
    [at(13) + 2, 1.12],
    [at(14), 1.12],
    [at(14) + 1.5, 1.34],
    [at(15) + 1, 1.16],
    [at(16), 1.18],
    [at(16) + 1.6, 1.4],
    [at(17), 1.4],
    [at(18), 1.3],
    [at(18) + 1.5, 1.5],
    [at(19) - 0.2, 1.46],
    [at(19) + 2.4, 1.14],
    [STORY.END + 3, 1.12],
  ];
  const zz = (t) => {
    let i = 0;
    while (i < ZK.length - 2 && t >= ZK[i + 1][0]) i++;
    return lerp(ZK[i][1], ZK[i + 1][1], ease((t - ZK[i][0]) / (ZK[i + 1][0] - ZK[i][0])));
  };
  const frame = (() => {
    const x = cv(W, H);
    const R = (d, w, c) => {
      x.strokeStyle = c;
      x.lineWidth = w;
      x.strokeRect(PX - d, PY - d, PW + 2 * d, PH + 2 * d);
    };
    R(5, 10, '#c9973a');
    R(0, 2.4, INK);
    R(11, 2.4, INK);
    R(18, 3, C.lapis);
    R(24, 1.6, C.verm);
    return x.c;
  })();
  return (x, t) => {
    const X0 = cx(t) - PW / 2,
      q = (k, o = 0) => -X0 * k + o;
    x.drawImage(paperL, 0, 0);
    x.save();
    x.beginPath();
    x.rect(PX, PY, PW, PH);
    x.clip();
    x.translate(PX, PY);
    const Z = zz(t),
      FX = PW / 2,
      FY = GX + lerp(0, 250, cl((Z - 1.1) / 0.4) * 0.8 + 0.2);
    x.translate(FX, FY);
    x.scale(Z, Z);
    x.translate(-FX, -FY);
    x.drawImage(far.c, q(0.28), 0);
    x.drawImage(sun, q(0.05, lerp(640, 330, t / STORY.TOTAL) + 0), 52);
    x.drawImage(mid.c, q(0.6, -PW * 0), 0);
    x.drawImage(gr.c, q(1), 0);
    const S = (a) => a - X0;
    const sp = t < at(6) ? 0 : ease((t - at(6) - 0.5) / (at(7) - at(6) - 0.9)),
      sxp = lerp(T.spear0, T.spear1, sp),
      sy = (a) => GX + 300 + Math.sin(a * 0.012) * 9;
    if (t > at(6) - 0.6 && t < at(8)) {
      const P = [];
      for (let a = T.spear0; a >= sxp; a -= 14) P.push([S(a), sy(a)]);
      if (P.length > 2) {
        SD = 900;
        pen(x, P, 5, '#8a5530', false, 0.95);
        SD = 901;
        pen(
          x,
          P.map((p) => [p[0], p[1] + 4]),
          2,
          '#fff3d2',
          false,
          0.7,
        );
      }
      x.save();
      x.globalAlpha = cl((t - at(6) + 0.6) / 0.5);
      x.translate(S(sxp), sy(sxp));
      x.rotate(-0.13 + Math.sin(t * 4) * 4e-3 * (sp > 0 && sp < 1 ? 1 : 0));
      x.drawImage(spear, -20, -45);
      x.restore();
    }
    const hd =
      t < at(7) + 0.3
        ? T.run0 + 99
        : t < at(8) + 0.1
          ? lerp(T.run0, T.run1 - 60, ease((t - at(7) - 0.3) / (at(8) - at(7) - 0.2)))
          : t < at(10) + 0.2
            ? T.run1 - 60
            : t < at(11)
              ? lerp(T.run2 + 60, T.run3 - 60, ease((t - at(10) - 0.2) / (at(11) - at(10) - 0.3)))
              : t < at(14) + 1.6
                ? T.run3 - 60
                : lerp(T.run4, T.run5 - 60, ease((t - at(14) - 1.6) / (at(15) - at(14) - 1.4)));
    for (const [a, b, s] of prints) {
      if (a < X0 - 60 || a > X0 + PW + 60) continue;
      const k = cl((a - hd) / 30);
      if (k <= 0) continue;
      x.globalAlpha = k;
      x.drawImage(hp, S(a) - 30, b - 30);
    }
    x.globalAlpha = 1;
    {
      const u = ease((t - at(8) - 0.1) / 0.8);
      if (u > 0 && t < at(11)) {
        SD = 700;
        for (const d of [0, 30]) {
          const P = [];
          for (let i = 0; i <= 20 * u; i++) {
            const v = i / 20;
            P.push([S(T.fall + 170 - v * 250), GX + 268 + d + Math.sin(v * 5) * 10]);
          }
          if (P.length > 2) pen(x, P, 15 * (1 - 0.2), '#a87444', false, 0.75);
        }
        x.save();
        x.globalAlpha = u;
        x.translate(S(T.fall - 150), GX + 212 + (1 - u) * -30);
        x.rotate(0.1);
        x.drawImage(spear, -20, -45, 560, 79);
        x.restore();
      }
    }
    const lots = (a, t0, b, n) => {
      const u = t - t0;
      if (u < 0) return;
      [
        [0, -60, 0.25],
        [0.3, 20, -0.12],
        [0.6, 96, 0.5],
      ]
        .slice(0, n)
        .forEach(([d, dx, ro], i) => {
          const e = out((u - d) / 0.6);
          if (e <= 0) return;
          SD = 800 + i;
          x.save();
          x.globalAlpha = cl(e * 2);
          arrow(
            x,
            S(a - 190 + dx),
            b + i * 24 - (1 - e) * 46,
            170,
            ro + (1 - e) * 0.5 + Math.PI * (i === 1 ? 0 : 0),
            [C.verm, C.lapis, C.mal][i],
          );
          x.restore();
        });
    };
    lots(T.lots, at(9) + 1.5, GX + 282, 3);
    lots(T.lots2 + 40, at(14) + 0.7, GX + 290, 3);
    {
      const u = ease((t - at(11) - 0.7) / 1.3),
        v = ease((t - at(12) - 0.6) / 1.4);
      if (u > 0)
        for (const [dx, dy] of [
          [-54, 0],
          [62, 26],
        ]) {
          const a = S(T.sink + dx),
            b = GX + 262 + dy,
            R = 74 * u + 16 * v;
          SD = 600 + dx;
          wash(x, ell(a, b, R * 1.3, R * 0.52), '#c08a54', { ink: 3 });
          SD = 620 + dx;
          wash(x, ell(a, b + 4, R, R * 0.38), '#2a1816', { ink: 2.6 });
          SD = 640 + dx;
          for (let i = 0; i < 7; i++) {
            const q2 = (i / 7) * TAU + 0.3,
              l = R * (1.3 + 0.5 * v * (i % 2 ? 1 : 0.6));
            pen(
              x,
              spl(
                [
                  [a + Math.cos(q2) * R * 1.2, b + Math.sin(q2) * R * 0.48],
                  [a + Math.cos(q2 + 0.1) * l * 1.15, b + Math.sin(q2 + 0.1) * l * 0.46],
                  [a + Math.cos(q2 - 0.05) * l * 1.4, b + Math.sin(q2 - 0.05) * l * 0.56],
                ],
                false,
              ),
              3,
              INK,
              false,
              0.8 * u,
            );
          }
        }
    }
    x.restore();
    x.drawImage(frame, 0, 0);
    x.save();
    const w = t - at(13) - 0.4,
      off = t > at(14) ? ease((t - at(14)) / 1.4) : 0;
    if (w > 0 && off < 1) {
      const MX = (a) => PX + FX + (a - cx(t) + PW / 2 - FX) * Z,
        MY = (b) => PY + FY + (b - FY) * Z;
      x.beginPath();
      x.rect(PX + 6, 712, PW - 12, PY + PH - 718);
      x.clip();
      const r = rng(44),
        n = 46;
      for (let i = 0; i < n; i++) {
        const lim = 1 - i / (n - 1),
          lf = w - (1 - lim) * 0.5 - lim * 0.15;
        const j1 = r(),
          j2 = r();
        if (lf < 0) continue;
        const p = 1 - Math.exp(-lf * (0.75 + 0.25 * lim)),
          sd = i % 2 ? 62 : -54,
          top = lerp(MY(GX + 250), 862, lim);
        const a = lerp(MX(T.sink + sd), MX(T.sink + 4) + (j1 - 0.5) * 250 * lim - 60 * lim, p) + Math.sin(t * 0.7 + i * 1.9) * 12 * p,
          b = lerp(MY(GX + 262), top, p),
          s = lerp(0.16, 0.42 + 0.62 * lim, p);
        x.globalAlpha = cl(lf * 4) * (1 - off);
        x.save();
        x.translate(a, b);
        x.rotate(Math.sin(i * 2.1) * 0.5 + Math.sin(t * 0.4 + i) * 0.08);
        x.scale(s, s * 0.92);
        x.drawImage(puff[(i * 3 + ((j2 * 2) | 0)) % 4], -160, -160);
        x.restore();
      }
    }
    x.restore();
    x.globalAlpha = 1;
  };
};
const SCENES = { scroll };
