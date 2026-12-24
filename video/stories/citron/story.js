const page = (d, s = 78) => ({ d, s });
const STORY = {
  title: ['كالأترجة'],
  sub: 'صحيح البخاري ٥٠٢٠',
  ref: 'صحيح البخاري ٥٠٢٠',
  isnad: 1,
  hold: 2.6,
  fps: 15,
  flat: 1,
  colors: { ink: '#2f261c', gold: '#8a5317' },
  pages: { 0: page(6, 62), 1: page(8), 2: page(8), 3: page(8.5, 74), 4: page(9, 72) },
  shots: [
    { n: 'citron' },
    { n: 'date', from: [2, -0.6], fade: 1.2 },
    { n: 'basil', from: [3, -0.6], fade: 1.2 },
    { n: 'colocynth', from: [4, -0.6], fade: 1.2 },
  ],
};
const LEAF = ['#24401f', '#3f6430', '#6f9347', '#b3c574'];
const drawing = (w, h, px, py, fn) => {
  const x = cv(w, h);
  fn(x);
  return { c: x.c, px, py };
};
const onPlate = (fn) => drawing(W, H, 0, 0, fn);
const seen = (x, l, alpha = 1) => stamp(x, l, 0, 0, 0, 1, 1, alpha);
/** A round body of radii `a`, `b`; `shape(q)` scales the radius at each angle, and `skin(x, y)` raises the surface. */
function fruit(a, b, colours, { shape = () => 1, skin = () => 0, paint, gap = 8, seed = 1, depth = 0.8, ink = 0.75, lines } = {}) {
  const w = Math.ceil(a * 2.5),
    h = Math.ceil(b * 2.5),
    reach = (x, y) => {
      const u = (x - w / 2) / a,
        v = (y - h / 2) / b;
      return Math.hypot(u, v) / shape(Math.atan2(v, u));
    };
  const c = solid(w, h, {
    inside: (x, y) => (1 - reach(x, y)) * Math.min(a, b),
    height: (x, y) => Math.sqrt(Math.max(0, 1 - reach(x, y) ** 2)) * Math.min(a, b) * depth + skin(x - w / 2, y - h / 2),
    lines: lines ? (x, y) => lines(x - w / 2, y - h / 2) : (x, y) => y - Math.sqrt(Math.max(0, 1 - ((x - w / 2) / a / 1.2) ** 2)) * b * 0.35,
    paint: paint && ((x, y, c, light) => paint(x - w / 2, y - h / 2, c, light, reach(x, y))),
    colours,
    gap,
    ink,
    seed,
  });
  return { c, px: w / 2, py: h / 2 };
}
const hangs = (l, b) => ({ ...l, py: l.py - b });
const growing = (t, at, length) => ease((t - at) / length);
const sway = (clock, i, size = 1) => (Math.sin(clock * 0.8 + i * 1.7) * 0.6 + Math.sin(clock * 0.47 + i * 2.9) * 0.4) * 0.03 * size;
const flower = (petal, core, n, size) =>
  drawing(size * 2.4, size * 2.4, size * 1.2, size * 1.2, (x) => {
    const l = leaf(size, size * 0.46, petal, { ribs: 4, gap: 5, belly: 1.2, seed: 4 });
    for (let i = 0; i < n; i++) stamp(x, l, size * 1.2, size * 1.2, (i / n) * TAU + 0.3);
    const r = rng(size);
    for (let i = 0; i < 16; i++) {
      const q = r() * TAU,
        m = size * (0.12 + r() * 0.22),
        P = [[size * 1.2, size * 1.2], [size * 1.2 + Math.cos(q) * m, size * 1.2 + Math.sin(q) * m]];
      inkLine(x, P, 1.4, 1, 0.7);
      x.fillStyle = core;
      x.beginPath();
      x.arc(...P[1], size * 0.045, 0, TAU);
      x.fill();
    }
  });
