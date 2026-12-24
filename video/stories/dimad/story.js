const STORY = {
  title: ['إسلام', 'ضماد'],
  ts: 190,
  sub: 'صحيح مسلم ٨٦٨',
  ref: 'صحيح مسلم ٨٦٨',
  isnad: 1,
  hold: 1,
  pages: { 0: { d: 5.2, s: 60 }, 7: { d: 7.2 }, 9: { d: 6.2, s: 112, gold: /ناعوس|البحر/ }, 14: { s: 96 } },
  shots: [
    { n: 'wind' },
    { n: 'lane', from: [2, -0.5], fade: 1 },
    { n: 'calm', from: [5, -0.6], fade: 1.4 },
    { n: 'shore', from: [7, -0.5], fade: 1.2 },
    { n: 'deep', from: [8, -0.5], fade: 1 },
    { n: 'sunrise', from: [10, -0.6], fade: 1.4 },
    { n: 'sarat', from: [12, -0.5], fade: 1.1 },
    { n: 'packs', from: [13, -0.5], fade: 1 },
    { n: 'door', from: [14, -0.3], fade: 1.2 },
  ],
};
const V = (z, fx = 540, fy = 1200) => [fx - fx / z, fy - fy / z, z];
function valley(P) {
  return () => {
    const U = new Under(W),
      B = new Brush(U, { seed: 3 }),
      r0 = ridge(-40, 1120, 1010, 170, 11),
      r1 = ridge(-40, 620, 1150, 330, 23),
      r2 = ridge(470, 1120, 1180, 360, 37);
    const hs = [];
    {
      const r = rng(12);
      for (let i = 0; i < 30; i++) {
        const y = 1300 + Math.pow(r(), 1.1) * 190;
        hs.push([150 + r() * 760, y, (52 + r() * 52) * (1 + (y - 1300) / 420), (44 + r() * 46) * (1 + (y - 1300) / 420), r()]);
      }
      hs.sort((a, b) => a[1] - b[1]);
    }
    return (x, t, d) => {
      const w = P.w;
      U.grad(
        0,
        1160,
        P.sky.map((c, i) => [i / (P.sky.length - 1), c]),
        { a: P.ang, s: w },
      );
      const r = rng(5);
      for (let i = 0; i < 20; i++) {
        const y = 60 + i * 52 + r() * 30,
          L = 320 + r() * 620,
          h = 9 + r() * 26,
          sp = (60 + r() * 170) * w,
          c = P.cl[i % P.cl.length];
        const X0 = ((r() * 1700 + t * sp) % 1900) - 700;
        U.sh(
          (q) => {
            q.moveTo(X0, y);
            q.bezierCurveTo(X0 + L * 0.3, y - h * 2.4, X0 + L * 0.6, y + h * 1.6, X0 + L, y - h * 0.6);
            q.bezierCurveTo(X0 + L * 0.6, y + h * 2.6, X0 + L * 0.3, y - h * 0.6, X0, y);
          },
          c,
          { a: P.ang, s: w, al: 0.62 },
        );
      }
      if (P.sun) {
        U.glow(540, 1050, 560, P.sun, 0.75);
        U.glow(540, 1050, 200, '#fff0cd', 0.7);
      }
      mountain(U, r0, 1300, P.m[0], P.m[1], { seed: 4 });
      mountain(U, r1, 1480, P.m[2], P.m[3], { seed: 7 });
      mountain(U, r2, 1500, P.m[4], P.m[5], { seed: 9 });
      U.sh(
        (q) => {
          q.moveTo(-10, 1420);
          q.bezierCurveTo(300, 1300, 760, 1290, 1090, 1430);
          q.lineTo(1090, H);
          q.lineTo(-10, H);
        },
        P.g[0],
        { a: 0.1, s: w * 0.35 },
      );
      for (const [a, y, bw, bh, k] of hs)
        box(U, a, y, bw, bh, [mix(P.h[0], P.h[1], k), P.h[2], P.h[3], P.h[4]], {
          dir: P.dir,
          holes:
            k > 0.35
              ? [[0.36, 0.62, 0.24, 0.62]]
              : [
                  [0.2, 0.72, 0.16, 0.22],
                  [0.62, 0.72, 0.16, 0.22],
                ],
        });
      U.sh(
        (q) => {
          q.moveTo(-10, 1530);
          q.bezierCurveTo(300, 1470, 760, 1560, 1090, 1500);
          q.lineTo(1090, H);
          q.lineTo(-10, H);
        },
        P.g[1],
        { a: 0.06, s: w * 0.6 },
      );
      U.sh(
        (q) => {
          q.moveTo(420, 1500);
          q.bezierCurveTo(520, 1620, 300, 1720, 430, H);
          q.lineTo(800, H);
          q.bezierCurveTo(600, 1740, 640, 1600, 500, 1500);
        },
        P.g[2],
        { a: 1.2, s: w * 0.25 },
      );
      if (w > 0.3)
        for (let i = 0; i < 9; i++) {
          const y = 1540 + i * 42,
            X0 = ((r() * 1500 + t * (240 + r() * 200)) % 1900) - 600;
          U.sh(
            (q) => {
              q.moveTo(X0, y);
              q.quadraticCurveTo(X0 + 300, y - 50, X0 + 640, y - 8);
              q.quadraticCurveTo(X0 + 300, y - 6, X0, y);
            },
            P.g[3],
            { a: -0.05, s: w, al: 0.6 },
          );
        }
      B.draw(x, V(lerp(P.z[0], P.z[1], ease(t / d)), 540, 1300), t);
    };
  };
}
const lane = () => {
  const U = new Under(W),
    B = new Brush(U, { seed: 8 }),
    r0 = ridge(300, 800, 1130, 190, 41);
  return (x, t, d) => {
    const w = 1;
    U.grad(
      0,
      1200,
      [
        [0, '#2c4350'],
        [0.45, '#6a7a72'],
        [0.8, '#c9a26b'],
        [1, '#e6bf82'],
      ],
      { a: 0.12, s: 0.9 },
    );
    const r = rng(15);
    for (let i = 0; i < 14; i++) {
      const y = 60 + i * 76,
        L = 400 + r() * 400,
        h = 10 + r() * 24,
        X0 = ((r() * 1700 + t * (120 + r() * 160)) % 1900) - 700;
      U.sh(
        (q) => {
          q.moveTo(X0, y);
          q.bezierCurveTo(X0 + L * 0.3, y - h * 2, X0 + L * 0.6, y + h * 1.6, X0 + L, y);
          q.bezierCurveTo(X0 + L * 0.6, y + h * 3, X0 + L * 0.3, y, X0, y);
        },
        ['#8d9179', '#3c5660', '#d7b27a', '#a99467'][i % 4],
        { a: 0.12, s: 0.9, al: 0.6 },
      );
    }
    mountain(U, r0, 1330, '#8c6552', '#b98a63', { seed: 3 });
    U.sh(
      [
        [-10, 1420],
        [380, 1290],
        [720, 1290],
        [1090, 1440],
        [1090, H],
        [-10, H],
      ],
      '#b98a59',
      { a: 0.05, s: 0.55 },
    );
    box(U, 330, 1306, 120, 120, ['#a97650', '#7f553c', '#d5a673', '#3d271c'], { holes: [[0.4, 0.5, 0.22, 0.5]] });
    box(U, 520, 1300, 150, 96, ['#b98357', '#87593d', '#dcae7a', '#3d271c'], {
      holes: [
        [0.2, 0.7, 0.14, 0.24],
        [0.6, 0.7, 0.14, 0.24],
      ],
    });
    U.sh(
      [
        [1090, 760],
        [790, 1010],
        [740, 1040],
        [740, 1330],
        [1090, 1640],
      ],
      '#70483a',
      { a: 1.5 },
    );
    U.sh(
      [
        [1090, 740],
        [735, 1030],
        [735, 1052],
        [1090, 790],
      ],
      '#a87655',
      { a: 2.5, f: 1 },
    );
    U.sh(
      [
        [930, 1190],
        [1e3, 1170],
        [1e3, 1560],
        [930, 1498],
      ],
      '#2c1a18',
      { a: 1.57, f: 1 },
    );
    for (const [a, b] of [
      [820, 1130],
      [870, 1110],
    ])
      U.sh(
        [
          [a, b],
          [a + 26, b - 8],
          [a + 26, b + 42],
          [a, b + 44],
        ],
        '#2c1a18',
        { a: 1.57, f: 1 },
      );
    U.sh(
      [
        [-10, 690],
        [300, 1e3],
        [352, 1040],
        [352, 1330],
        [-10, 1660],
      ],
      '#c98f5d',
      { a: 1.6 },
    );
    U.sh(
      [
        [-10, 660],
        [358, 1026],
        [358, 1052],
        [-10, 716],
      ],
      '#edc48c',
      { a: 0.8, f: 1 },
    );
    U.sh(
      [
        [-10, 1500],
        [352, 1290],
        [352, 1330],
        [-10, 1660],
      ],
      '#a46f49',
      { a: 2.6 },
    );
    U.sh(
      [
        [92, 1080],
        [250, 1110],
        [250, 1424],
        [92, 1568],
      ],
      '#321d18',
      { a: 1.57, f: 1 },
    );
    U.sh(
      [
        [78, 1062],
        [262, 1096],
        [262, 1118],
        [78, 1090],
      ],
      '#8a5a3b',
      { a: 0.2, f: 1 },
    );
    const f = (k, b) => Math.sin(t * 3.1 - k * 2.2 + b) * Math.pow(k, 1.2),
      lift = 0.75 + 0.25 * Math.sin(t * 0.9);
    const n = 9,
      Lf = [],
      Rt = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      Lf.push([98 + k * 70 * lift + f(k, 0) * 24, 1092 + k * 330 - k * k * 60 * lift]);
      Rt.push([246 + k * 190 * lift + f(k, 0.8) * 34, 1116 + k * 262 - k * k * 96 * lift]);
    }
    U.sh([...Lf, ...Rt.reverse()], '#9c3f36', { a: 1.35, f: 1 });
    Rt.reverse();
    for (let j = 1; j < 6; j++) {
      const u = j / 6,
        Q = Lf.map((p, i) => [lerp(p[0], Rt[i][0], u), lerp(p[1], Rt[i][1], u)]);
      U.sh([...Q.map((p) => [p[0] - 5, p[1]]), ...Q.map((p) => [p[0] + 7, p[1]]).reverse()], j % 2 ? '#c9695a' : '#6f2a2a', {
        a: 1.3,
        f: 1,
      });
    }
    for (let i = 0; i < 13; i++) {
      const y = 1380 + i * 42 + r() * 14,
        X0 = ((r() * 1700 + t * (330 + r() * 260)) % 2100) - 800,
        L = 380 + r() * 360;
      U.sh(
        (q) => {
          q.moveTo(X0, y);
          q.quadraticCurveTo(X0 + L * 0.5, y - 64, X0 + L, y - 10);
          q.quadraticCurveTo(X0 + L * 0.5, y - 14, X0, y);
        },
        i % 2 ? '#e3bd87' : '#d3a670',
        { a: -0.06, s: 1, al: 0.62 },
      );
    }
    B.draw(x, V(lerp(1.02, 1.12, ease(t / d)), 470, 1250), t);
  };
};
function sea(U, y0, y1, c, t, { path, s = 0.35, sun = 540 } = {}) {
  U.grad(
    y0,
    y1,
    c.map((v, i) => [i / (c.length - 1), v]),
    { a: 0, s },
  );
  const r = rng(77);
  for (let i = 0; i < 70; i++) {
    const k = Math.pow(r(), 1.5),
      y = y0 + 6 + k * (y1 - y0),
      L = (60 + r() * 200) * (0.4 + k * 1.3),
      h = 3 + k * 16,
      X0 = ((r() * 1500 + Math.sin(t * 0.5 + i) * 26 + t * (8 + k * 16)) % 1500) - 220;
    U.sh(
      (q) => {
        q.moveTo(X0, y);
        q.quadraticCurveTo(X0 + L / 2, y - h, X0 + L, y);
        q.quadraticCurveTo(X0 + L / 2, y + h * 0.3, X0, y);
      },
      r() < 0.5 ? mix(c[0], '#ffffff', 0.16) : mix(c.at(-1), '#000000', 0.18),
      { a: 0, s, al: 0.6 },
    );
  }
  if (path) {
    const q = rng(31);
    for (let i = 0; i < 64; i++) {
      const k = Math.pow(i / 64, 1.35),
        y = y0 + 4 + k * (y1 - y0),
        sp = 24 + k * 150,
        a = sun + (q() * 2 - 1) * sp,
        L = 26 + k * 90 * q() + Math.sin(t * 1.3 + i * 1.7) * 12;
      U.sh(
        (z) => {
          z.ellipse(a + Math.sin(t * 0.8 + i) * 8, y, Math.max(6, L), 3 + k * 7, 0, 0, 7);
        },
        i % 3 ? path[0] : path[1],
        { a: 0, s: 0.12, al: 0.85 - k * 0.35, f: k < 0.4 ? 1 : 0 },
      );
    }
  }
}
const shore = () => {
  const U = new Under(W),
    B = new Brush(U, { seed: 21 });
  const T0 = [1.1, 2.9, 4.7];
  return (x, t, d) => {
    U.grad(
      0,
      1e3,
      [
        [0, '#173049'],
        [0.4, '#345a70'],
        [0.75, '#7d96a0'],
        [1, '#e2c39b'],
      ],
      { a: 0.03, s: 0.12 },
    );
    const r = rng(9);
    for (let i = 0; i < 10; i++) {
      const y = 330 + i * 66,
        L = 300 + r() * 420,
        X0 = r() * 1e3 - 200 + t * 6;
      U.sh((q) => q.ellipse(X0, y, L / 2, 8 + r() * 14, 0, 0, 7), ['#b39c93', '#54788a', '#e7cba6'][i % 3], { a: 0, s: 0.1, al: 0.55 });
    }
    sea(U, 1e3, 1720, ['#6f9aa5', '#2f7186', '#14506b', '#2f7c86'], t, { s: 0.3 });
    T0.forEach((a, i) => {
      const u = (t - a) / 2.6;
      if (u <= 0 || u > 1.35) return;
      const k = Math.pow(cl(u), 1.6),
        y = lerp(1030, 1570, k),
        h = lerp(8, 118, Math.sin(cl(u) * Math.PI * 0.62)),
        fo = ease((u - 0.45) / 0.4),
        al = cl((1.35 - u) / 0.3);
      const yy = (X0) => y + Math.sin(X0 * 6e-3 + i * 2 + t * 0.4) * h * 0.2;
      const E = [];
      for (let a2 = -20; a2 <= 1100; a2 += 40) E.push([a2, yy(a2)]);
      U.sh([...E.map((p) => [p[0], p[1] - h]), ...[...E].reverse().map((p) => [p[0], p[1] + h * 0.12])], '#1c6379', {
        a: 0.02,
        s: 0.25,
        al,
      });
      U.sh([...E.map((p) => [p[0], p[1] - h * 1.02]), ...[...E].reverse().map((p) => [p[0], p[1] - h * 0.66])], '#6fb7b4', {
        a: 0.02,
        s: 0.25,
        al,
      });
      const F = [],
        Gd = [];
      for (let a2 = -20; a2 <= 1100; a2 += 14) {
        const n = noise(a2 * 3.1 + i * 300, i * 90, t * 1.4),
          m = noise(a2 * 7 + i * 77, 40, t * 2);
        F.push([a2, yy(a2) - h * (1.03 + 0.08 * m)]);
        Gd.push([a2, yy(a2) - h * (0.98 - (0.06 + 0.4 * fo) * (1 + n * 0.9) * (0.6 + 0.4 * m))]);
      }
      U.sh([...F, ...Gd.reverse()], '#f3ead6', { a: 0.05, s: 0.3, al, f: 1 });
      const q = rng(40 + i);
      for (let j = 0; j < 26; j++) {
        const a2 = q() * 1080,
          b = yy(a2) - h * (0.1 + 0.62 * q()),
          L = (18 + q() * 70) * fo;
        if (L > 4) U.sh((z) => z.ellipse(a2, b, L, 2 + 3 * q(), 0.05, 0, 7), '#cfe3da', { a: 0, s: 0.2, al: al * 0.8, f: 1 });
      }
    });
    const wash = Math.max(
      ...T0.map((a) => {
        const v = (t - a - 2.1) / 2.2;
        return v > 0 && v < 1 ? Math.sin(v * Math.PI) : 0;
      }),
    );
    const by = 1700 - wash * 70;
    U.sh(
      (q) => {
        q.moveTo(-10, by + 10);
        q.bezierCurveTo(260, by - 34, 700, by + 44, 1090, by - 20);
        q.lineTo(1090, H);
        q.lineTo(-10, H);
      },
      '#f1e6cf',
      { a: 0.04, s: 0.1, f: 1 },
    );
    U.sh(
      (q) => {
        q.moveTo(-10, by + 30);
        q.bezierCurveTo(260, by - 10, 700, by + 66, 1090, by + 4);
        q.lineTo(1090, H);
        q.lineTo(-10, H);
      },
      '#9c7f63',
      { a: 0.04 },
    );
    U.sh(
      (q) => {
        q.moveTo(-10, 1800);
        q.bezierCurveTo(300, 1760, 700, 1840, 1090, 1770);
        q.lineTo(1090, H);
        q.lineTo(-10, H);
      },
      '#c19c70',
      { a: 0.05 },
    );
    B.draw(x, V(lerp(1, 1.06, ease(t / d)), 540, 1300), t);
  };
};
const DEEP = 5400;
const deep = () => {
  const U = new Under(W, DEEP, 5),
    B = new Brush(U, { seed: 33 }),
    kelp = [];
  {
    const r = rng(6);
    for (let i = 0; i < 13; i++) kelp.push([r() < 0.5 ? r() * 330 : 760 + r() * 320, DEEP - 190 - r() * 120, 260 + r() * 420, r() * 6]);
  }
  const fl = ridge(-40, 1120, DEEP - 250, 170, 61),
    f2 = ridge(-40, 1120, DEEP - 120, 90, 67);
  return (x, t, d, T) => {
    const p = ease(cl((t - 1.4) / (STORY.P[9].a + 2.4 - STORY.shots.find((s) => s.n === 'deep').a - 1.4))),
      vy = lerp(0, DEEP - H, p),
      arr = ease((T - STORY.P[9].a - 1.6) / 2.4);
    U.grad(
      0,
      980,
      [
        [0, '#1a3850'],
        [0.5, '#4b7285'],
        [1, '#dcc09b'],
      ],
      { a: 0.02, s: 0.1 },
    );
    U.grad(
      1090,
      DEEP,
      [
        [0, '#2b8a94'],
        [0.12, '#1a6f86'],
        [0.34, '#0f4b6b'],
        [0.6, '#0a2c4b'],
        [0.85, '#071b33'],
        [1, '#08182c'],
      ],
      { a: 0.05, s: 0.2 },
    );
    const r = rng(4);
    for (let i = 0; i < 6; i++) {
      const a = 190 + i * 205 + Math.sin(t * 0.35 + i) * 40,
        w0 = 14 + r() * 46,
        w1 = w0 * 3.4,
        L = 1900 + r() * 1500;
      const g = U.c.createLinearGradient(0, 1090, 0, 1090 + L);
      g.addColorStop(0, 'rgba(190,240,215,.75)');
      g.addColorStop(1, 'rgba(90,180,190,0)');
      U.sh(
        [
          [a - w0, 1090],
          [a + w0, 1090],
          [a - 360 + w1, 1090 + L],
          [a - 360 - w1, 1090 + L],
        ],
        g,
        { a: 1.76, s: 0.08, al: 0.3 },
      );
    }
    for (let i = 0; i < 46; i++) {
      const y = 1180 + r() * 3700,
        X0 = ((r() * 1500 + t * (10 + r() * 16)) % 1500) - 250,
        L = 140 + r() * 320,
        k = (y - 1100) / 4e3;
      U.sh((q) => q.ellipse(X0, y, L / 2, 7 + r() * 12, 0.05, 0, 7), mix(['#58b3ad', '#14607c'][i % 2], '#0a2440', cl(k * 1.25)), {
        a: 0.05,
        s: 0.28,
        al: 0.4,
      });
    }
    sea(U, 950, 1110, ['#c9b79a', '#5b9aa2', '#2b8a94'], t, { path: ['#ffe7b8', '#ffd38f'], s: 0.3 });
    const la = 0.12 + 0.88 * arr;
    for (let i = 0; i < 5; i++) {
      const g = U.c.createLinearGradient(0, DEEP - 2300, 0, DEEP - 120);
      g.addColorStop(0, 'rgba(255,220,150,0)');
      g.addColorStop(1, `rgba(250,212,145,${la})`);
      const u = 60 + i * 22,
        v = 130 + i * 74;
      U.sh(
        [
          [540 - u, DEEP - 2300],
          [540 + u, DEEP - 2300],
          [540 + v, DEEP - 140],
          [540 - v, DEEP - 140],
        ],
        g,
        { al: 0.17 },
      );
    }
    U.sh([...fl, [1120, DEEP], [-40, DEEP]], '#12304a', { a: 0.2 });
    mountain(U, fl, DEEP, '#12304a', '#1d4a62', { seed: 8 });
    U.glow(540, DEEP - 230, 520, '#f0c987', 0.16 + 0.62 * arr);
    U.sh([...f2, [1120, DEEP], [-40, DEEP]], mix('#1b3a4e', '#b08a5c', arr * 0.8), { a: 0.06 });
    for (const [a, b, h, ph] of kelp) {
      const L = [],
        R = [];
      for (let i = 0; i <= 8; i++) {
        const k = i / 8,
          o = Math.sin(t * 0.8 + k * 3 + ph) * 30 * k;
        L.push([a + o - 11 * (1 - k), b - h * k]);
        R.push([a + o + 11 * (1 - k), b - h * k]);
      }
      U.sh([...L, ...R.reverse()], mix('#0f4650', '#3f7a62', arr * 0.6), { a: 1.57, f: 1 });
    }
    B.draw(x, [0, vy, 1], t);
  };
};
const sunrise = () => {
  const U = new Under(W),
    B = new Brush(U, { seed: 51 });
  return (x, t, d) => {
    const p = ease(t / d),
      sy = lerp(1075, 960, p);
    U.grad(
      0,
      1090,
      [
        [0, '#24405f'],
        [0.35, '#56718a'],
        [0.65, '#c79c8d'],
        [0.86, '#f0b983'],
        [1, '#ffd9a0'],
      ],
      { a: 0.02, s: 0.08 },
    );
    const r = rng(19);
    for (let i = 0; i < 13; i++) {
      const y = 300 + i * 56,
        L = 260 + r() * 480,
        X0 = r() * 1080 + t * 5;
      U.sh((q) => q.ellipse(X0, y, L / 2, 7 + r() * 15, 0, 0, 7), ['#e6a58c', '#7488a0', '#f7cf9d'][i % 3], { a: 0, s: 0.08, al: 0.6 });
    }
    U.glow(540, sy, 430, '#ffdf9f', 0.85);
    U.sh((q) => q.arc(540, sy, 70, 0, 7), '#fff1cb', { a: 0.4, f: 1 });
    sea(U, 1090, H, ['#f0b98a', '#a99aa0', '#4d7a95', '#234e73', '#163a5c'], t, { path: ['#ffe6ad', '#ffc983'], s: 0.22 });
    B.draw(x, V(lerp(1.1, 1, p), 540, 1090), t);
  };
};
const sarat = () => {
  const U = new Under(W),
    B = new Brush(U, { seed: 61 }),
    R = [
      [1120, 190, 71, '#6f8c9c', '#9ab2b4'],
      [1230, 220, 73, '#54796f', '#86a582'],
      [1370, 230, 79, '#4b7350', '#86a45c'],
    ].map((a) => [ridge(-40, 1120, a[0], a[1], a[2]), a[0], a[3], a[4]]);
  return (x, t, d) => {
    U.grad(
      0,
      1130,
      [
        [0, '#2c5d80'],
        [0.5, '#7fa9b8'],
        [1, '#f2e2bd'],
      ],
      { a: 0.03, s: 0.12 },
    );
    const r = rng(29);
    for (let i = 0; i < 9; i++) {
      const y = 500 + i * 64,
        X0 = r() * 1e3 + t * 9,
        L = 260 + r() * 380;
      U.sh((q) => q.ellipse(X0, y, L / 2, 16 + r() * 26, 0, 0, 7), i % 2 ? '#f6ecd6' : '#c4d3cf', { a: 0, s: 0.12, al: 0.7 });
    }
    R.forEach(([P, b, c, l], i) => {
      mountain(U, P, b + 330, c, l, { seed: i + 3 });
      if (i < 2) U.sh((q) => q.ellipse(300 + i * 420 + t * 8, b + 30, 420, 34, 0, 0, 7), '#e9ead8', { a: 0, s: 0.12, al: 0.6 });
    });
    for (let i = 0; i < 9; i++) {
      const y = 1330 + i * 46;
      U.sh(
        (q) => {
          q.moveTo(-10, y + 40);
          q.bezierCurveTo(260, y - 26, 700, y + 46, 1090, y - 18 + i * 4);
          q.lineTo(1090, H);
          q.lineTo(-10, H);
        },
        ['#7f9c4e', '#5f8646', '#9fae58', '#4e7843'][i % 4],
        { a: 0.05 },
      );
      U.sh(
        (q) => {
          q.moveTo(-10, y + 40);
          q.bezierCurveTo(260, y - 26, 700, y + 46, 1090, y - 18 + i * 4);
          q.lineTo(1090, y - 8 + i * 4);
          q.bezierCurveTo(700, y + 58, 260, y - 14, -10, y + 52);
        },
        '#b9a57f',
        { a: 0.03, f: 1 },
      );
    }
    [
      [640, 1392, 84, 104],
      [742, 1408, 96, 140],
      [560, 1420, 92, 84],
      [858, 1420, 82, 92],
      [690, 1452, 110, 96],
    ].forEach(([a, y, w, h], i) =>
      box(U, a, y, w, h, ['#b39a78', '#7c6a58', '#dccba4', '#3a3029'], {
        dir: -1,
        holes:
          i % 2
            ? [
                [0.38, 0.5, 0.24, 0.5],
                [0.15, 0.86, 0.14, 0.16],
                [0.68, 0.86, 0.14, 0.16],
              ]
            : [
                [0.2, 0.74, 0.15, 0.2],
                [0.62, 0.74, 0.15, 0.2],
              ],
      }),
    );
    U.sh(
      (q) => {
        q.moveTo(330, H);
        q.bezierCurveTo(260, 1740, 560, 1700, 470, 1600);
        q.bezierCurveTo(400, 1520, 600, 1500, 620, 1450);
        q.lineTo(650, 1452);
        q.bezierCurveTo(650, 1520, 500, 1540, 560, 1610);
        q.bezierCurveTo(680, 1720, 430, 1760, 560, H);
      },
      '#e0c793',
      { a: 1.3, f: 0 },
    );
    B.draw(x, V(lerp(1.12, 1, ease(t / d)), 600, 1400), t);
  };
};
function vessel(U, cx, cy, s, g = 0) {
  const P = (a, b) => [cx + a * s, cy + b * s],
    C = ['#6e3f28', '#a5673f', '#d79a62', '#3c2118'];
  U.sh(
    (q) => {
      q.moveTo(...P(-26, -150));
      q.bezierCurveTo(...P(-140, -250), ...P(-190, -60), ...P(-78, -40));
      q.lineTo(...P(-74, -54));
      q.bezierCurveTo(...P(-160, -80), ...P(-118, -210), ...P(-24, -132));
    },
    C[3],
    { a: 1.9, f: 1 },
  );
  U.sh(
    (q) => {
      q.moveTo(...P(-24, -150));
      q.lineTo(...P(24, -150));
      q.bezierCurveTo(...P(28, -104), ...P(92, -86), ...P(96, -26));
      q.bezierCurveTo(...P(98, 24), ...P(54, 40), ...P(0, 40));
      q.bezierCurveTo(...P(-54, 40), ...P(-98, 24), ...P(-96, -26));
      q.bezierCurveTo(...P(-92, -86), ...P(-28, -104), ...P(-24, -150));
    },
    C[1],
    { a: 1.5, f: 1 },
  );
  U.sh(
    (q) => {
      q.moveTo(...P(-24, -148));
      q.bezierCurveTo(...P(-30, -104), ...P(-92, -86), ...P(-96, -26));
      q.bezierCurveTo(...P(-98, 24), ...P(-54, 40), ...P(-6, 40));
      q.bezierCurveTo(...P(-60, 10), ...P(-50, -70), ...P(-6, -148));
    },
    C[0],
    { a: 1.8, f: 1 },
  );
  U.sh(
    (q) => {
      q.moveTo(...P(34, -84));
      q.bezierCurveTo(...P(74, -60), ...P(76, -20), ...P(66, 8));
      q.bezierCurveTo(...P(58, -20), ...P(56, -56), ...P(34, -84));
    },
    mix(C[2], '#ffe9bf', g),
    { a: 1.4, f: 1 },
  );
  U.sh([P(-32, -164), P(32, -164), P(30, -146), P(-30, -146)], C[2], { a: 0, f: 1 });
  U.sh([P(-94, -34), P(94, -34), P(96, -22), P(-96, -22)], C[3], { a: 0, f: 1 });
}
const packs = () => {
  const U = new Under(W, H, 3),
    B = new Brush(U, { seed: 71, k: 0.92 }),
    r0 = ridge(-40, 1120, 1120, 120, 83);
  return (x, t, d) => {
    U.grad(
      0,
      1160,
      [
        [0, '#3a4a63'],
        [0.5, '#8a8796'],
        [0.8, '#d9ab8c'],
        [1, '#f3cd9b'],
      ],
      { a: 0.03, s: 0.12 },
    );
    mountain(U, r0, 1260, '#5f7a78', '#8fa28c', { seed: 2 });
    U.sh(
      [
        [-10, 1200],
        [1090, 1180],
        [1090, H],
        [-10, H],
      ],
      '#b99a68',
      { a: 0.04 },
    );
    U.sh(
      (q) => {
        q.moveTo(-10, 1420);
        q.bezierCurveTo(400, 1370, 700, 1440, 1090, 1380);
        q.lineTo(1090, H);
        q.lineTo(-10, H);
      },
      '#a5824f',
      { a: 0.05 },
    );
    U.sh(
      (q) => {
        q.moveTo(-10, 1660);
        q.bezierCurveTo(400, 1600, 700, 1690, 1090, 1620);
        q.lineTo(1090, H);
        q.lineTo(-10, H);
      },
      '#7f603c',
      { a: 0.05 },
    );
    U.sh((q) => q.ellipse(540, 1600, 420, 34, 0, 0, 7), '#5d452f', { a: 0, al: 0.7 });
    U.sh(
      (q) => {
        q.moveTo(130, 1580);
        q.bezierCurveTo(90, 1400, 170, 1250, 290, 1240);
        q.bezierCurveTo(430, 1230, 480, 1400, 470, 1590);
      },
      '#5b3440',
      { a: 1.4, f: 1 },
    );
    for (let i = 0; i < 4; i++)
      U.sh(
        (q) => {
          const y = 1310 + i * 70;
          q.moveTo(112 + (i < 1 ? 30 : 4), y);
          q.bezierCurveTo(220, y + 34, 380, y + 34, 474 - (i < 1 ? 34 : 0), y);
          q.lineTo(474, y + 22);
          q.bezierCurveTo(380, y + 56, 220, y + 56, 108, y + 22);
        },
        i % 2 ? '#d8b67c' : '#a24a43',
        { a: 0.1, f: 1 },
      );
    U.sh(
      [
        [250, 1246],
        [330, 1240],
        [318, 1204],
        [262, 1206],
      ],
      '#7c4a4f',
      { a: 1.5, f: 1 },
    );
    U.sh((q) => q.ellipse(870, 1560, 96, 34, 0, 0, 7), '#c7a468', { a: 0.1, f: 1 });
    U.sh((q) => q.ellipse(870, 1546, 92, 30, 0, 0, 7), '#8b6b3d', { a: 0.1, f: 1 });
    U.sh((q) => q.ellipse(870, 1534, 88, 28, 0, 0, 7), '#d3b377', { a: 0.1, f: 1 });
    U.sh((q) => q.ellipse(870, 1532, 48, 13, 0, 0, 7), '#6b5230', { a: 0.1, f: 1 });
    vessel(U, 640, 1560, 1.25, 0.2);
    B.draw(x, V(lerp(1, 1.1, ease(t / d)), 620, 1450), t);
  };
};
const door = () => {
  const U = new Under(W, H, 3),
    B = new Brush(U, { seed: 81, k: 0.92 }),
    st = [];
  {
    const r = rng(17);
    let y = 900,
      k = 0;
    while (y < 1580) {
      const h = 52 + r() * 26;
      let a = -40 - r() * 60;
      while (a < 1120) {
        const w = 84 + r() * 110;
        st.push([a, y, w, h, r(), k]);
        a += w;
      }
      y += h;
      k++;
    }
  }
  return (x, t, d) => {
    const p = ease(t / Math.max(3, d - 1));
    U.grad(
      0,
      900,
      [
        [0, '#2c5273'],
        [0.6, '#8fb0b4'],
        [1, '#f4deb4'],
      ],
      { a: 0.03, s: 0.1 },
    );
    U.sh(
      [
        [-10, 860],
        [1090, 840],
        [1090, 1600],
        [-10, 1600],
      ],
      '#8d775f',
      { a: 0 },
    );
    for (const [a, y, w, h, k] of st)
      U.sh(
        [
          [a + 3, y + 3],
          [a + w - 3, y + 3 + k * 4],
          [a + w - 4, y + h - 3],
          [a + 4, y + h - 3],
        ],
        mix(mix('#8f7860', '#cdb287', k), '#ffdca0', p * 0.28 * cl(1 - Math.abs(a - 620) / 700)),
        { a: 0.04, f: k > 0.72 ? 1 : 0 },
      );
    U.sh(
      [
        [-10, 846],
        [1090, 826],
        [1090, 868],
        [-10, 886],
      ],
      '#6a5140',
      { a: 0, f: 1 },
    );
    U.sh(
      [
        [170, 1080],
        [450, 1074],
        [450, 1600],
        [170, 1600],
      ],
      '#2b211f',
      { a: 1.57 },
    );
    U.sh(
      [
        [146, 1040],
        [474, 1034],
        [474, 1080],
        [146, 1086],
      ],
      '#6f4a30',
      { a: 0, f: 1 },
    );
    U.sh(
      [
        [146, 1080],
        [174, 1080],
        [174, 1600],
        [146, 1600],
      ],
      '#7d5638',
      { a: 1.57, f: 1 },
    );
    U.sh(
      [
        [446, 1078],
        [474, 1078],
        [474, 1600],
        [446, 1600],
      ],
      '#94683f',
      { a: 1.57, f: 1 },
    );
    U.sh(
      [
        [-10, 1596],
        [1090, 1590],
        [1090, H],
        [-10, H],
      ],
      '#b89a6b',
      { a: 0.04 },
    );
    U.sh(
      [
        [90, 1590],
        [560, 1588],
        [600, 1650],
        [60, 1652],
      ],
      '#c9b48b',
      { a: 0, f: 1 },
    );
    U.sh(
      [
        [60, 1652],
        [600, 1650],
        [600, 1686],
        [60, 1688],
      ],
      '#8b775c',
      { a: 0, f: 1 },
    );
    U.sh(
      [
        [430, 1700],
        [1090, 1610],
        [1090, 1760],
        [560, 1800],
      ],
      '#e9cb92',
      { a: -0.1, al: 0.35 + 0.5 * p },
    );
    U.sh((q) => q.ellipse(700, 1668, 170, 22, 0, 0, 7), '#6d573c', { a: 0, al: 0.7 });
    vessel(U, 690, 1624, 1.42, 0.2 + 0.7 * p);
    U.glow(720, 1540, 330, '#ffd894', 0.1 + 0.28 * p);
    B.draw(x, V(lerp(1.13, 1.02, p), 660, 1520), t);
  };
};
const WIND = {
  w: 1,
  ang: 0.1,
  sky: ['#233a4a', '#3f5b62', '#7c8570', '#c79f6a', '#e8bd80'],
  cl: ['#5d7672', '#93947a', '#d2ac76', '#33505c', '#b3976c'],
  m: ['#94705c', '#c39a72', '#6b4a42', '#a97556', '#56393a', '#8f5f4c'],
  g: ['#b8864f', '#c4945c', '#d6ab72', '#edcb95'],
  h: ['#b57f55', '#d0a070', '#70493a', '#eac592', '#33201b'],
  dir: 1,
  z: [1, 1.12],
};
const CALM = {
  w: 0.12,
  ang: 0.02,
  sky: ['#152844', '#2f4a6d', '#7787a0', '#dba793', '#ffd9a2'],
  cl: ['#41608a', '#a58f9f', '#f0be9a', '#20395c', '#d79f92'],
  sun: '#ffd08d',
  m: ['#8a6f86', '#d9a08c', '#3d3a56', '#7d6070', '#332f4b', '#6d5465'],
  g: ['#8d7079', '#6f5a6a', '#a98784', '#e9c4a0'],
  h: ['#77606f', '#a98484', '#433b55', '#eab795', '#1f1a2e'],
  dir: -1,
  z: [1.12, 1.02],
};
const SCENES = { wind: valley(WIND), lane, calm: valley(CALM), shore, deep, sunrise, sarat, packs, door };
