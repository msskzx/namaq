const beat = (d, s = 100) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['والعاديات ضبحا'],
  sub: 'سورة العاديات، الآيات ١ إلى ٨',
  ref: 'سورة العاديات، الآيات ١ إلى ٨',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة\nو«تفسير السعدي»',
  hold: 2,
  fps: 15,
  shade: '12,10,18',
  colors: { ink: '#fff4dd', gold: '#f2bd6b' },
  pages: { 0: beat(6), 1: beat(5.5), 2: beat(5.5), 3: beat(5.5), 4: beat(6), 5: beat(6), 6: beat(6), 7: beat(6.5) },
  shots: [
    { n: 'run', shade: 0 },
    { n: 'sparks', from: [1, -0.4], fade: 0.6, shade: 0 },
    { n: 'dawn', from: [2, -0.6], fade: 1.2, shade: 0 },
    { n: 'dust', from: [3, -0.5], fade: 0.9, shade: 0 },
    { n: 'midst', from: [4, -0.5], fade: 0.9, shade: 0 },
    { n: 'barren', from: [5, -0.6], fade: 1.6, shade: 0 },
  ],
};
const wall = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
const range = (y, amp, sd, width = W) => {
  const P = ridge(-40, width + 40, y, amp, sd, 34);
  return [...P, [width + 40, H + 40], [-40, H + 40]];
};
const swell = (a, b, s) =>
  Math.sin(a * 0.013 + b * 0.009 + s) * 0.5 + Math.sin(a * 0.027 - b * 0.021 + s * 2.1) * 0.32 + Math.sin(a * 0.052 + b * 0.047 + s * 0.7) * 0.2;
