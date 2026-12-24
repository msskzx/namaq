const page = (d, s = 92) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['ألم نجعل الأرض مهادا'],
  sub: 'سورة النبأ، الآيات ٦ إلى ١٦',
  ref: 'سورة النبأ، الآيات ٦ إلى ١٦',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة\nو«تفسير السعدي»',
  hold: 2.2,
  fps: 15,
  shade: '14,32,58',
  colors: { ink: '#fff8e8', gold: '#ffd98f' },
  pages: Object.fromEntries(Array.from({ length: 11 }, (_, i) => [i, page(5.2, i === 8 ? 82 : 92)])),
  shots: [{ n: 'land', shade: 0 }],
};
const rolling = (y, amp, sd, f = 1) => {
  const k = rng(sd)() * 9,
    P = [];
  for (let x = -60; x <= W + 60; x += 40)
    P.push([x, y + Math.sin(x * 0.0032 * f + k) * amp + Math.sin(x * 0.0081 * f + k * 2) * amp * 0.3]);
  return [...P, [W + 60, H + 60], [-60, H + 60]];
};
const heavens = (...C) =>
  coat(
    [
      [-30, -30],
      [W + 30, -30],
      [W + 30, H + 30],
      [-30, H + 30],
    ],
    C[1],
    { fade: [...C, C.at(-1)], light: C.at(-1), dark: C[0], tone: 0.09, long: 260, wide: 26, lit: 0.95 },
  );
