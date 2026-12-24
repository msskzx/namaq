const spl = (P, close = true, st = 7) => {
  const O = [],
    n = P.length,
    g = (i) => (close ? P[(i + n) % n] : P[cl(i, 0, n - 1)]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)],
      m = Math.max(2, (Math.hypot(c[0] - b[0], c[1] - b[1]) / st) | 0);
    for (let k = 0; k < m; k++) {
      const t = k / m,
        f = (j) =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * t +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
            (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      O.push([f(0), f(1)]);
    }
  }
  if (!close) O.push(P[n - 1]);
  return O;
};
const ell = (x, y, a, b = a, r = 0) => {
  const O = [],
    n = Math.max(18, ((a + b) / 4) | 0);
  for (let i = 0; i < n; i++) {
    const q = (i / n) * TAU,
      p = Math.cos(q) * a,
      s = Math.sin(q) * b;
    O.push([x + p * Math.cos(r) - s * Math.sin(r), y + p * Math.sin(r) + s * Math.cos(r)]);
  }
  return O;
};
const INK = '#2b1a16';
let SD = 1;
const PIG = [1, 2, 3].map((s) => {
  const x = cv(512, 512),
    r = rng(s * 91);
  for (let i = 0; i < 150; i++) {
    const a = r() * 512,
      b = r() * 512,
      R = 18 + r() * 70,
      d = r() < 0.5;
    for (const [ox, oy] of [
      [0, 0],
      [-512, 0],
      [0, -512],
      [-512, -512],
      [512, 0],
      [0, 512],
      [512, 512],
      [512, -512],
      [-512, 512],
    ]) {
      const g = x.createRadialGradient(a + ox, b + oy, R * 0.1, a + ox, b + oy, R);
      g.addColorStop(0, d ? 'rgba(50,20,10,.10)' : 'rgba(255,248,225,.13)');
      g.addColorStop(0.85, d ? 'rgba(50,20,10,.05)' : 'rgba(255,248,225,.06)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(a + ox - R, b + oy - R, 2 * R, 2 * R);
    }
  }
  for (let i = 0; i < 9e3; i++) {
    x.fillStyle = r() < 0.5 ? `rgba(40,18,10,${r() * 0.13})` : `rgba(255,250,235,${r() * 0.14})`;
    x.fillRect(r() * 512, r() * 512, 1 + r() * 1.6, 1 + r() * 1.6);
  }
  return x.c;
});
const tr = (x, P) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
};
function pen(x, P, w = 3, col = INK, close = true, al = 0.92) {
  const r = rng(SD++ * 577),
    f = r() * 9;
  x.save();
  x.globalAlpha *= al;
  x.strokeStyle = col;
  x.lineCap = 'round';
  const n = P.length,
    m = close ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = P[i],
      b = P[(i + 1) % n],
      q = i / n,
      k = 0.55 + 0.45 * Math.sin(q * TAU * 1.5 + f) + 0.15 * Math.sin(i * 0.6 + f);
    x.lineWidth = Math.max(0.7, w * (0.45 + 0.75 * Math.abs(k)));
    x.beginPath();
    x.moveTo(a[0], a[1]);
    x.lineTo(b[0], b[1]);
    x.stroke();
  }
  x.restore();
}
function wash(x, P, col, o = {}) {
  const r = rng(SD++ * 331);
  x.save();
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
  x.fillStyle = col;
  x.fill();
  x.clip();
  const g = x.createPattern(PIG[SD % 3], 'repeat');
  g.setTransform(new DOMMatrix().translate(r() * 500, r() * 500).scale(1 + r() * 0.6));
  x.fillStyle = g;
  x.globalAlpha = o.k ?? 1;
  x.fillRect(-3e3, -600, 16e3, 3200);
  x.globalAlpha = 1;
  if (o.deco) o.deco(x, r);
  if (o.edge !== 0) {
    x.strokeStyle = `rgba(40,15,10,${o.edge ?? 0.16})`;
    x.lineWidth = 9;
    x.lineJoin = 'round';
    tr(x, P);
    x.closePath();
    x.stroke();
  }
  x.restore();
  if (o.ink !== 0) pen(x, P, o.ink ?? 3);
}
function leaf(x, P, o = {}) {
  let y0 = 1e9,
    y1 = -1e9,
    x0 = 1e9,
    x1 = -1e9;
  for (const [a, b] of P) {
    x0 = Math.min(x0, a);
    x1 = Math.max(x1, a);
    y0 = Math.min(y0, b);
    y1 = Math.max(y1, b);
  }
  const g = x.createLinearGradient(x0, y0, x0 + Math.min(500, x1 - x0), y1);
  [
    [0, '#e9c469'],
    [0.3, '#c9973a'],
    [0.55, '#f0d07e'],
    [0.8, '#b98430'],
    [1, '#dfb353'],
  ].forEach(([a, c]) => g.addColorStop(a, c));
  wash(x, P, g, { edge: 0.1, ink: o.ink, k: 0.9 });
}
