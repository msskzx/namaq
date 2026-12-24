const page = (d, s = 78, o = {}) => ({ d, s, f: 'Hf', ...o });
const DARK = { ink: '#3a211c', au: '#6f2a18' };
const PALE = { ink: '#fff5e2', au: '#f6d9a0' };
const STORY = {
  title: ['الأرض مهدا'],
  sub: 'سورة الزخرف، الآيات ١٠ إلى ١٤',
  ref: 'سورة الزخرف، الآيات ١٠ إلى ١٤',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة\nو«المفردات» للراغب و«تفسير السعدي»',
  hold: 3.4,
  fps: 15,
  flat: 1,
  colors: { ink: DARK.ink, gold: DARK.au },
  pages: { 0: page(12, 80, DARK), 1: page(15, 80, DARK), 2: page(13, 80, DARK), 3: page(24, 70, DARK), 4: page(9, 100, PALE) },
  shots: [
    { n: 'land' },
    { n: 'rain', from: [1, -0.7], fade: 1.6 },
    { n: 'sea', from: [2, -0.7], fade: 1.6 },
    { n: 'home', from: [4, -0.8], fade: 2 },
  ],
};
const HORIZON = LIVE.mahd.SKYLINE;
const KINDS = Object.keys(PRINTS);
/** Sky of large quiet squares; each row steps from `C[0]` down to the last colour. */
const skyOf = (C, seed, low = HORIZON + 30) =>
  sewn(W, H, 0, 0, (x) => {
    const r = rng(seed),
      s = 216;
    for (let j = 0; j * s < low; j++)
      for (let i = 0; i < 5; i++) {
        const u = (j / Math.floor(low / s)) * (C.length - 1),
          k = Math.min(C.length - 2, u | 0);
        patch(x, [[i * s, j * s], [(i + 1) * s, j * s], [(i + 1) * s, (j + 1) * s], [i * s, (j + 1) * s]], mix(mix(C[k], C[k + 1], u - k), r() < 0.5 ? '#ffffff' : '#7a5a50', r() * 0.07), { tint: 0.05, print: KINDS[(r() * 4) | 0], puff: 0.42, stitch: null });
      }
  });
const GRID = LIVE.mahd.PATCHES;
const landOf = (C, roads) =>
  sewn(W, H, 0, 0, (x) => {
    for (const c of GRID) patch(x, c.corners, mix(C[(c.dye * C.length) | 0], '#ffffff', c.pale * 0.08), { print: KINDS[c.print], tint: 0.22 });
    if (!roads) return;
    for (const [f, wide, seed, far] of [[(u) => 560 + 210 * Math.sin(u * 3.6 + 0.2) * (0.2 + u) + 330 * Math.max(0, 0.42 - u), 40, 5, 0.42], [(u) => 560 + 210 * Math.sin(u * 3.6 + 0.2) * (0.2 + u) - 240 * Math.max(0, 0.42 - u), 92, 3, 1]]) {
      const N = 20,
        r = rng(seed),
        S = Array.from({ length: N + 1 }, (_, i) => {
          const u = far * Math.pow(i / N, 1.45),
            b = lerp(HORIZON - 16, H + 40, u),
            w = 9 + wide * u;
          return [f(u), b, w];
        });
      for (let i = 0; i < N; i++) {
        const [a, b, w] = S[i],
          [c, d, v] = S[i + 1];
        patch(x, [[a - w, b], [a + w, b], [c + v, d], [c - v, d]], mix('#f1dfba', '#d9b98a', r() * 0.8), { tint: 0.1, print: i % 2 ? 'stripes' : 'plain', stitch: w > 34 ? '#a2633d' : null, inset: 8, puff: 0.7 });
      }
    }
  });
