const page = (d, s = 100) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['والضحى'],
  sub: 'سورة الضحى',
  ref: 'سورة الضحى، الآيات ١ إلى ١١',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 3,
  fps: 15,
  veil: 0.3,
  shade: '20,10,4',
  colors: { ink: '#fff6e2', gold: '#ffeab8' },
  pages: Object.fromEntries(Array.from({ length: 11 }, (_, i) => [i, page([5, 6.5, 6, 6, 6.5, 6, 6, 6, 6, 6, 6.5][i], [130, 110, 100, 92, 92, 100, 100, 100, 100, 100, 104][i])])),
  shots: [
    { n: 'duha', shade: 0.85 },
    { n: 'night', from: [1, -0.7], fade: 1.6, shade: 0.7 },
    { n: 'dawn', from: [3, -0.7], fade: 1.6, shade: 0.7 },
    { n: 'home', from: [5, -0.6], fade: 1.3, shade: 0.7 },
    { n: 'path', from: [6, -0.6], fade: 1.3, shade: 0.7 },
    { n: 'harvest', from: [7, -0.6], fade: 1.3, shade: 0.7 },
    { n: 'threshold', from: [8, -0.6], fade: 1.3, shade: 0.7 },
    { n: 'duha', from: [10, -0.6], fade: 1.6, shade: 0.85 },
  ],
};
const HZ = 1330;
const hill = (P) => (x) => shapeOf(x, [...arcOf(P, 14), [W + 60, H + 20], [-60, H + 20]]);
/** Punch marks scattered under a hill's crest, closer together near the top. */
const punched = (P, n, depth, seed) => (x) => {
  const C = arcOf(P, 14),
    r = rng(seed);
  for (let i = 0; i < n; i++) {
    const [a, b] = C[(r() * C.length) | 0],
      u = Math.pow(r(), 1.7);
    ball(x, a + (r() - 0.5) * 30, b + 18 + u * depth, 2.6 + u * 2.4);
  }
};
const rays = (cx, cy, n) => (a, b) => {
  if (b > HZ + 40) return 0;
  const d = Math.hypot(a - cx, b - cy);
  return Math.cos(Math.atan2(b - cy, a - cx) * n) * 7 * cl((d - 130) / 160) * cl(1.15 - d / 1500);
};
const palmAt = (S, a, b, s, lean, metal, fruit) => {
  const T = arcOf([[a, b], [a + lean * 0.2, b - 220 * s], [a + lean, b - 430 * s]], 14),
    [c, d] = T.at(-1);
  S.raise((x) => T.forEach((p, i) => i && wire(x, [T[i - 1], p], (40 - i * 0.6) * s)), { level: 22, tall: 14, round: 6, metal });
  S.cut((x) => T.forEach(([p, q], i) => i % 2 && wire(x, arcOf([[p - 17 * s, q - 6 * s], [p, q + 5 * s], [p + 17 * s, q - 6 * s]], 4), 3)), 6);
  const F = Array.from({ length: 11 }, (_, i) => {
    const m = -Math.PI / 2 + (i - 5) * 0.41,
      l = (205 + ((i * 53) % 30)) * s;
    return arcOf([[c, d], [c + Math.cos(m) * l * 0.55, d + Math.sin(m) * l * 0.6 - 30 * s], [c + Math.cos(m) * l, d + Math.sin(m) * l * 0.55 + 74 * s * Math.abs(Math.cos(m))]], 14);
  });
  const blade = (P) => {
    const side = (k) => P.map(([p, q], i) => {
      const n = Math.min(i, P.length - 2),
        g = Math.atan2(P[n + 1][1] - P[n][1], P[n + 1][0] - P[n][0]),
        z = 27 * s * Math.sin(Math.PI * Math.pow(i / P.length, 0.7)) * (i % 2 ? 1 : 0.72);
      return [p - Math.sin(g) * z * k, q + Math.cos(g) * z * k];
    });
    return [...side(1), ...side(-1).reverse()];
  };
  for (const odd of [0, 1]) {
    S.raise((x) => F.forEach((P, i) => i % 2 === odd && shapeOf(x, blade(P))), { level: 30 + odd * 8, tall: 13, round: 6, metal });
    S.cut((x) => F.forEach((P, i) => {
      if (i % 2 !== odd) return;
      wire(x, P, 4);
      P.forEach(([p, q], k) => {
        if (k < 3 || k % 2) return;
        const n = Math.min(k, P.length - 2),
          g = Math.atan2(P[n + 1][1] - P[n][1], P[n + 1][0] - P[n][0]);
        for (const e of [-1, 1]) wire(x, [[p, q], [p + Math.cos(g + e * 0.9) * 19 * s, q + Math.sin(g + e * 0.9) * 19 * s]], 2.4);
      });
    }), 5);
  }
  if (fruit)
    S.raise((x) => {
      for (const e of [-1, 1]) for (let i = 0; i < 15; i++) ball(x, c + e * (36 + (i % 3) * 17 - Math.floor(i / 3) * 3) * s, d + (34 + Math.floor(i / 3) * 24 + (i % 3) * 5) * s, 10 * s, 13 * s);
    }, { level: 46, tall: 11, round: 4, metal: fruit });
};
const field = (S, metal, seed) => {
  const r = rng(seed);
  S.raise((x) => {
    for (let i = 0; i < 90; i++) {
      const u = r(),
        a = r() * W,
        b = HZ + 130 + u * 440,
        s = 0.5 + u * 0.9;
      for (let k = 0; k < 6; k++) ball(x, a + Math.cos((k / 6) * TAU) * 11 * s, b + Math.sin((k / 6) * TAU) * 8 * s, 6.4 * s, 5 * s);
    }
  }, { level: 6, tall: 9, round: 3, metal, keep: 1 });
  S.cut((x) => {
    for (let i = 0; i < 170; i++) {
      const u = r(),
        a = r() * W,
        b = HZ + 120 + u * 470,
        l = 18 + u * 30;
      for (const k of [-0.4, 0, 0.4]) wire(x, [[a, b], [a + k * l, b - l]], 2.6);
    }
  }, 4);
};
const FAR = [[-60, HZ - 40], [130, HZ - 150], [300, HZ - 70], [470, HZ - 170], [680, HZ - 60], [860, HZ - 180], [1140, HZ - 50]],
  MID = [[-60, HZ + 40], [220, HZ - 24], [520, HZ + 50], [800, HZ - 10], [1140, HZ + 46]],
  NEAR = [[-60, HZ + 170], [260, HZ + 120], [620, HZ + 190], [1140, HZ + 110]];
