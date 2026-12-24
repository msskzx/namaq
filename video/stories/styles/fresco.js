const LIME = '#ece0c8',
  CONTOUR = '#4a2a20';
/** Cloudy values from 0 to 1 over a picture two screens wide, at half size, so no layer shows them mirrored or seamed. */
const clouds = (seed, cell, octaves = 4) => {
  const w = W,
    h = H / 2,
    F = new Float32Array(w * h),
    r = rng(seed);
  let size = cell / 2,
    tall = 1,
    sum = 0;
  for (let o = 0; o < octaves; o++) {
    const gw = Math.ceil(w / size) + 2,
      gh = Math.ceil(h / size) + 2,
      G = Array.from({ length: gw * gh }, () => r());
    for (let j = 0; j < h; j++) {
      const b = j / size,
        q = b | 0,
        v = ease(b - q);
      for (let i = 0; i < w; i++) {
        const a = i / size,
          p = a | 0,
          u = ease(a - p),
          k = q * gw + p;
        F[j * w + i] += tall * lerp(lerp(G[k], G[k + 1], u), lerp(G[k + gw], G[k + gw + 1], u), v);
      }
    }
    sum += tall;
    tall *= 0.55;
    size /= 2.3;
  }
  return F.map((v) => v / sum);
};
const WASH = clouds(4, 420, 4),
  RUB = clouds(9, 90, 5);
/** Turns a flat painted layer into pigment on lime plaster: uneven washes, and patches rubbed thin. */
function fresco(x, worn = 1) {
  const { width: w, height: h } = x.c,
    p = x.getImageData(0, 0, w, h),
    d = p.data,
    L = hex(LIME),
    r = rng(w + h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 4;
      if (!d[o + 3]) continue;
      const k = ((j % H) >> 1) * W + Math.min(i >> 1, W - 1),
        wash = (WASH[k] - 0.5) * 0.34 + (RUB[k] - 0.5) * 0.22 + (r() - 0.5) * 0.07,
        thin = cl((RUB[k] - 0.57) * 3.2) * 0.42 * worn;
      for (let c = 0; c < 3; c++) d[o + c] = lerp(d[o + c] * (1 + wash), L[c], thin);
    }
  x.putImageData(p, 0, 0);
  return x.c;
}
const trace = (x, P, close) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  if (close) x.closePath();
};
const smooth = (P, n = 14) => {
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
const fill = (x, P, colour, { edge = 4, contour = CONTOUR, to } = {}) => {
  trace(x, P, true);
  if (to) {
    const ys = P.map((p) => p[1]),
      g = x.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
    g.addColorStop(0, colour);
    g.addColorStop(1, to);
    x.fillStyle = g;
  } else x.fillStyle = colour;
  x.fill();
  if (!edge) return;
  x.lineJoin = 'round';
  x.lineWidth = edge;
  x.strokeStyle = contour;
  x.stroke();
};
const line = (x, P, width = 3, colour = CONTOUR, alpha = 1) => {
  trace(x, P);
  x.globalAlpha = alpha;
  x.lineCap = x.lineJoin = 'round';
  x.lineWidth = width;
  x.strokeStyle = colour;
  x.stroke();
  x.globalAlpha = 1;
};
const painted = (w, h, px, py, fn, worn) => {
  const x = cv(w, h, { willReadFrequently: true });
  x.translate(px, py);
  fn(x);
  return { c: fresco(x, worn), px, py };
};
const place = (x, l, a = 0, b = 0, turn = 0, s = 1, alpha = 1) => {
  if (alpha <= 0) return;
  x.save();
  x.globalAlpha *= alpha;
  x.translate(a, b);
  x.rotate(turn);
  x.scale(s, s);
  x.drawImage(l.c, -l.px, -l.py);
  x.restore();
};
/** The wall itself, laid over every picture: fine cracks, and flakes where the lime shows. */
const WALL = (() => {
  const x = cv(W, H),
    r = rng(61);
  const crack = (a, b, q, n, width) => {
    const P = [[a, b]];
    for (let i = 0; i < n; i++) {
      q += (r() - 0.5) * 0.9;
      a += Math.cos(q) * (10 + r() * 16);
      b += Math.sin(q) * (10 + r() * 16);
      P.push([a, b]);
      if (r() < 0.07 && width > 1.2) crack(a, b, q + (r() < 0.5 ? 1 : -1), n * 0.4, width * 0.6);
    }
    line(x, P.map(([c, d]) => [c + 1.6, d + 1.6]), width, '#fff8e6', 0.3);
    line(x, P, width, '#3b2a20', 0.42);
  };
  [[0, 860, 0.2, 26], [1080, 700, 2.8, 22], [300, 1920, -1.3, 24], [1080, 1500, 3, 18], [0, 1640, -0.2, 14], [760, 0, 1.5, 9]].forEach((c) => crack(...c, 2.2));
  for (let i = 0; i < 24; i++) {
    const a = r() * W,
      b = 860 + r() * 1060,
      s = 3 + r() * r() * 22,
      P = Array.from({ length: 9 }, (_, k) => [a + Math.cos((k / 9) * TAU) * s * (0.6 + r() * 0.7), b + Math.sin((k / 9) * TAU) * s * (0.5 + r() * 0.5)]);
    x.globalAlpha = 0.75;
    fill(x, P, LIME, { edge: 0 });
    line(x, [...P.slice(4), P[0]], 1.4, '#3b2a20', 0.35);
  }
  return x.c;
})();
