function slab(w, h, hp, cp, mp, o = {}) {
  const G = cv(w, h, { willReadFrequently: true });
  G.fillStyle = '#000';
  G.fillRect(0, 0, w, h);
  hp(G);
  const g = G.getImageData(0, 0, w, h).data,
    n = w * h;
  let A = new Float32Array(n),
    B = new Float32Array(n);
  for (let i = 0; i < n; i++) A[i] = g[i * 4];
  const r = rng(o.seed ?? 3);
  for (let k = 0; k < n / (o.dab ?? 1500); k++) {
    const cx = r() * w,
      cy = r() * h,
      R2 = 14 + r() * 30,
      Q = R2 * (0.45 + r() * 0.4),
      a = r() * Math.PI,
      ca = Math.cos(a),
      sa = Math.sin(a),
      d = (r() < 0.6 ? -1 : 1) * (1.6 + r() * 3.2) * (o.da ?? 1);
    for (let y = Math.max(0, (cy - R2) | 0); y < Math.min(h, cy + R2); y++)
      for (let x = Math.max(0, (cx - R2) | 0); x < Math.min(w, cx + R2); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / R2,
          v = (-(x - cx) * sa + (y - cy) * ca) / Q,
          q = 1 - u * u - v * v;
        if (q > 0) A[y * w + x] += d * q * q;
      }
  }
  const R = o.soft ?? 3,
    box = (S, D) => {
      for (let y = 0; y < h; y++) {
        let s = 0;
        for (let x = -R; x < w; x++) {
          s += S[y * w + Math.min(w - 1, x + R)];
          if (x - R - 1 >= 0 || x > 0) s -= S[y * w + Math.max(0, x - R - 1)];
          if (x >= 0) D[y * w + x] = s / Math.min(2 * R + 1, x + R + 1);
        }
      }
    },
    tr = (S, D, W2, H2) => {
      for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) D[x * H2 + y] = S[y * W2 + x];
    };
  const blur = () => {
    const K = (S, D, w2, h2) => {
      for (let y = 0; y < h2; y++) {
        const b = y * w2;
        let s = S[b] * (R + 1);
        for (let x = 0; x < R; x++) s += S[b + Math.min(w2 - 1, x)];
        for (let x = 0; x < w2; x++) {
          s += S[b + Math.min(w2 - 1, x + R)] - (x ? S[b + Math.max(0, x - R - 1)] : S[b]);
          D[b + x] = s / (2 * R + 1);
        }
      }
    };
    K(A, B, w, h);
    tr(B, A, w, h);
    K(A, B, h, w);
    tr(B, A, h, w);
  };
  blur();
  blur();
  const C = cv(w, h, { willReadFrequently: true });
  cp(C);
  const im = C.getImageData(0, 0, w, h),
    c = im.data,
    N = new Float32Array(n),
    dr = o.drop ?? 1.5;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let s = A[i];
      if (y && x > 1) s = Math.max(s, N[i - w - 2] - dr);
      N[i] = s;
    }
  const z = o.z ?? 0.16,
    nr = rng(31);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        gx = (A[Math.min(n - 1, i + 1)] - A[Math.max(0, i - 1)]) * z,
        gy = (A[Math.min(n - 1, i + w)] - A[Math.max(0, i - w)]) * z,
        l = 1 / Math.sqrt(gx * gx + gy * gy + 1),
        dif = Math.max(0, (-gx * -0.62 + -gy * -0.5 + 0.62) * l),
        sh = cl((N[i] - A[i] - 1.2) / 7),
        li = 0.34 + dif * 0.98 * (1 - sh * 0.82) + (nr() - 0.5) * 0.045,
        j = i * 4,
        sp = Math.pow(dif, 9) * (1 - sh) * 10;
      for (let k = 0; k < 3; k++) {
        const warm = [1.05, 1, 0.93][k],
          cool = [0.86, 0.94, 1.16][k];
        c[j + k] = c[j + k] * li * lerp(cool, warm, cl(li)) + sp;
      }
    }
  C.putImageData(im, 0, 0);
  if (mp) {
    C.globalCompositeOperation = 'destination-in';
    C.fillStyle = '#fff';
    C.beginPath();
    mp(C);
    C.fill();
    C.globalCompositeOperation = 'source-over';
  }
  return C.c;
}
const gr = (v) => {
  v = cl(v, 0, 255) | 0;
  return `rgb(${v},${v},${v})`;
};
const pp = (x, P) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
};
const spl = (P, st = 10) => {
  const O = [],
    n = P.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]],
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
  return O;
};