const SCENES = {
  citron() {
    const YELLOW = ['#8b5a14', '#c98f1f', '#ecc13d', '#f8e07c', '#fdf2b4'],
      big = knobs(460, 620, 40, 19, 4),
      fine = knobs(460, 620, 17, 4, 8),
      bump = (x, y) => big(x, y) + fine(x, y),
      knob = (q) => 1 + 0.17 * Math.exp(-(((q - Math.PI / 2) / 0.2) ** 2)) + 0.03 * Math.sin(q * 5 + 1) + 0.02 * Math.sin(q * 9),
      whole = hangs(fruit(172, 232, YELLOW, { shape: knob, skin: bump, seed: 3, gap: 9 }), 226),
      small = hangs(fruit(98, 132, YELLOW.map((c) => mix(c, '#7d9a3a', 0.35)), { shape: knob, skin: (x, y) => bump(x * 1.7, y * 1.7) * 0.6, seed: 6, gap: 7 }), 128),
      half = fruit(176, 176, ['#d8c79c', '#f3e8c4', '#fdf8e4', '#fffdf2'], {
        shape: (q) => 1 + 0.02 * Math.sin(q * 7) + 0.012 * Math.sin(q * 13),
        depth: 0.06,
        ink: 0,
        paint: (x, y, c, light, u) => {
          if (u > 0.93) return hex(mix('#d9a62a', '#f3cf55', (y / 176) * -0.5 + 0.5));
          if (u > 0.5) return;
          const q = Math.atan2(y, x),
            s = Math.abs((((q / TAU) * 10) % 1 + 1) % 1 - 0.5) * 2;
          if (u < 0.06 || s > 0.9 - 0.02 / u || u > 0.47) return hex('#f6ecca');
          return hex(mix('#d9b64a', '#f7e89c', cl(0.5 + noise(q * 260, u * 900) * 0.7 - u * 0.4 + 0.3)));
        },
      }),
      branch = onPlate((x) => {
        stem(x, [[1110, 975], [930, 1000], [720, 985], [520, 1030], [330, 1105]], 26, 9, '#8d8a4f', '#4d4a2a');
        stem(x, [[700, 990], [668, 1030], [655, 1082]], 15, 12, '#8d8a4f', '#4d4a2a');
        stem(x, [[930, 1002], [936, 1050], [928, 1108]], 12, 9, '#8d8a4f', '#4d4a2a');
        stem(x, [[840, 990], [800, 950], [742, 930]], 9, 6, '#8d8a4f', '#4d4a2a');
      }),
      BLADES = [0, 1, 2].map((i) => leaf([300, 260, 210][i], [128, 112, 96][i], LEAF, { bow: [16, -14, 10][i], seed: i + 1, ribs: 9, teeth: 70 })),
      LEAVES = [[330, 1105, 2.5, 0, 1], [420, 1066, -2.5, 1, 0.94], [520, 1030, 1.95, 2, 1.1], [560, 1015, -1.95, 0, 0.76], [742, 930, -2.75, 2, 0.9], [830, 990, 1.1, 1, 0.9], [1010, 988, 1.25, 0, 0.94], [980, 996, -1.1, 1, 0.8]],
      bloom = flower(['#a98aa0', '#d9c1cf', '#f4e8ea', '#fffafa'], '#d99a2b', 5, 66);
    return (x, t, _, clock) => {
      const open = growing(t, STORY.P[1].a - 0.2, 2.4);
      x.drawImage(PLATE, 0, 0);
      seen(x, branch);
      LEAVES.slice(0, 5).forEach(([a, b, q, k, s], i) => stamp(x, BLADES[k], a, b, q + sway(clock, i), s));
      stamp(x, small, 928, 1104, sway(clock, 5, 0.6), 1);
      stamp(x, whole, 655, 1078, sway(clock, 3, 0.5), 1);
      LEAVES.slice(5).forEach(([a, b, q, k, s], i) => stamp(x, BLADES[k], a, b, q + sway(clock, i + 5), s));
      stamp(x, bloom, 742, 926, sway(clock, 1), 0.7);
      stamp(x, half, 300, 1480 + (1 - open) * 26, (1 - open) * -0.12, 1, 1, open);
    };
  },
  date() {
    const BROWN = ['#2a0f0a', '#5a2413', '#8f431d', '#c9793a', '#f0c288'],
      GOLD = ['#6b3510', '#a8641d', '#d99a35', '#f0c76e', '#fbeaba'],
      wrinkle = (x, y) => noise(x * 9, y * 1.7, 1) * 4.5,
      made = (C, seed) => hangs(fruit(39, 66, C, { skin: wrinkle, seed, gap: 6, shape: (q) => 1 + 0.03 * Math.sin(q * 3 + seed), lines: (x, y) => x * (1 + Math.abs(y) * 0.002) }), 64),
      DATES = [made(BROWN, 1), made(BROWN.map((c) => mix(c, '#7a3010', 0.35)), 2), made(GOLD, 3), made(BROWN, 5)],
      r = rng(14),
      LINES = [],
      FRUIT = [];
    for (let i = 0; i < 17; i++) {
      const u = i / 16 - 0.5,
        P = curve([[640, 1000], [640 + u * 200, 1060], [600 + u * 560, 1190 + Math.abs(u) * -40], [590 + u * 660, 1470 - Math.abs(u) * 330 + r() * 50]], 12);
      LINES.push(P);
      for (let k = 12; k < P.length; k += 5) FRUIT.push([P[k][0], P[k][1], (r() - 0.5) * 1 - u * 0.5, (r() * 4) | 0, r() * 0.14 + 0.92]);
    }
    FRUIT.sort((a, b) => a[1] - b[1]);
    const strands = onPlate((x) => {
        LINES.forEach((P) => {
          inkLine(x, P, 10, 6, 1);
          inkLine(x, P, 7, 3.5, 1, '#d58a2c');
        });
        stem(x, [[1120, 850], [900, 868], [730, 915], [640, 1010]], 46, 34, '#e0a044', '#a8621c');
      }),
      stone = fruit(17, 48, ['#4b2f1c', '#84603a', '#c09a66', '#ead2a4'], { seed: 8, gap: 5, paint: (x, y, c) => (Math.abs(x + 1) < 2.4 && Math.abs(y) < 38 ? hex('#4a2c18') : c) }),
      cut = fruit(48, 80, ['#7a3f1b', '#b06c31', '#d99f5a', '#efc98d'], { seed: 9, depth: 0.12, gap: 6, ink: 0.3, paint: (x, y, c, l, u) => (u > 0.9 ? hex('#5a2413') : Math.hypot(x / 19, y / 50) < 1 ? hex('#8a4d24') : c) });
    return (x, t, _, clock) => {
      const open = growing(t, 3.2, 2);
      x.drawImage(PLATE, 0, 0);
      x.save();
      x.translate(640, 900);
      x.rotate(sway(clock, 1, 0.22));
      x.translate(-640, -900);
      seen(x, strands);
      FRUIT.forEach(([a, b, q, k, s], i) => stamp(x, DATES[k], a, b, q + sway(clock, i % 7, 0.5), s * growing(t, 0.1 + i * 0.012, 1)));
      x.restore();
      stamp(x, cut, 250, 1640, 1.15, 1, 1, open);
      stamp(x, stone, 420, 1668, 1.8, 1, 1, open);
      stamp(x, hangs(DATES[0], -64), 720, 1680, 1.45, 1.1, 1.1, open);
    };
  },
  basil() {
    const GREEN = ['#1d3d26', '#356339', '#63934f', '#a9c777'],
      BLADES = [0, 1, 2].map((i) => leaf([176, 138, 100][i], [88, 70, 52][i], GREEN, { bow: [9, -8, 5][i], ribs: 6, seed: 11 + i, gap: 5, teeth: 46 })),
      bloom = flower(['#a88aa8', '#d8bfd8', '#f3e6f0', '#fffafd'], '#8d5a8c', 5, 30),
      SPRIGS = [
        [[540, 1700], [536, 1500], [556, 1290], [548, 1040]],
        [[540, 1600], [470, 1480], [380, 1360], [318, 1190]],
        [[540, 1560], [620, 1450], [720, 1340], [778, 1150]],
        [[538, 1660], [440, 1600], [330, 1560], [230, 1470]],
        [[540, 1640], [650, 1580], [760, 1550], [860, 1450]],
      ].map((P) => curve(P, 16)),
      stems = onPlate((x) => SPRIGS.slice(1).concat([SPRIGS[0]]).forEach((P, i) => stem(x, P.filter((_, k) => k % 8 === 0 || k === P.length - 1), i === 4 ? 17 : 11, 5, '#7f9a55', '#43592f'))),
      PARTS = [];
    SPRIGS.forEach((P, s) => {
      for (let k = 7; k < P.length - 1; k += 6) {
        const u = k / P.length,
          q = Math.atan2(P[k + 1][1] - P[k][1], P[k + 1][0] - P[k][0]),
          size = lerp(1.12, 0.62, u) * (s ? 0.86 : 1.06);
        if (u > 0.76) PARTS.push([...P[k], q, 'bloom', 0.9, s]);
        for (const side of [-1, 1]) PARTS.push([...P[k], q + side * lerp(1.15, 0.8, u), u > 0.7 ? 2 : u > 0.4 ? 1 : 0, size, s]);
      }
      PARTS.push([...P.at(-1), -1.5, 'bloom', 1.15, s]);
    });
    return (x, t, _, clock) => {
      x.drawImage(PLATE, 0, 0);
      x.save();
      x.translate(540, 1700);
      x.transform(1, 0, sway(clock, 2, 0.5), 1, 0, 0);
      x.translate(-540, -1700);
      seen(x, stems);
      PARTS.forEach(([a, b, q, k, s], i) => {
        const up = growing(t, 0.1 + (1700 - b) * 0.0028, 1.3);
        stamp(x, k === 'bloom' ? bloom : BLADES[k], a, b, q + sway(clock, i, 0.9), s * up);
      });
      x.restore();
    };
  },
  colocynth() {
    const RIND = ['#1f3a1c', '#3f652c', '#7d9d45', '#bfcf74', '#e8eeb0'],
      striped = (x, y, c, light, u) => {
        const s = Math.sin((x / Math.sqrt(Math.max(0.05, 1 - (y / 190) ** 2))) * 0.075 + noise(x * 3, y * 6, 4) * 1.5);
        return s > 0.25 ? c.map((v, k) => lerp(v, [30, 62, 32][k], 0.55 * cl((s - 0.25) * 3))) : undefined;
      },
      melon = fruit(158, 150, RIND, { seed: 21, paint: striped, gap: 8 }),
      little = fruit(92, 88, RIND, { seed: 22, paint: (x, y, ...o) => striped(x * 1.7, y * 1.7, ...o), gap: 7 }),
      half = fruit(140, 136, ['#cbbd8c', '#ece2b4', '#f9f4d6', '#fffdf0'], {
        seed: 23,
        depth: 0.06,
        ink: 0,
        paint: (x, y, c, l, u) => {
          if (u > 0.92) return hex('#55803a');
          const q = Math.atan2(y, x),
            k = Math.round((q / TAU) * 3 - 0.25) + 0.25,
            m = (k / 3) * TAU;
          for (let i = 0; i < 7; i++) {
            const f = m + (i % 2 ? 0.34 : -0.34) * (0.8 + 0.2 * Math.sin(i)),
              d = 0.36 + Math.floor(i / 2) * 0.13,
              a = Math.cos(f) * d * 140,
              b = Math.sin(f) * d * 136,
              g = (x - a) * Math.cos(f) + (y - b) * Math.sin(f),
              n = -(x - a) * Math.sin(f) + (y - b) * Math.cos(f),
              z = Math.hypot(g / 11, n / 6.5);
            if (z < 1) return hex(mix('#a5713a', '#5b3417', z));
          }
        },
      }),
      lobed = [0, 1].map((i) => leaf([230, 180][i], [190, 150][i], ['#2d4427', '#527040', '#86a060', '#c0cb8c'], { lobes: 3, ribs: 7, seed: 31 + i, gap: 6, belly: 0.75 })),
      VINE = curve([[1120, 1190], [930, 1130], [740, 1190], [560, 1150], [370, 1190], [190, 1130], [40, 1170]], 14),
      vine = onPlate((x) => {
        const r = rng(5);
        for (let i = 0; i < 520; i++) {
          const b = 1650 + Math.pow(r(), 1.4) * 210,
            a = r() * W;
          inkLine(x, [[a, b], [a + 14 + r() * 40, b + (r() - 0.5) * 3]], 1.6, 0.7, 0.22 + r() * 0.2, '#8c6233');
        }
        stem(x, VINE.filter((_, k) => k % 14 === 0), 15, 7, '#93a25d', '#53663a');
        for (const [a, b, s, d] of [[470, 1165, 1, 1], [800, 1180, 1.15, -1], [250, 1150, 0.9, 1]]) {
          const P = [];
          for (let i = 0; i < 70; i++) {
            const u = i / 69,
              q = u * 13;
            P.push([a + d * (u * 70 + Math.cos(q) * 20 * u) * s, b - (90 * u + Math.sin(q) * 20 * u) * s]);
          }
          inkLine(x, P, 3.4, 1.6, 0.9, '#5d7340');
        }
        stem(x, [[640, 1172], [628, 1260], [612, 1340]], 10, 8, '#93a25d', '#53663a');
        stem(x, [[905, 1135], [930, 1230], [918, 1330]], 9, 7, '#93a25d', '#53663a');
      }),
      LEAVES = [[930, 1130, -1.2, 0, 1], [740, 1188, 2.2, 1, 1], [560, 1150, -1.9, 0, 0.95], [420, 1180, 1.9, 0, 1], [190, 1130, -1.4, 1, 1.05], [210, 1136, 2, 1, 1.1], [1010, 1150, 1.4, 1, 0.95]],
      shadow = drawing(420, 90, 210, 45, (x) => {
        for (let i = 0; i < 26; i++) {
          const b = 8 + i * 2.9,
            w = Math.sqrt(1 - ((b - 45) / 44) ** 2) * 195;
          inkLine(x, [[210 - w, b], [210 + w, b + 1]], 1.6, 1.2, 0.4, '#5d4125');
        }
      });
    return (x, t, _, clock) => {
      const open = growing(t, 3, 2.2);
      x.drawImage(PLATE, 0, 0);
      seen(x, vine);
      stamp(x, shadow, 630, 1622, 0, 0.92, 0.8);
      LEAVES.forEach(([a, b, q, k, s], i) => stamp(x, lobed[k], a, b, q + sway(clock, i, 0.8), s * (0.86 + 0.14 * growing(t, 0.1 + i * 0.1, 1.6))));
      stamp(x, little, 918, 1412, 0, 1);
      stamp(x, melon, 612, 1480, 0.1, 1);
      stamp(x, shadow, 258, 1652, 0, 0.72, 0.7, open);
      stamp(x, half, 256, 1528 + (1 - open) * 26, 0, 1, 1, open);
    };
  },
};
