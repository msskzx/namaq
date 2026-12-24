/** The resin grain of an aquatint plate, from 0 to 1, over a tile that repeats. */
const RESIN = (() => {
  const n = 512,
    r = rng(12),
    A = Float32Array.from({ length: n * n }, () => r()),
    F = new Float32Array(n * n),
    at = (i, j) => A[((j + n) % n) * n + ((i + n) % n)];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) F[j * n + i] = (at(i, j) * 2 + at(i + 1, j) + at(i - 1, j) + at(i, j + 1) + at(i, j - 1)) / 6;
  return (i, j) => F[(j & 511) * n + (i & 511)];
})();
const PAPER = '#efe6d4';
/** Prints a flat layer as an aquatint: the darker the tone, the more ink sits round the grains, and the wash is a little uneven. */
function bitten(x, grain = 1) {
  const { width: w, height: h } = x.c,
    p = x.getImageData(0, 0, w, h),
    d = p.data,
    L = hex(PAPER);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 4;
      if (!d[o + 3]) continue;
      const lum = (d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11) / 255,
        q = RESIN(i, j) - 0.5,
        cloud = noise(i * 1.7, j * 1.7) * 0.035,
        pale = cl((q - 0.13) * 3.4) * 0.34 * grain * (1 - lum * 0.6),
        k = 1 + cloud + q * 0.34 * grain * (0.35 + (1 - lum) * 0.5);
      for (let c = 0; c < 3; c++) d[o + c] = lerp(d[o + c] * k, L[c], pale);
    }
  x.putImageData(p, 0, 0);
  return x.c;
}
const plate = (w, h, px, py, fn, grain) => {
  const x = cv(w, h, { willReadFrequently: true });
  x.translate(px, py);
  fn(x);
  return { c: bitten(x, grain), px, py };
};
const put = (x, l, a, b, { alpha = 1, s = 1, turn = 0, skew = 0 } = {}) => {
  if (alpha <= 0) return;
  x.save();
  x.globalAlpha = alpha;
  x.translate(a, b);
  x.rotate(turn);
  x.transform(s, 0, skew, s, 0, 0);
  x.drawImage(l.c, -l.px, -l.py);
  x.restore();
};
const shape = (x, P, colour) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
  x.fillStyle = colour;
  x.fill();
};
const wash = (x, y0, y1, C) => {
  const g = x.createLinearGradient(0, y0, 0, y1);
  C.forEach((c, i) => g.addColorStop(i / (C.length - 1), c));
  return g;
};
const lamp = (x, a, b, r, colour, al) => {
  const g = x.createRadialGradient(a, b, 0, a, b, r),
    c = hex(colour).join(',');
  g.addColorStop(0, `rgba(${c},${al})`);
  g.addColorStop(1, `rgba(${c},0)`);
  x.fillStyle = g;
  x.fillRect(a - r, b - r, 2 * r, 2 * r);
};