const DUST_BODY = [24, 18, 26];
const CELL = 3;
const heaps = (r, R) => {
  const all = [[0, 0, R * 0.66]];
  for (let i = 0; i < 9; i++) {
    const q = r() * TAU,
      size = R * (0.26 + r() * 0.24);
    all.push([Math.cos(q) * (R - size) * 0.9, Math.sin(q) * (R - size) * 0.8, size]);
  }
  return all;
};
const heapHeights = (all, R, n, sd) => {
  let high = new Float32Array(n * n).fill(-R),
    solid = new Float32Array(n * n);
  for (const [a, b, size] of all)
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const u = i * CELL - (n * CELL) / 2,
          v = j * CELL - (n * CELL) / 2,
          k = size * 0.28,
          z = Math.min(2.2, 70 / size);
        const d = ((u + swell(u * z, v * z, sd) * k - a) ** 2 + (v + swell(v * z, u * z, sd + 4) * k - b) ** 2) / size ** 2;
        if (d > 1) continue;
        const at = j * n + i;
        high[at] = Math.max(high[at], size * Math.sqrt(1 - d) + b * 0.3);
        solid[at] = Math.max(solid[at], cl((1 - d) * 1.7));
      }
  for (let pass = 0; pass < 3; pass++) {
    const [was, thick] = [high.slice(), solid.slice()];
    for (let at = n; at < n * (n - 1); at++) {
      const around = [at, at - 1, at + 1, at - n, at + n],
        inside = around.filter((k) => was[k] > -R);
      if (inside.length) high[at] = inside.reduce((sum, k) => sum + was[k], 0) / inside.length;
      solid[at] = around.reduce((sum, k) => sum + thick[k], 0) / 5;
    }
  }
  return { high, solid };
};
const puff = (R, sd, lit, dim, [lx, ly] = [-0.5, -0.72]) => {
  const n = Math.ceil((R * 2.3) / CELL),
    wide = n * CELL,
    r = rng(sd * 13),
    x = cv(wide, wide),
    body = cv(n, n),
    { high, solid } = heapHeights(heaps(r, R), R, n, sd),
    shape = body.createImageData(n, n);
  solid.forEach((a, at) => shape.data.set([...DUST_BODY, 225 * a], at * 4));
  body.putImageData(shape, 0, 0);
  x.drawImage(body.c, 0, 0, wide, wide);
  x.lineCap = 'round';
  const strokes = solid.reduce((sum, a) => sum + a, 0) * 0.24;
  for (let got = 0; got < strokes; ) {
    const a = r() * wide,
      b = r() * wide,
      at = Math.floor(b / CELL) * n + Math.floor(a / CELL),
      m = solid[at];
    if (r() >= m) continue;
    got++;
    const gx = (high[at + 2] - high[at - 2]) / (4 * CELL),
      gy = (high[at + 2 * n] - high[at - 2 * n]) / (4 * CELL);
    if (!(Math.hypot(gx, gy) < 12)) continue;
    const steep = 1 / Math.hypot(gx, gy, 1),
      t = cl(0.34 - (gx * lx + gy * ly) * steep * 0.95 + 0.16 * steep + (r() - 0.5) * 0.28) * lerp(0.5, 1, m) * lerp(1.15, 0.6, b / wide);
    if (r() > t * 1.25 + 0.05) continue;
    const q = Math.atan2(gx, -gy) + (r() - 0.5) * 0.35,
      l = 12 + r() * 32,
      ca = (Math.cos(q) * l) / 2,
      sa = (Math.sin(q) * l) / 2,
      bend = (r() - 0.5) * l * 0.2;
    x.globalAlpha = (0.3 + 0.7 * t) * lerp(0.35, 1, m);
    x.strokeStyle = mix(dim, lit, t * 1.35 - 0.1);
    x.lineWidth = (1.2 + r() * 2) * (0.55 + t * 0.7);
    x.beginPath();
    x.moveTo(a - ca, b - sa);
    x.quadraticCurveTo(a - sa * 0.3 + bend, b + ca * 0.3 + bend, a + ca, b + sa);
    x.stroke();
  }
  return placed(x.c, -wide / 2, -wide / 2);
};
const puffs = (R, sd, lit, dim, light) => ({ puff0: puff(R, sd, lit, dim, light), puff1: puff(R, sd + 1, lit, dim, light), puff2: puff(R, sd + 2, mix(lit, dim, 0.5), mix(dim, BOARD, 0.35), light) });
const NIGHT = ['#b0a3ae', '#473f58'];
const DAWNING = ['#eeb088', '#96696e'];
const RISEN = ['#ffe2a8', '#a56f5a'];
const tents = (x, a, b, s, sd, lit) => {
  const r = rng(sd),
    w = 92 * s,
    h = 40 * s,
    P = [
      [a - w, b],
      [a - w * 0.55, b - h * (0.8 + r() * 0.2)],
      [a, b - h * 1.08],
      [a + w * 0.5, b - h * (0.76 + r() * 0.2)],
      [a + w, b],
    ];
  scratches(x, P, { sd, dir: 1.2, gap: 6 * s, long: 26 * s, width: 1.8 * s, colour: lit, tone: (u) => 0.35 + (u - a + w) / w / 3 });
  scratchedEdge(x, P, lit, sd, 2.2 * s);
  x.fillStyle = '#050409';
  x.beginPath();
  x.moveTo(a - 13 * s, b);
  x.lineTo(a - 3 * s, b - h * 0.66);
  x.lineTo(a + 12 * s, b);
  x.fill();
};
const { STONES, FAR, LOW, CAMP } = LIVE.adiyat;
const LAYERS = {
  run() {
    const back = cv(W, H),
      r = rng(4);
    back.fillStyle = BOARD;
    back.fillRect(0, 0, W, H);
    scratches(back, wall(0, 0, W, FAR), {
      sd: 2,
      gap: 9,
      long: 170,
      width: 2,
      colour: (a, b) => mix('#2a3563', '#7a77a4', cl(b / FAR - 0.3) * 1.4),
      tone: (a, b) => 0.12 + 0.36 * (b / FAR) ** 2.2,
    });
    for (let i = 0; i < 70; i++) {
      const [a, b] = [r() * W, 700 + r() * (FAR - 860)];
      back.fillStyle = '#fbeecb';
      back.globalAlpha = 0.4 + r() * 0.6;
      back.beginPath();
      back.arc(a, b, 1 + r() * 2, 0, TAU);
      back.fill();
    }
    back.globalAlpha = 1;
    const P = range(FAR - 6, 95, 17);
    scratches(back, P, { sd: 8, dir: 0.95, gap: 8, long: 55, width: 1.9, colour: '#4a5288', tone: (a, b) => 0.75 - (b - 1090) / 200 });
    scratchedEdge(back, P.slice(0, -2), '#8f97cf', 9, 2.6);
    scratches(back, wall(0, FAR, W, H), {
      sd: 10,
      dir: 0.02,
      gap: 8.5,
      long: 190,
      colour: (a, b, k) => mix('#8a7578', '#4c4358', cl((b - FAR) / 700 + (k - 0.5) * 0.4)),
      tone: (a, b) => 0.5 - (b - FAR) / 1500 + 0.12 * Math.sin(b * 0.03 + a * 0.004),
    });
    for (let i = 0; i < 34; i++) {
      const u = (i + r()) / 34,
        [a, b, size] = [r() * W, lerp(1370, 1880, u), lerp(7, 34, u) * (0.6 + r() * 0.7)],
        P = Array.from({ length: 9 }, (_, k) => [a + Math.cos((k / 9) * TAU) * size * (0.85 + r() * 0.4), b + Math.sin((k / 9) * TAU) * size * (k < 5 ? 0.3 : 0.6 + r() * 0.3)]);
      scratches(back, P, { sd: 60 + i, dir: 0.6, gap: 5, long: 20, width: 1.8, colour: '#9a8c9a', tone: (u, v) => 0.75 - (v - b + size) / (2 * size) });
      scratchedEdge(back, P.slice(4), '#9a8c9a', 90 + i, 1.6);
    }
    return { night: placed(back.c), ...puffs(120, 11, ...NIGHT) };
  },
  sparks() {
    const back = cv(W, H),
      front = cv(W, H),
      r = rng(9);
    back.fillStyle = BOARD;
    back.fillRect(0, 0, W, H);
    scratches(back, wall(0, 0, W, 1200), {
      sd: 5,
      gap: 14,
      long: 160,
      width: 1.5,
      colour: '#3b4472',
      tone: (a, b) => 0.12 + 0.3 * (b / 1200),
    });
    scratches(back, range(1370, 24, 3), {
      sd: 6,
      dir: 0.03,
      gap: 9,
      long: 150,
      colour: '#6c5c62',
      tone: (a, b) => 0.5 - (b - 1370) / 1400,
    });
    STONES.forEach(([a, b, w, h], i) => {
      const P = Array.from({ length: 13 }, (_, k) => {
        const q = (k / 13) * TAU + r() * 0.34;
        return [a + Math.cos(q) * w * (0.74 + r() * 0.36), b + Math.sin(q) * h * (Math.sin(q) > 0 ? 0.6 + r() * 0.2 : 0.7 + r() * 0.5)];
      });
      scratches(front, P, {
        sd: 20 + i,
        dir: 0.5 + r() * 0.4,
        gap: 8,
        long: 48,
        width: 2.1,
        colour: (u, v) => mix('#d9b98a', '#5d6390', (v - b + h) / (2 * h)),
        tone: (u, v) => 1.1 - (v - b + h) / (1.9 * h),
      });
      scratchedEdge(front, [...P, P[0]], '#cbb089', 30 + i, 2);
    });
    return { ground: placed(back.c), stones: placed(front.c), ...puffs(210, 21, ...NIGHT) };
  },
  dawn() {
    const plain = (day) => {
      const x = cv(W, H);
      x.fillStyle = BOARD;
      x.fillRect(0, 0, W, H);
      scratches(x, wall(0, 0, W, 1330), {
        sd: 7,
        gap: day ? 8.5 : 12,
        long: 190,
        width: 2.4,
        colour: (a, b, k) =>
          day
            ? mix(mix('#4b5a90', '#e59a6a', cl((b - 500) / 560)), '#ffe3a6', cl((b - 1000) / 260 + (k - 0.5) * 0.3))
            : mix('#2c3764', '#6d6a98', b / 1330),
        tone: (a, b) => (day ? 0.25 + 0.85 * cl((b - 420) / 700) : 0.15 + 0.4 * (b / 1330)),
      });
      const P = range(1300, 120, 17);
      scratches(x, P, { sd: 8, dir: 0.9, gap: 10, long: 70, colour: day ? '#a9789a' : '#55588a', tone: (a, b) => 0.7 - (b - 1180) / 300 });
      scratchedEdge(x, P.slice(0, -2), day ? '#ffd79a' : '#7b7cab', 9);
      scratches(x, wall(0, 1318, W, H), {
        sd: 10,
        dir: 0.03,
        gap: 10,
        long: 170,
        colour: day ? '#d39c68' : '#6d5d6c',
        tone: (a, b) => 0.8 - (b - 1318) / 1100,
      });
      return placed(x.c);
    };
    const camp = (day) => {
      const x = cv(W, H);
      [
        [205, 1500, 1.1],
        [905, 1512, 1.2],
        [60, 1640, 1.9],
        [1035, 1660, 2],
        [330, 1870, 3.1],
        [1000, 1900, 3],
      ].forEach(([a, b, s], i) => tents(x, a, b, s, 40 + i, day ? '#e9b98a' : '#6f6b92'));
      return placed(x.c);
    };
    return { early: plain(false), day: plain(true), dim: camp(false), lit: camp(true), ...puffs(130, 31, ...DAWNING) };
  },
  dust() {
    const back = cv(W, H);
    back.fillStyle = BOARD;
    back.fillRect(0, 0, W, H);
    scratches(back, wall(0, 0, W, LOW), {
      sd: 12,
      gap: 9,
      long: 180,
      width: 2.3,
      colour: (a, b) => mix(mix('#5b6a9c', '#e08a5c', cl((b - 480) / 520)), '#ffd79a', cl((b - 1120) / 480)),
      tone: (a, b) => 0.2 + 0.75 * cl((b - 420) / 900),
    });
    scratches(back, range(LOW, 16, 23), {
      sd: 14,
      dir: 0.03,
      gap: 10,
      long: 180,
      colour: '#c78f60',
      tone: (a, b) => 0.75 - (b - LOW) / 700,
    });
    return { plain: placed(back.c), ...puffs(230, 41, ...RISEN) };
  },
  midst() {
    const x = cv(W, H),
      r = rng(77),
      slope = (a, b) => Math.sin(a * 0.0042 + b * 0.0021) + 0.6 * Math.sin(b * 0.0063 - a * 0.0025 + 2) + 0.35 * Math.sin(a * 0.011 + b * 0.009 + 1);
    x.fillStyle = BOARD;
    x.fillRect(0, 0, W, H);
    x.lineCap = 'round';
    for (let i = 0; i < 16000; i++) {
      const [a, b] = [r() * W, r() * H],
        gx = (slope(a + 4, b) - slope(a - 4, b)) / 8,
        gy = (slope(a, b + 4) - slope(a, b - 4)) / 8,
        q = Math.atan2(gx, -gy),
        t = cl(0.42 - (gx * 0.85 - gy * 0.5) * 82 + (r() - 0.5) * 0.3) * 0.85 * lerp(0.35, 1, cl((b - 300) / 900));
      if (r() > t * 1.3 + 0.04) continue;
      const l = 26 + r() * 60;
      x.globalAlpha = 0.35 + 0.65 * t;
      x.strokeStyle = mix('#8a5d50', '#d9a874', t * 1.3);
      x.lineWidth = 1.2 + r() * 2.6;
      x.beginPath();
      x.moveTo(a - (Math.cos(q) * l) / 2, b - (Math.sin(q) * l) / 2);
      x.lineTo(a + (Math.cos(q) * l) / 2, b + (Math.sin(q) * l) / 2);
      x.stroke();
    }
    x.globalAlpha = 1;
    const shadow = (P, dx, dy) => {
      x.fillStyle = 'rgba(6,5,10,.75)';
      x.beginPath();
      P.forEach(([a, b]) => x.lineTo(a + dx, b + dy));
      x.fill();
    };
    for (let i = 0; i < 26; i++) {
      const [a, b, s] = [r() * W, 820 + r() * 1080, 12 + r() * 26];
      const P = Array.from({ length: 8 }, (_, k) => [a + Math.cos((k / 8) * TAU) * s * (0.75 + r() * 0.4), b + Math.sin((k / 8) * TAU) * s * (0.6 + r() * 0.3)]);
      if (Math.hypot(a - CAMP.x, b - CAMP.y) < CAMP.r + 110) continue;
      shadow(P, -s * 0.9, s * 0.5);
      scratches(x, P, { sd: i + 5, dir: 0.7, gap: 5, long: 18, width: 1.8, colour: RISEN[0], tone: (u) => 0.4 + ((u - a) / s) * 0.6 });
      scratchedEdge(x, [...P, P[0]], RISEN[0], i, 1.6);
    }
    const roof = (a, b, q, s, sd) => {
      const at = ([u, v]) => [a + (Math.cos(q) * u - Math.sin(q) * v) * s, b + (Math.sin(q) * u + Math.cos(q) * v) * s];
      const O = [
          [-52, -34],
          [52, -30],
          [56, 32],
          [-48, 36],
        ].map(at),
        ridgeline = [
          [-44, 1],
          [48, 0],
        ].map(at),
        sunny = Math.cos(q) > 0;
      shadow(O, -34 * s, 16 * s);
      const side = (P, k, bright) => scratches(x, P, { sd: sd + k, dir: q + 1.57, gap: 6, long: 30, width: 2, colour: bright ? RISEN[0] : '#b07a60', tone: () => (bright ? 0.95 : 0.55) });
      side([O[0], O[1], ridgeline[1], ridgeline[0]], 0, sunny);
      side([...ridgeline, O[2], O[3]], 1, !sunny);
      scratchedEdge(x, ridgeline, '#fff4d8', sd, 3);
      scratchedEdge(x, [...O, O[0]], RISEN[0], sd + 2, 2);
    };
    for (const [many, far, s] of [
      [13, CAMP.r, 1.02],
      [4, CAMP.r * 0.4, 0.85],
    ])
      for (let i = 0; i < many; i++) {
        const q = (i / many) * TAU + 0.2;
        roof(CAMP.x + Math.cos(q) * far, CAMP.y + Math.sin(q) * far, q + 1.57, s, 20 + many * 10 + i * 4);
      }
    return { land: placed(x.c), ...puffs(130, 51, ...RISEN, [0.55, -0.65]) };
  },
  barren() {
    const make = (day) => {
      const x = cv(W, H),
        r = rng(52);
      x.fillStyle = BOARD;
      x.fillRect(0, 0, W, H);
      scratches(x, wall(0, 0, W, 1310), {
        sd: 53,
        gap: 9,
        long: 190,
        width: 2.3,
        colour: (a, b) => (day ? mix('#5b7aa8', '#ffe2ac', cl((b - 420) / 800)) : mix('#4b5a90', '#e8a070', cl((b - 520) / 700))),
        tone: (a, b) => 0.24 + (day ? 0.85 : 0.7) * cl((b - 380) / 800),
      });
      const P = range(1290, 80, 57);
      scratches(x, P, { sd: 54, dir: 0.9, gap: 10, long: 60, colour: day ? '#b58f98' : '#8a6c92', tone: (a, b) => 0.7 - (b - 1200) / 300 });
      scratchedEdge(x, P.slice(0, -2), day ? '#ffe0ac' : '#d9a080', 55);
      x.fillStyle = BOARD;
      x.fillRect(0, 1322, W, H);
      const rows = 9,
        cols = 16,
        N = [];
      for (let j = 0; j <= rows; j++) {
        const u = Math.pow(j / rows, 1.7),
          y = 1326 + u * 660,
          w = 74 + u * 250;
        N.push(Array.from({ length: cols + 1 }, (_, i) => [540 + (i - cols / 2 + (r() - 0.5) * 0.62) * w, y + (r() - 0.5) * (10 + u * 74)]));
      }
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const Q = [N[j][i], N[j][i + 1], N[j + 1][i + 1], N[j + 1][i]],
            ca = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4,
            cb = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4;
          if (ca < -160 || ca > W + 160) continue;
          const plate = Q.flatMap(([a, b], k) => {
              const [c, d] = Q[(k + 1) % 4];
              return [0, 0.5].map((q) => [
                lerp(lerp(a, c, q), ca, 0.07 + (q ? (r() - 0.4) * 0.12 : 0.05)),
                lerp(lerp(b, d, q), cb, 0.08 + (q ? (r() - 0.4) * 0.12 : 0.05)),
              ]);
            }),
            near = (cb - 1326) / 660;
          scratches(x, plate, {
            sd: 100 + j * 20 + i,
            dir: 0.05 + (r() - 0.5) * 0.3,
            gap: 5 + near * 5,
            long: 24 + near * 70,
            width: 1.4 + near,
            colour: day ? '#e8bd86' : '#b98662',
            tone: () => 0.62 + 0.2 * near,
          });
          scratchedEdge(x, [...plate.slice(-1), ...plate.slice(0, 4)], day ? '#fff0c8' : '#e0a878', 300 + j * 20 + i, 1.4 + near * 1.6);
        }
      return x.c;
    };
    return { low: placed(make(false)), high: placed(make(true)) };
  },
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.adiyat);
