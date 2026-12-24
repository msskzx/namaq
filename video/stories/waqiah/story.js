const LI = { ink: '#1d1a22', au: '#6d3a1c' },
  pg = (d, s, ref, o = {}) => ({ d, s, f: 'Hf', ref: 'سورة الواقعة ' + ref, ...o });
const STORY = {
  title: ['سورة', 'الواقعة'],
  ts: 180,
  sub: 'الآيات ٥٧ إلى ٧٤',
  ref: 'سورة الواقعة، الآيات ٥٧ إلى ٧٤',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 1.6,
  fps: 15,
  flat: 1,
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: {
    0: pg(8, 66, '٥٧ إلى ٥٩'),
    1: pg(10.5, 66, '٦٠ إلى ٦٢', LI),
    2: pg(7, 70, '٦٣ و٦٤', LI),
    3: pg(8, 66, '٦٥ إلى ٦٧', LI),
    4: pg(8, 68, '٦٨ و٦٩'),
    5: pg(6.5, 78, '٧٠', LI),
    6: pg(8, 68, '٧١ و٧٢'),
    7: pg(7.5, 64, '٧٣ و٧٤'),
  },
  shots: [
    { n: 'dawn' },
    { n: 'sun', from: [1, -0.5], fade: 1.2 },
    { n: 'crop', from: [2, -0.5], fade: 1.2 },
    { n: 'dry', from: [3, -0.3], fade: 0.6 },
    { n: 'rain', from: [4, -0.5], fade: 1.2 },
    { n: 'salt', from: [5, -0.5], fade: 1.2 },
    { n: 'fire', from: [6, -0.5], fade: 1.3 },
    { n: 'still', from: [7, -0.5], fade: 1.3 },
  ],
};
const LY = (fn) => {
  WS = 7001;
  const x = cv(W, H);
  fn(x);
  return x.c;
};
const D = (x, c, o = {}) => {
  x.save();
  x.globalAlpha *= o.a ?? 1;
  x.drawImage(c, o.x || 0, o.y || 0);
  x.restore();
};
const skyL = (C, b) =>
    LY((x) => {
      sky(x, C, HZ);
      blooms(x, ...b);
    }),
  landL = (fn) => LY(fn);
const cam = (x, z) => {
  x.translate(540, HZ);
  x.scale(z, z);
  x.translate(-540, -HZ);
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
  grainPaper(x);
};
function rowsL(f, seed, skip) {
  const r = rng(seed),
    R = [];
  for (let j = 0; j < 15; j++) {
    const u = Math.pow((j + 1) / 15, 1.7),
      y = HZ + 44 + u * 560,
      s = 0.16 + u * 1.15,
      hh = Math.ceil(330 * s + 30),
      x = cv(W, hh + Math.ceil(50 * s));
    WS = 9e3 + j * 400;
    x.translate(0, hh - y);
    for (let i = -9; i <= 9; i++)
      for (let q = 0; q < 2; q++) {
        const a = 540 + (i + (q - 0.5) * 0.36 + (r() - 0.5) * 0.2) * lerp(20, 190, u);
        if (a > -60 && a < 1140 && !(skip && r() < skip)) f(x, a, y + (r() - 0.5) * 16 * s, s, r);
      }
    R.push({ c: x.c, y, hh, u });
  }
  return R;
}
const row = (x, R, k, sk, a = 1) => {
  if (k <= 0 || a <= 0) return;
  x.save();
  x.globalAlpha *= a * ease(k / 0.16);
  x.translate(540, R.y);
  x.transform(1, 0, sk, k, 0, 0);
  x.drawImage(R.c, -540, -R.hh);
  x.restore();
};
const wheat = (x, a, y, s, r) => stalk(x, a, y, s, r, ['#5f8a44', '#7ba653'], '#d9ae4e');
const cropGround = () =>
  LY((x) => {
    hills(x, '#9fb3b5', '#7d9a8f', 0.6);
    WS = 700;
    field(x, '#a8805a', '#6d4f3c');
  });
