const SHEET = '#f7f1e3';
/** Streaks along a direction, from 0 to 1, as a pencil leaves them on toothed paper. */
const hatch = (angle, long, thin, seed) => {
  const N = 256,
    r = rng(seed),
    G = Float32Array.from({ length: N * N }, () => r()),
    c = Math.cos(angle),
    s = Math.sin(angle);
  return (a, b) => {
    const u = (a * c + b * s) / long + 4096,
      v = (-a * s + b * c) / thin + 4096,
      i = u | 0,
      j = v | 0,
      p = ease(u - i),
      q = ease(v - j),
      at = (x, y) => G[(y & 255) * N + (x & 255)];
    return lerp(lerp(at(i, j), at(i + 1, j), p), lerp(at(i, j + 1), at(i + 1, j + 1), p), q);
  };
};
const TOOTH = hatch(0.3, 2.3, 2.1, 5),
  FIRST = hatch(-0.62, 34, 3, 6),
  SECOND = hatch(-1.02, 26, 3.4, 7),
  PRESS = hatch(0, 190, 150, 8);
const paperAt = (a, b) => 0.965 + 0.05 * TOOTH(a, b);
/** Redraws a flat painted layer in coloured pencil; `soft` lets more paper through. */
function pencil(x, soft = 0) {
  const { width: w, height: h } = x.c,
    p = x.getImageData(0, 0, w, h),
    d = p.data,
    L = hex(SHEET);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 4;
      if (!d[o + 3]) continue;
      const one = FIRST(i, j),
        two = SECOND(i, j),
        grain = TOOTH(i, j),
        cover = cl(0.56 + one * 0.3 + two * 0.24 + (PRESS(i, j) - 0.5) * 0.4 - grain * 0.36 - soft, 0.12, 1),
        warm = (two - 0.5) * 26,
        paper = paperAt(i, j);
      d[o] = lerp(L[0] * paper, d[o] + warm, cover);
      d[o + 1] = lerp(L[1] * paper, d[o + 1] + warm * 0.4, cover);
      d[o + 2] = lerp(L[2] * paper, d[o + 2] - warm * 0.5, cover);
    }
  x.putImageData(p, 0, 0);
  return x.c;
}
const pencilled = (w, h, px, py, fn, soft) => {
  const x = cv(w, h, { willReadFrequently: true });
  x.translate(px, py);
  fn(x);
  return { c: pencil(x, soft), px, py };
};
const along = (P, n = 12) => {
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
let HAND = 0;
/** A line gone over twice by hand. */
const scribe = (x, P, width = 3, colour = '#4b3a30', alpha = 0.8) => {
  const r = rng(++HAND);
  x.strokeStyle = colour;
  x.lineCap = x.lineJoin = 'round';
  for (let k = 0; k < 2; k++) {
    x.globalAlpha = alpha * (k ? 0.5 : 1);
    x.lineWidth = width * (k ? 0.7 : 1);
    x.beginPath();
    P.forEach(([a, b], i) => {
      const c = a + (r() - 0.5) * 2.2 + k * 1.6,
        d = b + (r() - 0.5) * 2.2 - k * 1.2;
      i ? x.lineTo(c, d) : x.moveTo(c, d);
    });
    x.stroke();
  }
  x.globalAlpha = 1;
};
const area = (x, P, colour, to, edge = 0, line = '#4b3a30') => {
  const ys = P.map((p) => p[1]);
  let paint = colour;
  if (to) {
    paint = x.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
    paint.addColorStop(0, colour);
    paint.addColorStop(1, to);
  }
  x.fillStyle = paint;
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
  x.fill();
  if (edge) scribe(x, [...P, P[0]], edge, line);
};
const show = (x, l, a = 0, b = 0, alpha = 1, skew = 0, sy = 1) => {
  if (alpha <= 0) return;
  x.save();
  x.globalAlpha *= alpha;
  x.translate(a, b);
  x.transform(1, 0, skew, sy, 0, 0);
  x.drawImage(l.c, -l.px, -l.py);
  x.restore();
};
