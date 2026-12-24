const GOLD = ['#170c06', '#3c210d', '#754416', '#b27a2a', '#dfae55', '#fbe6a8'],
  COPPER = ['#120806', '#34160d', '#6b3019', '#a35a30', '#d08c58', '#f3cfa4'],
  SILVER = ['#0a0d13', '#1d2632', '#3f4e5e', '#74889a', '#aebcc6', '#eef3f3'],
  BRONZE = ['#0f0a07', '#271a10', '#4b351f', '#7a5a36', '#a88654', '#d9bd88'],
  STEEL = ['#06080d', '#111824', '#223041', '#3d4f62', '#667a8c', '#a9bac5'];
const METAL = { gold: GOLD, copper: COPPER, silver: SILVER, bronze: BRONZE, steel: STEEL };
/** The marks of the hammer: shallow round dents, side by side. */
const DENTS = (() => {
  const F = new Float32Array(W * H),
    r = rng(21),
    size = 30,
    cols = Math.ceil(W / size) + 2,
    rows = Math.ceil(H / size) + 2,
    P = Array.from({ length: cols * rows }, (_, i) => [((i % cols) - 0.5 + r() * 0.9) * size, (((i / cols) | 0) - 0.5 + r() * 0.9) * size, r() * 0.5]);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const c = (i / size) | 0,
        d = (j / size) | 0;
      let near = 9;
      for (let q = Math.max(0, d - 1); q <= Math.min(rows - 1, d + 2); q++)
        for (let p = Math.max(0, c - 1); p <= Math.min(cols - 1, c + 2); p++) {
          const [a, b, k] = P[q * cols + p];
          near = Math.min(near, ((i - a) ** 2 + (j - b) ** 2) / (size * size) + k * 0.2);
        }
      F[j * W + i] = near * 3.1;
    }
  return F;
})();
/** A sheet of metal beaten from behind. Shapes are raised one over another, and lines are cut into it. */
class Sheet {
  constructor(metal, seed = 1) {
    this.h = new Float32Array(W * H);
    this.m = new Uint8Array(W * H).fill(this.metal(metal));
    this.seed = seed;
    this.x = cv(W, H, { willReadFrequently: true });
    this.soft = cv(W, H, { willReadFrequently: true });
  }
  metal(name) {
    return Object.keys(METAL).indexOf(name);
  }
  draw(fn) {
    const x = this.x;
    x.clearRect(0, 0, W, H);
    x.fillStyle = x.strokeStyle = '#fff';
    x.lineCap = x.lineJoin = 'round';
    x.save();
    fn(x);
    x.restore();
    return x.getImageData(0, 0, W, H).data;
  }
  blurred(r) {
    const s = this.soft;
    s.clearRect(0, 0, W, H);
    s.filter = `blur(${r}px)`;
    s.drawImage(this.x.c, 0, 0);
    s.filter = 'none';
    return s.getImageData(0, 0, W, H).data;
  }
  raise(fn, { level = 0, tall = 16, round = 8, metal, keep = 0 } = {}) {
    const A = this.draw(fn),
      B = this.blurred(round),
      k = metal === undefined ? -1 : this.metal(metal);
    for (let i = 0; i < W * H; i++) {
      const a = A[i * 4 + 3] / 255;
      if (!a) continue;
      const b = B[i * 4 + 3] / 255;
      this.h[i] = lerp(this.h[i], level + this.h[i] * keep + tall * Math.sqrt(cl((b - 0.42) / 0.58)), a);
      if (a > 0.5 && k >= 0) this.m[i] = k;
    }
    return this;
  }
  cut(fn, depth = 5, soft = 1.2) {
    this.draw(fn);
    const B = this.blurred(soft);
    for (let i = 0; i < W * H; i++) this.h[i] -= (depth * B[i * 4 + 3]) / 255;
    return this;
  }
  shape(fn) {
    for (let j = 0, i = 0; j < H; j++) for (let a = 0; a < W; a++, i++) this.h[i] += fn(a, j);
    return this;
  }
  lit(angle, low = 0.6, dim = 1) {
    const o = cv(W, H),
      p = o.createImageData(W, H),
      d = p.data,
      r = rng(this.seed),
      L = [Math.cos(angle) * Math.cos(low), Math.sin(angle) * Math.cos(low), Math.sin(low)],
      T = Object.values(METAL).map((C) => Array.from({ length: 256 }, (_, i) => {
        const u = (i / 255) * (C.length - 1),
          k = Math.min(C.length - 2, u | 0);
        return hex(C[k]).map((v, q) => lerp(v, hex(C[k + 1])[q], u - k));
      }));
    for (let j = 0, i = 0; j < H; j++)
      for (let a = 0; a < W; a++, i++) {
        const q = DENTS[i],
          u = this.h[i],
          e = a < W - 1 ? this.h[i + 1] : u,
          s = j < H - 1 ? this.h[i + W] : u,
          dx = e - u + (a < W - 1 ? DENTS[i + 1] - q : 0) * 0.85,
          dy = s - u + (j < H - 1 ? DENTS[i + W] - q : 0) * 0.85,
          n = 1 / Math.hypot(dx, dy, 1.25),
          nx = -dx * n,
          ny = -dy * n,
          nz = 1.25 * n,
          v = nx * L[0] + ny * L[1] + nz * L[2],
          sheen = 0.5 + 0.5 * Math.sin((a * L[0] + j * L[1]) * 0.0036 + nx * 3 + ny * 4 + angle),
          bright = cl((v - Math.sin(low)) * 0.8 + 0.44 + sheen * 0.16 + Math.pow(cl(v), 22) * 0.35 + (r() - 0.5) * 0.035) * dim,
          c = T[this.m[i]][(cl(bright) * 255) | 0],
          k = i * 4;
        d[k] = c[0];
        d[k + 1] = c[1];
        d[k + 2] = c[2];
        d[k + 3] = 255;
      }
    o.putImageData(p, 0, 0);
    return o.c;
  }
}
const shapeOf = (x, P) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
  x.fill();
};
const wire = (x, P, w) => {
  x.lineWidth = w;
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.stroke();
};
const arcOf = (P, n = 12) => {
  const R = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[i],
      c = P[i + 1],
      d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      R.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
    }
  }
  R.push(P.at(-1));
  return R;
};
const ball = (x, a, b, r, ry = r) => {
  x.beginPath();
  x.ellipse(a, b, r, ry, 0, 0, TAU);
  x.fill();
};
