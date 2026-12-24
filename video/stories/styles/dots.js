/** A picture made only of dots of pure colour, close together; the eye mixes them. `paint` gives the colours, and may leave places empty. */
function dotted(w, h, px, py, paint, { size = 9, seed = 3, split = 26, bed = 0.82 } = {}) {
  const s = cv(w, h, { willReadFrequently: true });
  s.translate(px, py);
  paint(s);
  const d = s.getImageData(0, 0, w, h).data,
    x = cv(w, h),
    r = rng(seed);
  if (bed) {
    x.drawImage(s.c, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = `rgba(16,18,40,${1 - bed})`;
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-over';
  }
  const SPLIT = [
    [1, 0.35, -1],
    [-0.9, -0.1, 1],
    [0.8, -0.6, 0.3],
    [-0.4, 0.8, -0.3],
    [0, 0, 0],
  ];
  for (let pass = 0; pass < 3; pass++)
    for (let j = -size; j < h + size; j += size)
      for (let i = -size; i < w + size; i += size) {
        const a = i + r() * size * 1.4,
          b = j + r() * size * 1.4,
          o = (cl(b | 0, 0, h - 1) * w + cl(a | 0, 0, w - 1)) * 4,
          k = SPLIT[(r() * SPLIT.length) | 0],
          e = split * (0.4 + r() * 0.8),
          l = (r() - 0.45) * 18;
        if (d[o + 3] < 140) continue;
        x.fillStyle = `rgb(${(d[o] + k[0] * e + l) | 0},${(d[o + 1] + k[1] * e + l) | 0},${(d[o + 2] + k[2] * e + l) | 0})`;
        x.beginPath();
        x.arc(a, b, size * (0.26 + r() * 0.2), 0, TAU);
        x.fill();
      }
  return { c: x.c, px, py };
}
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