let CROP;
const crop = () => (CROP ??= rowsL(wheat, 3));
const DAY = ['#cfe0e2', '#e4ebe0', '#f5edd6', '#f7dfb4'];
const SCENES = {
  dawn() {
    const A = skyL(['#141a33', '#1c2745', '#2f3d5e', '#6b6579', '#c79a86'], [0, 820, '#0c1024', 18, 4, 0.14]),
      B = landL((x) => {
        hills(x, '#5a5a7c', '#34365a', 0.8);
        WS = 700;
        land(x, HZ + 22, 8, 5, '#3a3348', { a: 0.97, v: 0.12 });
        land(x, HZ + 230, 16, 7, '#2a2438', { a: 0.6, v: 0.2, e: 0 });
        land(x, HZ + 420, 20, 9, '#1b1828', { a: 0.6, v: 0.2, e: 0 });
      }),
      C = skyL(['#1a2140', '#26325a', '#475273', '#9a8088', '#e8b48f'], [0, 820, '#0c1024', 18, 4, 0.12]),
      ST = LY((x) => stars(x, 90));
    return (x, t, d) =>
      fin(x, () => {
        D(x, A, { x: 0 });
        D(x, C, { a: ease(t / d) });
        D(x, ST, { a: 0.8 * (1 - ease(t / (d * 0.8))) });
        cam(x, 1.04 - 0.04 * ease(t / d));
        D(x, B);
      });
  },
  sun() {
    const A = skyL(['#dfe5e2', '#efe3cf', '#f6d9b4', '#f3bd93'], [0, 900, '#7f9fb0', 22, 6, 0.1]),
      B = landL((x) => {
        hills(x, '#d3a5a0', '#9a8299', 1.15);
        WS = 700;
        field(x, '#b98d68', '#7d5945', 0);
      }),
      U = LY((x) =>
        wc(
          x,
          spl([
            [640, 1150],
            [700, 1080],
            [780, 1078],
            [842, 1146],
            [820, 1226],
            [740, 1258],
            [660, 1230],
          ]),
          '#fff4d6',
          { a: 0.9, v: 0.12, e: 0 },
        ),
      ),
      SH = LY((x) => {
        const g = x.createLinearGradient(0, HZ, 0, H);
        g.addColorStop(0, 'rgba(40,24,60,.55)');
        g.addColorStop(1, 'rgba(30,18,50,.7)');
        x.fillStyle = g;
        x.fillRect(0, HZ + 18, W, H);
      });
    return (x, t, d) =>
      fin(x, () => {
        const p = ease(t / (d * 0.95));
        D(x, A);
        D(x, U, { y: lerp(190, -70, p) });
        D(x, B);
        D(x, SH, { a: 1 - ease(t / (d * 0.7)) });
      });
  },
  crop() {
    const A = skyL(DAY, [0, 900, '#6f9fb3', 24, 8, 0.1]),
      B = cropGround(),
      R = crop();
    return (x, t, d) =>
      fin(x, () => {
        D(x, A);
        D(x, B);
        R.forEach((r, j) => {
          const k = ease((t - 0.5 - j * 0.12) / 3.1);
          row(x, r, k, Math.sin(t * 1.1 + j * 0.55) * 0.022);
        });
      });
  },
  dry() {
    const A = skyL(DAY, [0, 900, '#6f9fb3', 24, 8, 0.1]),
      A2 = skyL(['#d9d5cc', '#e6dccb', '#efdcbb', '#e8c594'], [0, 1e3, '#a08d78', 24, 10, 0.1]),
      B = cropGround(),
      B2 = landL((x) => {
        hills(x, '#b5a698', '#97857a', 0.55);
        WS = 700;
        field(x, '#b7956c', '#7c6048');
      }),
      R = crop(),
      Y = R.map((r) => {
        const x = cv(r.c.width, r.c.height);
        x.filter = 'sepia(.75) saturate(.62) brightness(.7)';
        x.drawImage(r.c, 0, 0);
        return { ...r, c: x.c };
      }),
      S = rowsL(straw, 5);
    return (x, t, d) =>
      fin(x, () => {
        const w = ease((t - 0.5) / 2.2);
        D(x, A);
        D(x, A2, { a: w });
        D(x, B);
        D(x, B2, { a: w });
        const T0 = t + STORY.shots[3].a - STORY.shots[2].a;
        R.forEach((r, j) => {
          const f = ease((t - 2 - ((j * 7) % 15) * 0.13) / 1.7),
            sk = Math.sin(T0 * 1.1 + j * 0.55) * 0.022 * (1 - f) - f * 1.5,
            k = 1 - 0.8 * f,
            o = 1 - ease((f - 0.72) / 0.28);
          row(x, S[j], 1, 0, ease((f - 0.45) / 0.5));
          if (o > 0) {
            row(x, r, k, sk, w < 1 ? o : 0);
            row(x, Y[j], k, sk, o * w);
          }
        });
      });
  },
  rain() {
    const A = skyL(['#26384a', '#3b5264', '#6c8590', '#b7c3bd'], [0, 900, '#16242f', 22, 12, 0.18]),
      B = landL((x) => {
        hills(x, '#7c929a', '#5a7278', 0.7);
        WS = 700;
        field(x, '#7c6450', '#483a36');
      }),
      K = [
        [250, 830, 1.15, ['#3a4c5c', '#7d929c'], 3],
        [800, 800, 1.25, ['#2e4050', '#69808c'], 9],
        [540, 900, 1.05, ['#445a69', '#9fb0b4'], 21],
      ].map((c) => LY((x) => cloud(x, ...c))),
      R = rowsL((x, a, y, s, r2) => stalk(x, a, y, s * 0.42, r2, ['#5f8a4c', '#86ad5e'], 0), 11, 0.2),
      r = rng(7),
      Q = Array.from({ length: 380 }, () => [r() * 1240 - 60, r(), 0.6 + r() * 0.8, r()]);
    return (x, t, d) =>
      fin(x, () => {
        D(x, A);
        const g = ease(t / 3.4);
        x.save();
        x.translate(540, 850);
        x.scale(1.07, 1.07);
        x.translate(-540, -850);
        D(x, K[0], { x: -620 * (1 - g) + Math.sin(t * 0.22) * 22, a: cl(t) });
        D(x, K[1], { x: 620 * (1 - g) - Math.sin(t * 0.19) * 20, a: cl(t) });
        D(x, K[2], { x: Math.sin(t * 0.16) * 16, a: ease((t - 1) / 2.2) });
        x.restore();
        D(x, B);
        R.forEach((q, j) => row(x, q, ease((t - 2.8 - j * 0.06) / 3.2), Math.sin(t * 1.4 + j) * 0.02));
        const n = ease((t - 2) / 2);
        x.lineCap = 'round';
        for (const [a, u, s, q] of Q) {
          if (q > n) continue;
          const v = (u + t * s * 0.85) % 1,
            y = 930 + v * 1e3;
          x.strokeStyle = `rgba(226,238,238,${(0.2 + q * 0.42) * Math.min(1, v * 8)})`;
          x.lineWidth = 1.4 + s * 2;
          x.beginPath();
          x.moveTo(a - v * 70, y);
          x.lineTo(a - v * 70 - l0(s) * 0.08, y + l0(s));
          x.stroke();
        }
      });
  },
  salt() {
    const A = skyL(['#d5dcda', '#e2e2d8', '#efe4cf', '#ecd3b0'], [0, 1e3, '#8fa3a6', 22, 14, 0.1]),
      B = landL((x) => {
        hills(x, '#b5b0b0', '#98979c', 0.55);
        WS = 700;
        field(x, '#c2ab90', '#8d7a6a', 0);
      });
    const E = (k, s0) => {
      const r2 = rng(s0),
        P2 = [];
      for (let i = 0; i < 16; i++) {
        const q = (i / 16) * TAU,
          R = (1 + (r2() - 0.5) * 0.34) * k;
        P2.push([560 + Math.cos(q) * 430 * R + 60 * Math.sin(q * 2), 1600 + Math.sin(q) * 128 * R]);
      }
      return spl(P2, true, 16);
    };
    const F = LY((x) => {
        wc(x, E(1, 4), '#7fb0b0', { a: 0.92, v: 0.26, n: 20, c2: '#6f9a9c', e: 0.35 });
        wc(x, E(0.6, 6), '#4f8790', { a: 0.55, v: 0.4, n: 18, e: 0 });
      }),
      R1 = LY((x) => wc(x, E(1.12, 4), '#d9cdb8', { a: 0.7, v: 0.4, n: 20, e: 0 })),
      R2 = LY((x) => {
        wc(x, E(1, 4), '#f7f3ea', { a: 0.96, v: 0.34, n: 20, e: 0.14 });
        wc(x, E(0.86, 4), '#e9e8df', { a: 0.8, v: 0.4, n: 14, e: 0.1 });
      }),
      P = LY((x) => {
        wc(x, E(0.74, 4), '#8fb3ab', { a: 0.94, v: 0.26, n: 20, c2: '#6f9a9c', e: 0.35 });
        wc(x, E(0.5, 6), '#54848c', { a: 0.55, v: 0.4, n: 18, e: 0 });
      }),
      G = LY((x) => {
        for (let i = 0; i < 5; i++)
          wc(
            x,
            spl(
              [
                [300 + i * 100, 1570 + (i % 3) * 26],
                [370 + i * 100, 1564 + (i % 3) * 26],
                [440 + i * 100, 1571 + (i % 3) * 26],
                [370 + i * 100, 1576 + (i % 3) * 26],
              ],
              true,
              20,
            ),
            '#e4efe8',
            { a: 0.6, n: 8, v: 0.2, e: 0 },
          );
      });
    const r = rng(9),
      C = [];
    for (let i = 0; i < 46; i++) {
      const a = r() * 1080,
        b = 1420 + r() * 430;
      if (Math.hypot((a - 560) / 480, (b - 1600) / 150) < 1) continue;
      const w = 14 + r() * 46;
      C.push([
        LYs(120, 60, (x) =>
          wc(
            x,
            spl(
              [
                [60 - w, 30],
                [60 - w * 0.3, 30 - w * 0.18],
                [60 + w, 30],
                [60 + w * 0.2, 30 + w * 0.16],
              ],
              true,
              12,
            ),
            '#f1ebdd',
            { a: 0.75, n: 7, v: 0.36, e: 0.08 },
          ),
        ),
        a,
        b,
      ]);
    }
    const S = (x, c, k, a = 1) => {
      x.save();
      x.globalAlpha *= a;
      x.translate(560, 1600);
      x.scale(k, k);
      x.translate(-560, -1600);
      x.drawImage(c, 0, 0);
      x.restore();
    };
    return (x, t, d) =>
      fin(x, () => {
        D(x, A);
        D(x, B);
        const p = ease((t - 1.3) / 3);
        S(x, R1, 1, p);
        S(x, R2, 1, ease((t - 1.1) / 2.4));
        S(x, F, 1.02 - 0.27 * p, 1 - ease((t - 2.6) / 1.8));
        S(x, P, 1.36 - 0.36 * p, ease((t - 1.6) / 2.2));
        D(x, G, { x: Math.sin(t * 0.7) * 12, a: 0.8 });
        C.forEach(([c, a, b], i) => {
          const k = ease((t - 2 - (i % 9) * 0.22) / 1.2);
          if (k > 0) {
            x.globalAlpha = k;
            x.drawImage(c, a - 60, b - 30);
            x.globalAlpha = 1;
          }
        });
      });
  },
  fire() {
    const A = skyL(['#0f1630', '#17213f', '#263453', '#4a4c66'], [0, 900, '#080c1e', 18, 16, 0.14]),
      ST = LY((x) => stars(x, 70)),
      B = landL((x) => {
        hills(x, '#3f4665', '#2a2f4c', 0.85);
        WS = 700;
        field(x, '#3f3440', '#1e1a28', 0);
      }),
      T1 = LY((x) => tree(x, 330, 1610, 1.05, 1)),
      T0 = (() => {
        const x = cv(W, H);
        x.filter = 'brightness(.34) saturate(.6)';
        x.drawImage(T1, 0, 0);
        return x.c;
      })(),
      FL = flames(770, 1640, 1);
    return (x, t, d) =>
      fin(x, () => {
        D(x, A);
        D(x, ST);
        D(x, B);
        const k = ease((t - 0.8) / 2.6),
          l = ease((t - 2.6) / 2.8);
        D(x, T0);
        D(x, T1, { a: l });
        FL(x, t, k);
      });
  },
  still() {
    const A = skyL(['#0b1228', '#121c3a', '#22345a', '#5f6a88', '#d7a98c'], [0, 900, '#070b1c', 18, 18, 0.13]),
      S1 = LY((x) => stars(x, 70)),
      S2 = LY((x) => stars(x, 170)),
      B = landL((x) => {
        hills(x, '#4c5376', '#2f3555', 0.85);
        WS = 700;
        field(x, '#332d42', '#181624', 0);
      }),
      FL = flames(560, 1440, 0.3);
    return (x, t, d) =>
      fin(x, () => {
        D(x, A);
        D(x, S1);
        D(x, S2, { a: ease(t / 5) });
        cam(x, 1.05 - 0.05 * ease(t / d));
        D(x, B);
        FL(x, t, 1);
      });
  },
};
function l0(s) {
  return 24 + s * 34;
}
function LYs(w, h, fn) {
  const x = cv(w, h);
  fn(x);
  return x.c;
}
function flames(a, y, s) {
  WS = 8101;
  const one = (w, h, c, o) =>
      LY((x) =>
        wc(
          x,
          spl([
            [a - w * s, y],
            [a - w * 1.1 * s, y - h * 0.3 * s],
            [a - w * 0.35 * s, y - h * 0.52 * s],
            [a - w * 0.3 * s, y - h * 0.8 * s],
            [a + w * 0.1 * s, y - h * s],
            [a + w * 0.28 * s, y - h * 0.62 * s],
            [a + w * 0.9 * s, y - h * 0.4 * s],
            [a + w * s, y],
          ]),
          c,
          { n: 16, v: 0.2, ...o },
        ),
      ),
    F = [one(78, 230, '#c9502f', { a: 0.9 }), one(56, 168, '#ec8a3c', { a: 0.92, e: 0 }), one(32, 104, '#ffd98a', { a: 0.95, e: 0 })],
    W0 = LY((x) => {
      for (const [p, q, ro] of [
        [-70, 6, 0.16],
        [60, 8, -0.2],
        [0, 16, 0.04],
      ]) {
        x.save();
        x.translate(a + p * s * 0.4, y + q * s);
        x.rotate(ro);
        wc(
          x,
          [
            [-120 * s, -11 * s],
            [120 * s, -9 * s],
            [122 * s, 10 * s],
            [-118 * s, 12 * s],
          ],
          '#3b2420',
          { a: 0.95, n: 10, v: 0.08 },
        );
        x.restore();
      }
    });
  return (x, t, k) => {
    const b = k * (0.95 + 0.05 * Math.sin(t * 2.1) + 0.03 * Math.sin(t * 3.7 + 1));
    x.save();
    x.globalCompositeOperation = 'screen';
    const g = x.createRadialGradient(a, y - 60 * s, 0, a, y - 60 * s, 560 * s);
    g.addColorStop(0, `rgba(240,150,70,${0.5 * b})`);
    g.addColorStop(0.4, `rgba(190,90,50,${0.26 * b})`);
    g.addColorStop(1, 'rgba(120,50,40,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.restore();
    F.forEach((c, i) => {
      const kk = cl(k * 1.25 - i * 0.1);
      if (kk <= 0) return;
      x.save();
      x.translate(a, y);
      x.transform(0.55 + 0.45 * kk, 0, Math.sin(t * 1.7 + i * 1.3) * 0.05, kk * (0.95 + 0.07 * Math.sin(t * 2.9 + i * 1.9)), 0, 0);
      x.translate(-a, -y);
      x.drawImage(c, 0, 0);
      x.restore();
    });
    x.drawImage(W0, 0, 0);
  };
}