const crag = (x0, x1, base, amp, sd, colour, light) => {
  const mid = (x0 + x1) / 2,
    half = (x1 - x0) / 2,
    top = ridge(x0, x1, base, amp, sd, 30).map(([a, b]) => [
      a,
      lerp(base, b, Math.pow(cl(1 - Math.pow(Math.abs((a - mid) / half), 2.4)), 0.7)),
    ]),
    M = coat([...top, [x1 + 30, base + 140], [x0 - 30, base + 140]], colour, {
      light,
      dir: 1.05,
      long: 120,
      wide: 15,
      tone: 0.3,
      lit: 0.8,
    }),
    x = cv(M.w, M.h),
    r = rng(sd * 3);
  x.drawImage(M.c, 0, 0);
  x.translate(-M.x, -M.y);
  x.globalCompositeOperation = 'source-atop';
  top.forEach(([a, b], i) => {
    if (i % 3) return;
    outline(x, [
      [a, b],
      [a + 26 + r() * 30, b + 70 + r() * 50],
      [a + 8 + r() * 40, b + 190 + r() * 120],
      [a - 34 - r() * 30, b + 120 + r() * 70],
    ]);
    x.fillStyle = mix(colour, '#141a3a', 0.35);
    x.globalAlpha = 0.5;
    x.fill();
    x.globalAlpha = 1;
  });
  return { ...M, c: x.c };
};
const palm = (a, b, h, sd) => {
  const r = rng(sd * 17),
    x = cv(520, h + 260),
    X = 260,
    top = 200,
    foot = h + 200;
  x.lineCap = 'round';
  for (let y = foot; y > top; y -= 9) {
    const u = (foot - y) / (foot - top);
    strokeOf(x, X + Math.sin(u * 1.5) * 14, y, 0.12, 30 - u * 11, 8, r() < 0.5 ? '#7b5136' : '#9c6d46', 1);
  }
  const C = ['#22513e', '#2f6b48', '#4d8a50', '#83ad5a'];
  for (let i = 0; i < 11; i++) {
    const q = -Math.PI * (-0.14 + (1.28 * i) / 10),
      l = 165 + r() * 45,
      hx = X + 14,
      ex = hx + Math.cos(q) * l,
      ey = top + Math.sin(q) * l * 0.66 + 74 * Math.abs(Math.cos(q)),
      mx = hx + Math.cos(q) * l * 0.6,
      my = top + Math.sin(q) * l * 0.9 - 24;
    for (let k = 1; k <= 30; k++) {
      const u = k / 30,
        A = (1 - u) * (1 - u) * hx + 2 * u * (1 - u) * mx + u * u * ex,
        B = (1 - u) * (1 - u) * top + 2 * u * (1 - u) * my + u * u * ey,
        T = Math.atan2(ey - my, ex - mx);
      for (const d of [-1, 1])
        strokeOf(
          x,
          A,
          B + 6,
          T + d * 0.62,
          38 * Math.sin(Math.PI * (0.12 + 0.82 * u)),
          4,
          C[cl(((u * 1.6 + r() * 2) | 0) + (d < 0 ? 1 : 0), 0, 3)],
          1,
        );
    }
  }
  return { c: x.c, x: a - X, y: b - foot, w: 520, h: h + 260, a, b };
};
const shrub = (a, b, s, sd, C) => ({ ...dabs(a, b - 62 * s, 74 * s, 62 * s, C, 190, 24 * s, sd), a, b });
const tree = (a, b, s, sd, C) => {
  const crown = dabs(0, 0, 132 * s, 104 * s, C, 420, 32 * s, sd),
    x = cv(crown.w, crown.h + 170 * s),
    m = crown.w / 2;
  x.lineCap = 'round';
  for (const [d, l] of [
    [0, 0],
    [-44, 40],
    [40, 30],
  ]) {
    x.strokeStyle = '#6a4632';
    x.lineWidth = (d ? 11 : 24) * s;
    x.beginPath();
    x.moveTo(m, crown.h + 164 * s);
    x.quadraticCurveTo(m, crown.h, m + d * s, crown.h * 0.6 - l * s);
    x.stroke();
  }
  x.drawImage(crown.c, 0, 0);
  return { c: x.c, x: a - m, y: b - crown.h - 164 * s, w: crown.w, h: crown.h + 170 * s, a, b };
};
const wheat = (a, b, s, sd) => {
  const r = rng(sd * 23),
    x = cv(150 * s, 230 * s);
  x.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const u = 75 * s + (i - 4) * 7 * s,
      lean = (i - 4) * 9 * s + (r() - 0.5) * 12 * s,
      top = (46 + r() * 40) * s;
    x.strokeStyle = r() < 0.5 ? '#8d8f3f' : '#b29a45';
    x.lineWidth = 4 * s;
    x.beginPath();
    x.moveTo(u, 228 * s);
    x.quadraticCurveTo(u, 140 * s, u + lean, top);
    x.stroke();
    for (let k = 0; k < 7; k++)
      for (const d of [-1, 1])
        strokeOf(x, u + lean + d * 5 * s, top + (k * 8 - 18) * s, 1.57 - d * 0.6, 17 * s, 6 * s, r() < 0.5 ? '#e7b84e' : '#c98f35', 1);
  }
  return { c: x.c, x: a - 75 * s, y: b - 228 * s, w: 150 * s, h: 230 * s, a, b };
};
const house = (a, b, w, h, colour) => {
  const x = cv(w + 60, h + 60);
  const wall = coat(
    [
      [30, 30],
      [w + 30, 26],
      [w + 32, h + 30],
      [28, h + 30],
    ],
    colour,
    { dir: 0.05, long: 70, wide: 9, tone: 0.24 },
  );
  dab(x, wall);
  const side = coat(
    [
      [w * 0.7 + 30, 28],
      [w + 30, 26],
      [w + 32, h + 30],
      [w * 0.7 + 30, h + 30],
    ],
    mix(colour, '#40345a', 0.4),
    { dir: 1.5, long: 60, tone: 0.2 },
  );
  dab(x, side);
  x.fillStyle = '#4b3340';
  x.fillRect(30 + w * 0.26, 30 + h * 0.5, w * 0.2, h * 0.5);
  return { c: x.c, x: a - 30, y: b - h - 30, w: w + 60, h: h + 60 };
};
const GREEN = ['#1f4a3c', '#2f6846', '#4f8b4f', '#8bb45c', '#c4d37a'];
const { ROOTS, FIELD } = LIVE.naba;
const row = (name, list, make) => Object.fromEntries(list.map((each, i) => [name + i, make(each, i)]));
const LANDS = [[1220, 1500], [1360, 1710], [1580, H]];
const LAYERS = {
  land() {
    return {
      first: seenIn(heavens('#4a7392', '#8bb0b4', '#e9cfa6', '#f3dcb4'), 0, H),
      dusk: seenIn(heavens('#33406e', '#7b5f86', '#dd9078', '#f3bd8a'), 0, H),
      night: seenIn(heavens('#0d1638', '#182656', '#2b3c70', '#41527f'), 0, H),
      morning: seenIn(heavens('#3f7ba0', '#7db4c4', '#f0d6a8', '#f8e2b4'), 0, H),
      noon: seenIn(heavens('#1c5f9c', '#3a8cc0', '#8cc6dc', '#cfe6e4'), 0, H),
      storm: seenIn(heavens('#334a5e', '#566f7e', '#8a9c9e', '#b4bdb2'), 0, H),
      ...row('dry', [
        coat(rolling(1290, 24, 3), '#c9a368', { light: '#e6c98e', dir: 0.06, long: 150, wide: 16, tone: 0.2 }),
        coat(rolling(1430, 30, 5), '#b98a55', { light: '#dcb377', dir: -0.05, long: 170, wide: 18, tone: 0.2 }),
        coat(rolling(1640, 26, 8), '#9a6c48', { light: '#c0905f', dir: 0.06, long: 180, wide: 20, tone: 0.2 }),
      ], (each, i) => seenIn(each, ...LANDS[i])),
      ...row('green', [
        coat(rolling(1290, 24, 3), '#8fae68', { light: '#c3cf87', dir: 0.06, long: 150, wide: 16, tone: 0.2 }),
        coat(rolling(1430, 30, 5), '#6f9a58', { light: '#a9c176', dir: -0.05, long: 170, wide: 18, tone: 0.2 }),
        coat(rolling(1640, 26, 8), '#4a7a4c', { light: '#86a963', dir: 0.06, long: 180, wide: 20, tone: 0.2 }),
      ], (each, i) => seenIn(each, ...LANDS[i])),
      ...row('peak', [
        crag(560, 1200, 1330, 400, 21, '#6d7396', '#c7b8b4'),
        crag(-140, 460, 1335, 450, 8, '#5f6a90', '#bdb0b4'),
        crag(300, 800, 1345, 290, 33, '#87809a', '#dcc6b4'),
      ], (each) => each),
      ...row('palm', ROOTS.palms, ([a, b], i) => palm(a, b, [330, 270][i], i + 1)),
      ...row('shrub', ROOTS.shrubs, ([a, b], i) => shrub(a, b, [1, 0.86][i], i + 3, [GREEN, ['#7a3a4a', '#b0535a', '#d9806a', '#f0b08a']][i])),
      ...row('house', [[560, 1445, 190, 118, '#dcb27c'], [735, 1456, 130, 160, '#cf9f6c'], [452, 1452, 120, 92, '#e4c08c']], (each) => house(...each)),
      ...row('wheat', FIELD, ({ x, y, size }, i) => wheat(x, y, size, i + 1)),
      ...row('tree', ROOTS.garden, ([a, b], i) => tree(a, b, [0.8, 0.72, 0.78, 0.8, 0.76, 1.1, 1.05, 1.12, 1.1, 0.95, 0.98][i], i + 30, i % 3 === 1 ? ['#2a5a3c', '#4a8347', '#86ab4f', '#cdd277'] : GREEN)),
      ...row('cloud', [[260, 900, 250, 92], [800, 880, 290, 104], [540, 960, 300, 90], [80, 980, 190, 74], [1010, 985, 200, 78]], ([a, b, rx, ry], i) =>
        dabs(a, b, rx, ry, ['#4f6274', '#6e8290', '#93a4ac', '#bcc6c6', '#dfe2dc'], 520, 62, i + 60)),
      sun: coat(ellipse(0, 0, 78), '#ffe9a8', { light: '#fff8dc', dark: '#ffd27a', dir: 0.4, long: 60, tone: 0.3 }),
      basket: basketOf(),
    };
  },
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.naba);
function ellipse(a, b, R) {
  return Array.from({ length: 30 }, (_, i) => [a + Math.cos((i / 30) * TAU) * R, b + Math.sin((i / 30) * TAU) * R]);
}
function basketOf() {
  const x = cv(220, 170),
    r = rng(4);
  outline(x, [
    [14, 40],
    [206, 40],
    [172, 160],
    [48, 160],
  ]);
  x.fillStyle = '#a06c3c';
  x.fill();
  x.save();
  x.clip();
  for (let row = 0; row < 8; row++)
    for (let i = 0; i < 12; i++)
      strokeOf(x, 10 + i * 20 + (row % 2) * 10, 48 + row * 15, 0.08, 17, 10, r() < 0.5 ? '#c9965a' : '#ddb173', 1);
  x.restore();
  x.lineCap = 'round';
  strokeOf(x, 110, 40, 0, 196, 15, '#e2b878', 1);
  strokeOf(x, 110, 48, 0, 184, 5, '#6d4529', 0.7);
  return { c: x.c, x: 720, y: 1690, w: 220, h: 170 };
}