const lands = (S, C) => {
  S.raise(hill(FAR), { level: 6, tall: 20, round: 16, metal: C[0] }).cut(punched(FAR, 420, 170, 3), 6);
  S.raise(hill(MID), { level: 14, tall: 20, round: 16, metal: C[1] }).cut(punched(MID, 420, 170, 4), 6);
  S.raise(hill(NEAR), { level: 22, tall: 20, round: 16, metal: C[2] });
};
const turned = (S, from, to, low = 0.62, dims = [1, 1]) => [S.lit(from, low, dims[0]), S.lit(to, low, dims[1])];
/** Two lightings of one sheet; the light passes slowly from the first to the second. */
const plate = (make, o = {}) => () => {
  const [A, B] = make();
  return (x, t, d) => {
    const u = ease(t / (d + 0.6)),
      z = 1 + (o.zoom ?? 0.045) * (o.out ? 1 - u : u);
    x.translate(o.cx ?? 540, o.cy ?? 1200);
    x.scale(z, z);
    x.translate(-(o.cx ?? 540), -(o.cy ?? 1200));
    x.drawImage(A, 0, 0);
    x.globalAlpha = u;
    x.drawImage(B, 0, 0);
    x.globalAlpha = 1;
  };
};
const stars = (S, seed, n, low) => {
  const r = rng(seed);
  S.raise((x) => {
    for (let i = 0; i < n; i++) {
      const a = r() * W,
        b = 30 + r() * low,
        s = 5 + r() * r() * 17,
        P = [];
      if (b > 180 && b < 560 && a > 70 && a < 930) continue;
      for (let k = 0; k < 16; k++) P.push([a + Math.cos((k / 16) * TAU) * (k % 2 ? s * 0.42 : s), b + Math.sin((k / 16) * TAU) * (k % 2 ? s * 0.42 : s)]);
      shapeOf(x, P);
    }
  }, { level: 4, tall: 12, round: 3, metal: 'silver' });
};
const SCENES = {
  duha: plate(() => {
    const S = new Sheet('gold', 3).shape(rays(700, 1010, 28));
    S.raise((x) => ball(x, 700, 1010, 116), { level: 12, tall: 26, round: 26, metal: 'gold' });
    S.cut((x) => {
      x.lineWidth = 5;
      for (const r of [88, 134]) {
        x.beginPath();
        x.arc(700, 1010, r, 0, TAU);
        x.stroke();
      }
    }, 7);
    lands(S, ['copper', 'bronze', 'gold']);
    field(S, 'copper', 8);
    palmAt(S, 170, HZ + 150, 1, 46, 'bronze', 'copper');
    palmAt(S, 330, HZ + 100, 0.7, -26, 'bronze', 'copper');
    return turned(S, -2.7, -0.9, 0.62, [1.22, 1.5]);
  }),
  night: plate(() => {
    const S = new Sheet('steel', 5);
    S.shape((a, b) => (b < HZ ? Math.sin(Math.hypot(a - 300, b - 980) * 0.05) * 1.7 : 0));
    stars(S, 12, 74, 1080);
    S.raise((x) => {
      ball(x, 300, 980, 92);
      x.globalCompositeOperation = 'destination-out';
      ball(x, 336, 958, 80);
      x.globalCompositeOperation = 'source-over';
    }, { level: 10, tall: 22, round: 9, metal: 'silver' });
    S.raise(hill(FAR), { level: 6, tall: 18, round: 16, metal: 'steel' }).cut(punched(FAR, 320, 130, 5), 5);
    S.raise((x) => x.fillRect(-10, HZ + 10, W + 20, H), { level: 2, tall: 4, round: 6, metal: 'steel' });
    S.raise((x) => {
      const r = rng(9);
      for (let i = 0; i < 90; i++) {
        const u = r(),
          b = HZ + 40 + u * 540,
          near = r() < 0.4,
          a = near ? 300 + (r() - 0.5) * (120 + u * 160) : r() * W,
          l = 30 + u * 90 * r();
        ball(x, a, b, l, 2.6 + u * 3);
      }
    }, { level: 5, tall: 6, round: 2, metal: 'silver' });
    S.raise((x) => shapeOf(x, arcOf([[560, HZ + 110], [690, HZ + 62], [860, HZ + 34], [1120, HZ + 10], [1120, HZ + 150], [900, HZ + 140], [700, HZ + 126], [560, HZ + 110]], 12)), { level: 14, tall: 18, round: 12, metal: 'steel' });
    palmAt(S, 930, HZ + 90, 0.95, -44, 'steel');
    palmAt(S, 800, HZ + 84, 0.7, 20, 'steel');
    return turned(S, -2.5, -1.5, 0.62, [1, 0.94]);
  }, { zoom: 0.03 }),
  dawn: plate(() => {
    const S = new Sheet('bronze', 7).shape(rays(540, HZ - 90, 24));
    S.raise((x) => ball(x, 540, HZ - 90, 128), { level: 10, tall: 26, round: 26, metal: 'gold' });
    lands(S, ['bronze', 'bronze', 'copper']);
    return turned(S, -2.2, -1.57, 0.66, [0.62, 1.4]);
  }),
  home: plate(() => {
    const S = new Sheet('steel', 9);
    stars(S, 23, 60, 960);
    S.raise(hill(FAR), { level: 6, tall: 18, round: 16, metal: 'steel' }).cut(punched(FAR, 320, 130, 5), 5);
    S.raise(hill(MID.map(([a, b]) => [a, b + 60])), { level: 12, tall: 16, round: 14, metal: 'steel' });
    S.raise((x) => x.fillRect(250, 1010, 580, 480), { level: 20, tall: 16, round: 8, metal: 'bronze' });
    S.raise((x) => x.fillRect(224, 972, 632, 50), { level: 32, tall: 14, round: 7, metal: 'bronze' });
    S.raise((x) => { for (let i = 0; i < 9; i++) x.fillRect(240 + i * 69, 930, 40, 46); }, { level: 30, tall: 12, round: 6, metal: 'bronze' });
    S.cut((x) => {
      for (let j = 0; j < 9; j++) {
        wire(x, [[256, 1070 + j * 47], [824, 1070 + j * 47]], 3);
        for (let i = 0; i < 7; i++) wire(x, [[300 + i * 88 + (j % 2) * 44, 1070 + j * 47], [300 + i * 88 + (j % 2) * 44, 1117 + j * 47]], 3);
      }
    }, 3.4);
    const arch = (a, b, w, h) => (x) => {
      x.beginPath();
      x.moveTo(a - w, b);
      x.lineTo(a - w, b - h + w);
      x.arc(a, b - h + w, w, Math.PI, 0);
      x.lineTo(a + w, b);
      x.fill();
    };
    S.raise(arch(540, 1490, 128, 380), { level: 34, tall: 14, round: 8, metal: 'copper' });
    S.raise(arch(540, 1492, 98, 346), { level: 16, tall: 10, round: 20, metal: 'gold' });
    for (const a of [336, 744]) {
      S.raise(arch(a, 1290, 50, 130), { level: 32, tall: 12, round: 6, metal: 'copper' });
      S.raise(arch(a, 1284, 34, 104), { level: 16, tall: 8, round: 12, metal: 'gold' });
      S.cut((x) => { for (let i = -1; i < 2; i++) wire(x, [[a + i * 17, 1190], [a + i * 17, 1282]], 4); wire(x, [[a - 32, 1240], [a + 32, 1240]], 4); }, 9);
    }
    S.raise((x) => shapeOf(x, [[432, 1492], [648, 1492], [760, H + 10], [320, H + 10]]), { level: 20, tall: 10, round: 10, metal: 'gold' });
    S.cut((x) => { for (let i = 0; i < 6; i++) wire(x, [[425 - i * 14 - i * i * 2, 1530 + i * 52 + i * i * 5], [655 + i * 14 + i * i * 2, 1530 + i * 52 + i * i * 5]], 4); }, 5);
    palmAt(S, 120, 1560, 1, 30, 'steel');
    palmAt(S, 985, 1580, 1.05, -30, 'steel');
    return turned(S, -2.6, -1.2, 0.62, [0.9, 1.25]);
  }, { cy: 1400, zoom: 0.07 }),
  path: plate(() => {
    const S = new Sheet('steel', 11).shape(rays(610, HZ - 60, 22));
    stars(S, 31, 40, 820);
    S.raise((x) => ball(x, 610, HZ - 60, 76), { level: 10, tall: 22, round: 18, metal: 'gold' });
    const D = [[-60, HZ + 10], [240, HZ - 60], [560, HZ + 6], [820, HZ - 50], [1140, HZ + 16]];
    S.raise(hill(D), { level: 8, tall: 20, round: 18, metal: 'bronze' }).cut(punched(D, 1000, 620, 6), 6);
    const E = [[-60, HZ + 330], [200, HZ + 250], [420, HZ + 380], [560, H + 40]];
    const L = [],
      R = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60,
        y = lerp(HZ + 4, H + 40, Math.pow(u, 1.5)),
        m = 600 + Math.sin(u * 7.2) * 150 * (0.25 + u * 0.75),
        w = 5 + Math.pow(u, 1.4) * 120;
      L.push([m - w, y]);
      R.unshift([m + w, y]);
    }
    S.raise((x) => shapeOf(x, [...L, ...R]), { level: 20, tall: 14, round: 9, metal: 'gold' });
    S.cut((x) => { for (const k of [0.3, 0.7]) wire(x, L.map(([a, b], i) => [lerp(a, R[60 - i][0], k), b]), 3); }, 4);
    return turned(S, -2.4, -1.4, 0.6, [1, 1.3]);
  }, { cx: 600, cy: 1290, zoom: 0.08 }),
  harvest: plate(() => {
    const S = new Sheet('bronze', 13).shape(rays(300, 1000, 26));
    S.raise((x) => ball(x, 300, 1000, 88), { level: 10, tall: 24, round: 20, metal: 'gold' });
    lands(S, ['copper', 'bronze', 'bronze']);
    palmAt(S, 860, HZ + 190, 1.18, -70, 'gold', 'copper');
    palmAt(S, 620, HZ + 130, 0.72, 34, 'gold', 'copper');
    const r = rng(4);
    for (let j = 0; j < 5; j++) {
      const s = 0.72 + j * 0.15,
        b = HZ + 250 + j * 92,
        E = Array.from({ length: 15 - j }, (_, i) => [i * (84 + j * 14) - 20 + (r() - 0.5) * 26, (r() - 0.5) * 34, r() * 40]);
      S.raise((x) => E.forEach(([a, k, l]) => wire(x, arcOf([[a, b + 170], [a, b + 40], [a + k, b - (70 + l) * s]], 6), 6 * s)), { level: 26 + j * 5, tall: 7, round: 3, metal: 'gold' });
      S.raise((x) => E.forEach(([a, k, l]) => {
        for (let i = 0; i < 6; i++) for (const e of [-1, 1]) {
          x.beginPath();
          x.ellipse(a + k + e * 8 * s, b - (70 + l + i * 15) * s, 7 * s, 13 * s, e * 0.5, 0, TAU);
          x.fill();
        }
      }), { level: 32 + j * 5, tall: 11, round: 3, metal: 'gold' });
    }
    return turned(S, -2.8, -1, 0.62, [1.2, 1.45]);
  }),
  threshold: plate(() => {
    const S = new Sheet('bronze', 17);
    S.cut((x) => {
      for (let j = 0; j < 26; j++) {
        wire(x, [[0, 40 + j * 62], [W, 40 + j * 62]], 4);
        for (let i = 0; i < 9; i++) wire(x, [[(j % 2) * 66 + i * 132, 40 + j * 62], [(j % 2) * 66 + i * 132, 102 + j * 62]], 4);
      }
    }, 4);
    const arch = (w, top) => (x) => {
      x.beginPath();
      x.moveTo(560 - w, 1600);
      x.lineTo(560 - w, top + w);
      x.arc(560, top + w, w, Math.PI, 0);
      x.lineTo(560 + w, 1600);
      x.fill();
    };
    S.raise(arch(370, 760), { level: 12, tall: 18, round: 10, metal: 'copper' });
    S.cut((x) => { for (let i = 0; i <= 14; i++) { const q = Math.PI + (i / 14) * Math.PI; wire(x, [[560 + Math.cos(q) * 306, 1130 + Math.sin(q) * 306], [560 + Math.cos(q) * 366, 1130 + Math.sin(q) * 366]], 4); } }, 6);
    S.raise(arch(300, 830), { level: 4, tall: 12, round: 40, metal: 'gold' });
    S.raise((x) => x.fillRect(-20, 1560, W + 40, 500), { level: 18, tall: 14, round: 10, metal: 'bronze' });
    S.raise((x) => shapeOf(x, [[262, 1562], [858, 1562], [980, H + 10], [120, H + 10]]), { level: 26, tall: 10, round: 10, metal: 'gold' });
    S.raise((x) => shapeOf(x, arcOf([[690, 1690], [640, 1620], [650, 1500], [716, 1430], [724, 1370], [706, 1330], [800, 1330], [782, 1370], [790, 1430], [856, 1500], [866, 1620], [816, 1690], [690, 1690]], 8)), { level: 40, tall: 34, round: 26, metal: 'silver' });
    S.cut((x) => { for (const [b, w] of [[1440, 66], [1470, 86], [1600, 112]]) wire(x, arcOf([[753 - w, b - 10], [753, b + 14], [753 + w, b - 10]], 8), 5); }, 7);
    S.raise((x) => { x.lineWidth = 18; x.beginPath(); x.ellipse(858, 1450, 48, 82, 0.2, -1.9, 1.7); x.stroke(); }, { level: 42, tall: 14, round: 5, metal: 'silver' });
    S.raise((x) => {
      for (const [a, b] of [[330, 1590], [372, 1568], [416, 1558], [462, 1562], [506, 1584], [352, 1614], [398, 1598], [444, 1594], [486, 1612], [420, 1624]]) {
        x.beginPath();
        x.ellipse(a, b, 31, 19, (a % 7) * 0.2 - 0.6, 0, TAU);
        x.fill();
      }
    }, { level: 44, tall: 18, round: 7, metal: 'copper' });
    S.raise((x) => shapeOf(x, arcOf([[268, 1620], [420, 1646], [572, 1620], [534, 1700], [470, 1734], [370, 1734], [306, 1700], [268, 1620]], 8)), { level: 48, tall: 28, round: 18, metal: 'silver' });
    S.cut((x) => { wire(x, arcOf([[286, 1654], [420, 1680], [554, 1654]], 8), 5); for (let i = 0; i < 9; i++) ball(x, 318 + i * 25, 1682 + Math.sin((i / 8) * Math.PI) * 16, 5); }, 7);
    return turned(S, -2.6, -1.1, 0.62, [1.12, 1.32]);
  }, { cy: 1500 }),
};