const cloudOf = (seed, colour) =>
  sewn(560, 300, 280, 170, (x) => {
    const r = rng(seed),
      P = [];
    const B = [[-190, 0, 62], [-108, -56, 80], [6, -84, 96], [118, -50, 76], [196, 0, 56]];
    for (const [a, b, s] of B) for (let i = 0; i < 9; i++) { const q = Math.PI * (1.08 + (i / 8) * 0.84); P.push([a + Math.cos(q) * s, b + Math.sin(q) * s]); }
    P.push([252, 46], [-252, 46]);
    patch(x, P, mix(colour, '#ffffff', r() * 0.1), { print: 'sprigs', tint: 0.1, inset: 15 });
  });
const swellOf = (y, colour, seed, scallop) =>
  sewn(W + 300, H - y + 200, 150, 80 - y, (x) => {
    const r = rng(seed),
      n = Math.round((W + 300) / scallop);
    for (let i = 0; i < n; i++) {
      const a = -150 + i * scallop,
        P = Array.from({ length: 11 }, (_, k) => [a + (k / 10) * scallop, y - Math.sin((k / 10) * Math.PI) * scallop * 0.2]);
      patch(x, [...P, [a + scallop, H + 110], [a, H + 110]], mix(colour, r() < 0.5 ? '#ffffff' : '#10243a', r() * 0.13), { print: KINDS[(r() * KINDS.length) | 0], tint: 0.14, inset: 11 });
    }
  });
const shipOf = () => ({
  body: sewn(760, 900, 380, 700, (x) => {
    const ROW = (t) => [[-300 + t * 78, -128 + t * 128 - (1 - t) * 34], [300 - t * 92, -128 + t * 128]];
    for (let j = 0; j < 4; j++) {
      const [a, b] = ROW(j / 4),
        [c, d] = ROW((j + 1) / 4);
      for (let i = 0; i < 5; i++) {
        const u = i / 5,
          v = (i + 1) / 5,
          dip = (q) => Math.sin(q * Math.PI) * 26 * (1 - j / 5),
          e = (p, q, w) => [lerp(p[0], q[0], w), lerp(p[1], q[1], w) + dip(w)];
        patch(x, [e(a, b, u), e(a, b, v), e(c, d, v), e(c, d, u)], ['#9a5a3a', '#7f4530', '#b0714a', '#8c4d33'][(i + j * 3) % 4], { print: ['plain', 'dots', 'stripes', 'checks'][(i * 2 + j) % 4], tint: 0.14, inset: 7 });
      }
    }
    patch(x, [[-9, -110], [9, -110], [7, -620], [-5, -620]], '#6f4230', { stitch: null });
  }),
  sail: sewn(760, 900, 380, 700, (x) => {
    const T = [96, -668],
      B = [-250, -214],
      C = [262, -190],
      N = 5;
    for (let j = 0; j < N; j++) {
      const u = j / N,
        v = (j + 1) / N,
        L = (q) => [lerp(T[0], B[0], q), lerp(T[1], B[1], q)],
        R = (q) => [lerp(T[0], C[0], q) + Math.sin(q * Math.PI) * 70, lerp(T[1], C[1], q)],
        cells = j + 1;
      for (let i = 0; i < cells; i++) {
        const g = (q, w) => { const [a, b] = L(q), [c, d] = R(q); return [lerp(a, c, w), lerp(b, d, w)]; };
        patch(x, j ? [g(u, i / cells), g(u, (i + 1) / cells), g(v, (i + 1) / cells), g(v, i / cells)] : [L(0), R(v), L(v)], ['#f3e3c2', '#e0a07a', '#ecd2a0', '#c9695a', '#f0dcb8'][(i * 2 + j) % 5], { print: ['plain', 'stripes', 'sprigs', 'dots'][(i + j) % 4], tint: 0.13, inset: 8, stitch: '#a4553f' });
      }
    }
    patch(x, [[-272, -196], [-258, -226], [116, -700], [112, -672]], '#6f4230', { stitch: null });
  }),
});
const sunOf = (colour, ray) =>
  sewn(420, 420, 210, 210, (x) => {
    for (let i = 0; i < 16; i++) {
      const q = (i / 16) * TAU,
        f = (r, e) => [Math.cos(q + e) * r, Math.sin(q + e) * r];
      patch(x, [f(118, -0.13), f(118, 0.13), f(186, 0.0)], ray, { stitch: null });
    }
    patch(x, Array.from({ length: 40 }, (_, i) => [Math.cos((i / 40) * TAU) * 108, Math.sin((i / 40) * TAU) * 108]), colour, { print: 'dots', tint: 0.12, inset: 16 });
  });
