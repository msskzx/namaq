function cloth(w, h, base = '#141c3c') {
  const x = cv(w, h, { alpha: false }),
    r = rng(77),
    [R, Gc, B] = hex(base);
  const p = cv(240, 240),
    im = p.createImageData(240, 240);
  for (let y = 0; y < 240; y++)
    for (let i = 0; i < 240; i++) {
      const warp = (i >> 1) % 2,
        weft = (y >> 1) % 2,
        v = (warp ^ weft ? 1.12 : 0.88) + (r() - 0.5) * 0.16 + 0.05 * Math.sin(i * 0.21) * Math.sin(y * 0.13);
      im.data.set([R * v, Gc * v, B * v, 255], (y * 240 + i) * 4);
    }
  p.putImageData(im, 0, 0);
  x.fillStyle = x.createPattern(p.c, 'repeat');
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    const X = r() * w,
      Y = r() * h,
      q = 200 + r() * 420,
      g = x.createRadialGradient(X, Y, 0, X, Y, q),
      c = r() < 0.5 ? '0,0,12' : '70,84,140';
    g.addColorStop(0, `rgba(${c},.12)`);
    g.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = g;
    x.fillRect(X - q, Y - q, 2 * q, 2 * q);
  }
  return x;
}
function stitch(x, X, Y, a, l, w, c, r = 0.5) {
  const dx = (Math.cos(a) * l) / 2,
    dy = (Math.sin(a) * l) / 2,
    nx = -Math.sin(a),
    ny = Math.cos(a);
  if (ny < 0) var s = -1;
  else s = 1;
  x.lineCap = 'round';
  const L = (o, q, col, k = 1) => {
    x.strokeStyle = col;
    x.lineWidth = q;
    x.beginPath();
    x.moveTo(X - dx * k + nx * o, Y - dy * k + ny * o);
    x.lineTo(X + dx * k + nx * o, Y + dy * k + ny * o);
    x.stroke();
  };
  L(s * w * 0.34, w * 1.02, 'rgba(4,6,20,.62)');
  L(0, w * 0.9, c);
  L(-s * w * 0.2, w * 0.24, mix(c, '#ffffff', 0.26 + r * 0.2), 0.78);
}
function sew(U, o = {}) {
  U.read();
  const S = [],
    r = rng(o.seed ?? 9),
    B = 14,
    l = o.l ?? 30,
    w = o.w ?? 6.4;
  for (let b = 0; b < B; b++) {
    const a = (b / B) * Math.PI,
      ca = Math.cos(a),
      sa = Math.sin(a),
      R = Math.hypot(U.w, U.h) / 2 + 60,
      cx = U.w / 2,
      cy = U.h / 2;
    for (let j = (-R / w) | 0; j < R / w; j++) {
      const of = (((j * 7) % 5) / 5) * l + (j & 1 ? l * 0.31 : 0);
      for (let i = (-R / l) | 0; i < R / l; i++) {
        const u = i * l + of + (r() - 0.5) * l * 0.3,
          v = j * w,
          X = cx + u * ca - v * sa,
          Y = cy + u * sa + v * ca;
        if (X < 0 || Y < 0 || X >= U.w || Y >= U.h) continue;
        const k = U.at(X, Y),
          D = U.D,
          C = U.C;
        const bb = Math.round(((((D[k] / 255) * TAU) % Math.PI) / Math.PI) * B) % B;
        if (bb !== b || C[k] + C[k + 1] + C[k + 2] < 9) continue;
        const f = (1 + r() * 0.24) * (D[k + 2] > 120 ? 0.62 : 1),
          L = l * f,
          e = (k2) => {
            const q = U.at(X + ca * L * 0.5 * k2, Y + sa * L * 0.5 * k2);
            return Math.abs(C[q] - C[k]) + Math.abs(C[q + 1] - C[k + 1]) + Math.abs(C[q + 2] - C[k + 2]) > 42;
          };
        const g = e(1) || e(-1) ? 0.5 : 1;
        const z = 1 + (r() - 0.5) * 0.2,
          c =
            '#' +
            [0, 1, 2]
              .map((q) =>
                Math.round(cl(C[k + q] * z, 0, 255))
                  .toString(16)
                  .padStart(2, '0'),
              )
              .join('');
        S.push([X, Y, a + (r() - 0.5) * 0.09, L * g, w * (1 + r() * 0.16), c, r()]);
      }
    }
  }
  return S;
}
class Cord {
  constructor(P, o = {}) {
    this.o = o;
    this.P = [];
    let s = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = P[i],
        [c, d] = P[i + 1],
        l = Math.hypot(c - a, d - b),
        n = Math.max(1, Math.round(l / 5));
      for (let k = 0; k < n; k++) this.P.push([lerp(a, c, k / n), lerp(b, d, k / n), Math.atan2(d - b, c - a)]);
    }
    this.n = this.P.length;
    this.at = 0;
  }
  draw(x, from, to, c, w = this.o.w ?? 12) {
    const P = this.P;
    to = Math.min(this.n - 1, to | 0);
    from = Math.max(0, from | 0);
    if (to <= from) return;
    const run = (q, col, o) => {
      x.strokeStyle = col;
      x.lineWidth = q;
      x.lineCap = 'round';
      x.lineJoin = 'round';
      x.beginPath();
      for (let i = from; i <= to; i++) {
        const p = P[i];
        i > from ? x.lineTo(p[0] + o, p[1] + o) : x.moveTo(p[0] + o, p[1] + o);
      }
      x.stroke();
    };
    run(w * 1.25, 'rgba(3,5,18,.35)', w * 0.34);
    run(w, mix(c, '#1a0d10', 0.42), 0);
    for (let i = from; i <= to; i++) {
      if (i % 2) continue;
      const [a, b, q] = P[i],
        u = q + 0.72;
      x.strokeStyle = i % 4 ? c : mix(c, '#fff6d8', 0.45);
      x.lineWidth = w * 0.34;
      x.beginPath();
      x.moveTo(a - Math.cos(u) * w * 0.44, b - Math.sin(u) * w * 0.44);
      x.lineTo(a + Math.cos(u) * w * 0.44, b + Math.sin(u) * w * 0.44);
      x.stroke();
    }
    for (let i = from; i <= to; i++)
      if (i % 14 === 7) {
        const [a, b, q] = P[i];
        stitch(x, a, b, q + Math.PI / 2, w * 1.5, 3.2, '#e9dcc0');
      }
  }
}
const spline = (P, st = 14) => {
  const O = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]],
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
  O.push(P.at(-1));
  return O;
};
