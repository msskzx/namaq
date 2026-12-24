const ACROSS = 9,
  DOWN = 6;
/** Weaves a flat painted layer: each stitch takes one colour from under it, and rows sit half a stitch apart. */
function weave(x, seed = 1) {
  const { width: w, height: h } = x.c,
    cols = Math.ceil(w / ACROSS) + 1,
    rows = Math.ceil(h / DOWN),
    s = cv(cols, rows, { willReadFrequently: true });
  s.imageSmoothingQuality = 'high';
  s.drawImage(x.c, 0, 0, w / ACROSS, h / DOWN);
  const S = s.getImageData(0, 0, cols, rows).data,
    o = cv(w, h),
    p = o.createImageData(w, h),
    d = p.data,
    r = rng(seed),
    dye = Array.from({ length: rows }, () => (r() - 0.5) * 0.07),
    knot = Array.from({ length: cols * rows }, () => (r() - 0.5) * 0.13),
    bend = Array.from({ length: cols }, () => r() * TAU);
  for (let j = 0; j < h; j++) {
    const row = (j / DOWN) | 0,
      v = (j % DOWN) / DOWN,
      round = 0.8 + 0.3 * Math.sin(Math.PI * (v * 0.86 + 0.1)) - (v > 0.82 ? 0.16 : 0);
    for (let i = 0; i < w; i++) {
      const at = (i + (row & 1 ? ACROSS / 2 : 0)) / ACROSS,
        col = at | 0,
        k = (row * cols + Math.min(((w / ACROSS) | 0) - 1, col)) * 4;
      if (S[k + 3] < 128) continue;
      const u = at - col,
        rib = 0.86 + 0.2 * Math.sin(Math.PI * u) - (u < 0.1 ? 0.12 : 0),
        slub = 0.03 * Math.sin(j * 0.9 + bend[col]),
        g = round * rib * (1 + dye[row] + knot[k / 4] + slub),
        q = (j * w + i) * 4;
      d[q] = S[k] * g;
      d[q + 1] = S[k + 1] * g;
      d[q + 2] = S[k + 2] * g;
      d[q + 3] = 255;
    }
  }
  o.putImageData(p, 0, 0);
  return o.c;
}
let ROLL = 0;
const woven = (w, h, px, py, fn) => {
  const x = cv(w, h);
  x.translate(px, py);
  fn(x);
  return { c: weave(x, ++ROLL), px, py };
};
const poly = (x, P, colour) => {
  x.fillStyle = colour;
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.fill();
};
const block = (x, a, b, w, h, colour) => {
  x.fillStyle = colour;
  x.fillRect(a, b, w, h);
};
const round = (x, a, b, rx, ry, colour) => {
  x.fillStyle = colour;
  x.beginPath();
  x.ellipse(a, b, rx, ry, 0, 0, TAU);
  x.fill();
};
const lay3 = (x, l, a = 0, b = 0, sy = 1, alpha = 1, skew = 0) => {
  if (alpha <= 0 || sy <= 0) return;
  x.save();
  x.globalAlpha *= alpha;
  x.translate(a, b);
  x.transform(1, 0, skew, sy, 0, 0);
  x.drawImage(l.c, -l.px, -l.py);
  x.restore();
};
