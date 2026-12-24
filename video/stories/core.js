const W = 1080,
  H = 1920,
  TAU = Math.PI * 2;
const rng = (s) => () => {
  s |= 0;
  s = (s + 1831565813) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  out = (t) => 1 - Math.pow(1 - cl(t), 3);
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const x = hex(a),
    y = hex(b);
  return (
    '#' +
    x
      .map((v, i) =>
        Math.round(lerp(v, y[i], cl(t)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
const cv = (w, h, o) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', o);
  x.c = c;
  return x;
};
const noise = (x, y, t = 0) =>
  Math.sin(x * 61e-4 + y * 93e-4 + t * 0.31) * 0.5 +
  Math.sin(x * -0.0127 + y * 51e-4 + t * 0.47 + 2) * 0.3 +
  Math.sin(x * 0.021 + y * 0.017 - t * 0.23 + 4) * 0.2;
class Under {
  constructor(w, h = H, q = 4) {
    this.w = w;
    this.h = h;
    this.q = q;
    this.cw = Math.ceil(w / q);
    this.ch = Math.ceil(h / q);
    const o = { willReadFrequently: true };
    this.c = cv(this.cw, this.ch, o);
    this.d = cv(this.cw, this.ch, o);
    for (const k of [this.c, this.d]) k.scale(1 / q, 1 / q);
  }
  // a = direction of the marks (radians), s = drift speed 0..1, f = 1 where small marks are needed
  sh(p, col, { a = 0, s = 0, f = 0, al = 1 } = {}) {
    a = ((a % TAU) + TAU) % TAU;
    for (const [k, st] of [
      [this.c, col],
      [this.d, `rgb(${((a / TAU) * 255) | 0},${(s * 255) | 0},${(f * 255) | 0})`],
    ]) {
      k.globalAlpha = k === this.c ? al : al > 0.45 ? 1 : 0;
      k.beginPath();
      if (typeof p === 'function') p(k);
      else {
        p.forEach((v, i) => (i ? k.lineTo(v[0], v[1]) : k.moveTo(v[0], v[1])));
        k.closePath();
      }
      k.fillStyle = st;
      k.fill();
      k.globalAlpha = 1;
    }
    return this;
  }
  grad(y0, y1, stops, o = {}) {
    const g = this.c.createLinearGradient(0, y0, 0, y1);
    stops.forEach(([p, c]) => g.addColorStop(p, c));
    return this.sh(
      [
        [0, y0],
        [this.w, y0],
        [this.w, y1],
        [0, y1],
      ],
      g,
      o,
    );
  }
  glow(x, y, r, col, al = 0.5) {
    const g = this.c.createRadialGradient(x, y, 0, x, y, r),
      [a, b, c] = hex(col);
    g.addColorStop(0, `rgba(${a},${b},${c},${al})`);
    g.addColorStop(1, `rgba(${a},${b},${c},0)`);
    this.c.fillStyle = g;
    this.c.fillRect(x - r, y - r, 2 * r, 2 * r);
    return this;
  }
  read() {
    this.C = this.c.getImageData(0, 0, this.cw, this.ch).data;
    this.D = this.d.getImageData(0, 0, this.cw, this.ch).data;
  }
  at(x, y) {
    return (cl((y / this.q) | 0, 0, this.ch - 1) * this.cw + cl((x / this.q) | 0, 0, this.cw - 1)) * 4;
  }
}
function ridge(x0, x1, base, amp, seed, step = 26) {
  const r = rng(seed),
    P = [],
    k = [r() * 9, r() * 9, r() * 9, r() * 9];
  for (let x = x0; x <= x1 + step; x += step * (0.55 + r() * 0.9)) {
    const u = x * 4e-3;
    let y = Math.sin(u * 1.1 + k[0]) * 0.42 + Math.sin(u * 2.7 + k[1]) * 0.26 + Math.sin(u * 6.1 + k[2]) * 0.16;
    y += (r() - 0.5) * 0.34;
    P.push([x, base - amp * (y * 0.5 + 0.5)]);
  }
  return P;
}
function mountain(U, P, bot, col, lit, o = {}) {
  const r = rng(o.seed || 5),
    dk = mix(col, '#0a0a1e', 0.3),
    sl = (i) => {
      const a = P[Math.max(0, i - 2)],
        b = P[Math.min(P.length - 1, i + 2)];
      return Math.atan2(b[1] - a[1], b[0] - a[0]);
    };
  U.sh([...P, [P.at(-1)[0], bot], [P[0][0], bot]], col, { a: 0.35, f: 0.4 });
  for (let i = 0; i < P.length - 1; i++) {
    const s = sl(i),
      up = s < 0;
    const [x, y] = P[i],
      [x2, y2] = P[i + 1],
      h = (bot - y) * (up ? 0.62 : 0.4) * (0.7 + r() * 0.6),
      k = up ? -0.35 : 0.35;
    U.sh(
      [
        [x - 1, y],
        [x2 + 1, y2],
        [x2 + h * k, y2 + h],
        [x + h * k, y + h * (0.86 + r() * 0.2)],
      ],
      up ? mix(col, lit, 0.55 + r() * 0.4) : mix(col, dk, 0.4 + r() * 0.5),
      { a: s * 0.6 + (up ? -0.55 : 0.55), f: 0.4 },
    );
  }
  for (let i = 3; i < P.length - 3; i += 3 + ((r() * 4) | 0)) {
    const [x, y] = P[i];
    let a = x,
      b = y + 14;
    const L = [],
      R = [];
    for (let j = 0; j < 6; j++) {
      const w = (5 + r() * 8) * (1 + j * 0.3);
      L.push([a - w, b]);
      R.push([a + w, b]);
      a += (r() - 0.5) * 46;
      b += (bot - y) * 0.12;
    }
    U.sh([...L, ...R.reverse()], mix(dk, '#05060f', 0.12), { a: 1.2, f: 0.4, al: 0.7 });
  }
}
function box(U, x, y, w, h, c, o = {}) {
  const s = o.side ?? w * 0.28,
    sg = o.dir ?? 1;
  const a = sg > 0 ? x + w : x - s;
  U.sh(
    [
      [x, y - h],
      [x + w, y - h],
      [x + w, y],
      [x, y],
    ],
    c[0],
    { a: 1.5, f: 1 },
  );
  U.sh(
    [
      [a, y - h],
      [a + s, y - h + 6],
      [a + s, y - 4],
      [a, y],
    ],
    c[1],
    { a: 1.5, f: 1 },
  );
  U.sh(
    [
      [x - 3, y - h - 7],
      [x + w + 3, y - h - 7],
      [x + w + 3, y - h + 3],
      [x - 3, y - h + 3],
    ],
    c[2],
    { a: 0, f: 1 },
  );
  for (const [dx, dy, dw, dh] of o.holes || [])
    U.sh(
      [
        [x + w * dx, y - h * dy],
        [x + w * (dx + dw), y - h * dy],
        [x + w * (dx + dw), y - h * (dy - dh)],
        [x + w * dx, y - h * (dy - dh)],
      ],
      c[3],
      { a: 1.57, f: 1 },
    );
}