/** A swell only down to where the next one always covers it. */
const DEEP = [260, 300, 340, 390, 300];
const shallow = ({ c, px, py }, deep) => {
  const x = cv(c.width, deep);
  x.drawImage(c, 0, 0);
  return { c: x.c, px, py };
};
const voyage = (C, { sky, sun, clouds }) => () => {
  const SKY = skyOf(sky, 5, 1300),
    SUN = sunOf(...sun),
    SHIP = shipOf(),
    SEA = [[1270, 92], [1340, 122], [1450, 154], [1590, 196], [1760, 240]].map(([y, s], i) => swellOf(y, C[i], 30 + i, s)),
    CLOUD = cloudOf(4, clouds);
  return { sky: own(SKY), sun: own(SUN), cloud: own(CLOUD), ship: own(SHIP.body), sail: own(SHIP.sail), ...Object.fromEntries(SEA.map((l, i) => [`swell${i}`, own(shallow(l, DEEP[i]))])) };
};
const own = (l, a = 0, b = 0) => placed(l.c, a - l.px, b - l.py);
const LAYERS = {
  land() {
    const SKY = skyOf(['#f6e7cd', '#f3dfc4', '#efd3b6', '#eac3a2'], 3),
      LAND = landOf(['#c98a5a', '#a9a162', '#d8b071', '#b86f52', '#8f9a68', '#e0c08a', '#7f8d72'], true),
      SUN = sunOf('#f2b75c', '#e58f4a'),
      CLOUD = cloudOf(4, '#fbf1de');
    return { sky: own(SKY), sun: own(SUN), cloud: own(CLOUD), land: own(LAND) };
  },
  rain() {
    const SKY = skyOf(['#d6dfe0', '#cdd9dc', '#bccdd4', '#a9bfca'], 8),
      DEAD = landOf(['#b59a7c', '#a88a6c', '#c3aa8a', '#9c8068', '#b8a184']),
      ALIVE = landOf(['#6f9a58', '#8fae5e', '#4f8056', '#a9bd6c', '#5f8f6a', '#c8c06c', '#d98a86']),
      CLOUDS = [cloudOf(4, '#8fa3b4'), cloudOf(9, '#74899d'), cloudOf(12, '#a5b6c2')],
      DROP = sewn(14, 60, 7, 0, (x) => {
        x.lineCap = 'round';
        for (const [o, c] of [[1.5, 'rgba(20,40,60,.4)'], [0, '#eef6f6']]) {
          x.strokeStyle = c;
          x.lineWidth = 5;
          x.beginPath();
          x.moveTo(o, 6);
          x.lineTo(o - 2, 44);
          x.stroke();
        }
      });
    return { sky: own(SKY), dead: own(DEAD), alive: own(ALIVE), drop: own(DROP), ...Object.fromEntries(CLOUDS.map((l, i) => [`cloud${i}`, own(l)])) };
  },
  sea: voyage(['#6fa9b4', '#4f8fa3', '#3d7a93', '#2f6480', '#254e6a'], {
    sky: ['#f4e8d2', '#efe4d0', '#dfe2d6', '#c6dadb', '#b4d0d6'],
    sun: ['#f5c56a', '#ec9f55'],
    clouds: '#fdf6e8',
  }),
  home: voyage(['#b9707a', '#8f5a76', '#684b72', '#483c62', '#322c4c'], {
    sky: ['#3a3158', '#4d3a62', '#7b4a6b', '#b8656a', '#e79a68'],
    sun: ['#ffd08a', '#f3a463'],
    clouds: '#c9808a',
  }),
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.mahd);
