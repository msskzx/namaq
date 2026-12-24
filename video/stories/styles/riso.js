const INK = [
    [30, 62, 112],
    [243, 172, 62],
    [226, 92, 66],
  ],
  PAPERC = [245, 236, 216];
const PL = cv(W, H, { willReadFrequently: true }),
  OUT = cv(W, H),
  IM = OUT.createImageData(W, H);
const GR = (() => {
  const mk = (s) => {
    const r = rng(s),
      a = new Float32Array(W * H),
      o = new Uint8Array(W * H);
    for (let i = 0; i < a.length; i++) a[i] = r();
    for (let i = 0; i < a.length; i++) {
      const v = (a[i] * 1.5 + a[(i + 1) % a.length] + a[(i + W) % a.length] * 0.9 + a[(i + W + 1) % a.length] * 0.6) / 4;
      o[i] = cl((v - 0.5) * 2.15 + 0.5, 0.012, 0.985) * 255;
    }
    return o;
  };
  return [mk(5), mk(17), mk(29)];
})();
const LT = INK.map((q) =>
    [0, 1, 2].map((i) => Float32Array.from({ length: 256 }, (_, e) => 1 - (e / 255) * (1 - ((q[i] / 255) * 0.94 + 0.03)))),
  ),
  MX = 0.62;
const EV = (() => {
  const o = new Uint8Array(512);
  for (let v = 0; v < 256; v++) {
    o[v] = v * MX;
    o[v + 256] = v * MX + 255 * (1 - MX);
  }
  return o;
})();
const O32 = new Uint32Array(IM.data.buffer);
function print(x) {
  const D = PL.getImageData(0, 0, W, H).data,
    [a, b, c] = GR,
    n = W * H,
    o1 = (2 * W + 3) * 4 + 1,
    o2 = (W - 3) * 4 + 2,
    [P, Q, R] = LT,
    [p0, p1, p2] = PAPERC;
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const u = i + 2 * W + 3 < n ? j + o1 : j + 1,
      v = i > 3 && i + W < n ? j + o2 : j + 2,
      k = D[j],
      l = D[u],
      m = D[v],
      e = EV[k > a[i] ? k + 256 : k],
      g = EV[l > b[i] ? l + 256 : l],
      h = EV[m > c[i] ? m + 256 : m];
    O32[i] =
      (255 << 24) |
      ((p2 * P[2][e] * Q[2][g] * R[2][h]) << 16) |
      ((p1 * P[1][e] * Q[1][g] * R[1][h]) << 8) |
      (p0 * P[0][e] * Q[0][g] * R[0][h]);
  }
  OUT.putImageData(IM, 0, 0);
  x.drawImage(OUT.c, 0, 0);
}
const G = PL,
  ink = (b, y, r) => `rgb(${(b * 255) | 0},${(y * 255) | 0},${(r * 255) | 0})`;
const spl = (P, st = 12) => {
  const O = [],
    n = P.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]],
      m = Math.max(2, (Math.hypot(c[0] - b[0], c[1] - b[1]) / st) | 0);
    for (let k = 0; k < m; k++) {
      const t = k / m,
        f2 = (j) =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * t +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
            (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      O.push([f2(0), f2(1)]);
    }
  }
  return O;
};
const f = (P, c, al = 1) => {
  G.globalAlpha = al;
  G.beginPath();
  P.forEach((p, i) => (i ? G.lineTo(p[0], p[1]) : G.moveTo(p[0], p[1])));
  G.closePath();
  G.fillStyle = Array.isArray(c) ? ink(...c) : c;
  G.fill();
  G.globalAlpha = 1;
};
const vg = (y0, y1, S) => {
  const g = G.createLinearGradient(0, y0, 0, y1);
  S.forEach((c, i) => g.addColorStop(i / (S.length - 1), ink(...c)));
  return g;
};
const m3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], cl(t)));
const ell = (a, b, rx, ry = rx) => {
  G.beginPath();
  G.ellipse(a, b, rx, ry, 0, 0, TAU);
};
const disc = (a, b, rx, ry, c, al = 1) => {
  G.globalAlpha = al;
  ell(a, b, rx, ry);
  G.fillStyle = ink(...c);
  G.fill();
  G.globalAlpha = 1;
};
const full = (c) => {
  G.fillStyle = c;
  G.fillRect(-400, -400, W + 800, H + 800);
};
const line = (P, w, c) => {
  G.strokeStyle = ink(...c);
  G.lineWidth = w;
  G.lineCap = 'round';
  G.lineJoin = 'round';
  G.beginPath();
  P.forEach((p, i) => (i ? G.lineTo(p[0], p[1]) : G.moveTo(p[0], p[1])));
  G.stroke();
};
const scene = (fn) => () => (x, t, d, T) => {
  G.setTransform(1, 0, 0, 1, 0, 0);
  G.globalAlpha = 1;
  fn(t, d, T);
  G.setTransform(1, 0, 0, 1, 0, 0);
  print(x);
};
const zoom = (z, cx, cy) => {
  G.translate(cx, cy);
  G.scale(z, z);
  G.translate(-cx, -cy);
};
