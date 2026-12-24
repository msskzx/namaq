/** Turns a flat picture into coloured sand: every grain takes the colour of a near point, so edges fray and nothing is quite even. */
function sand(x, fray = 5, grain = 3) {
  const { width: w, height: h } = x.c,
    p = x.getImageData(0, 0, w, h),
    S = new Uint8ClampedArray(p.data),
    d = p.data,
    r = rng(w * 3 + h);
  for (let j = 0; j < h; j += grain)
    for (let i = 0; i < w; i += grain) {
      const a = cl((i + (r() + r() - 1) * fray) | 0, 0, w - 1),
        b = cl((j + (r() + r() - 1) * fray) | 0, 0, h - 1),
        o = (b * w + a) * 4,
        q = r(),
        k = q < 0.05 ? 0.72 : q > 0.965 ? 1.22 : 0.9 + r() * 0.18,
        warm = (r() - 0.5) * 12;
      for (let v = 0; v < grain && j + v < h; v++)
        for (let u = 0; u < grain && i + u < w; u++) {
          const e = ((j + v) * w + i + u) * 4,
            s = k * (u + v === 0 ? 1.06 : u + v === 2 * grain - 2 ? 0.88 : 1);
          d[e] = S[o] * s + warm;
          d[e + 1] = S[o + 1] * s;
          d[e + 2] = S[o + 2] * s - warm;
          d[e + 3] = S[o + 3];
        }
    }
  x.putImageData(p, 0, 0);
  return x.c;
}
/** A layer of sand `w` by `h`, whose point `px, py` is laid where it is put. */
const poured = (w, h, px, py, fn, fray) => {
  const x = cv(w, h, { willReadFrequently: true });
  x.translate(px, py);
  fn(x);
  return { c: sand(x, fray), px, py };
};
const put = (x, l, a, b, { alpha = 1, s = 1, turn = 0 } = {}) => {
  if (alpha <= 0) return;
  x.save();
  x.globalAlpha = alpha;
  x.translate(a, b);
  x.rotate(turn);
  x.scale(s, s);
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
/** One poured bed of sand, from the height `y(a)` down, with a thin darker seam along its top. */
const bed = (x, y, colour, seam) => {
  const P = Array.from({ length: 63 }, (_, i) => [-30 + i * 18.6, y(-30 + i * 18.6)]);
  shape(x, [...P, [W + 60, H + 60], [-60, H + 60]], colour);
  if (!seam) return;
  x.strokeStyle = seam;
  x.lineWidth = 6;
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.stroke();
};
