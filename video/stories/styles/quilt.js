/** The threads of the cotton, laid over every patch. */
const COTTON = (() => {
  const x = cv(240, 240),
    r = rng(7);
  for (let i = 0; i < 240; i += 3) {
    x.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.1})`;
    x.fillRect(i, 0, 1.4, 240);
    x.fillStyle = `rgba(30,16,10,${0.02 + r() * 0.1})`;
    x.fillRect(0, i, 240, 1.4);
  }
  return x.c;
})();
const outline = (x, P) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
};
/** Small prints for the cotton. Each is quiet: one colour, near the cloth's own. */
const PRINTS = {
  plain() {},
  dots(x, b, c) {
    x.fillStyle = c;
    for (let j = b[1], k = 0; j < b[3]; j += 22, k++)
      for (let i = b[0] + (k % 2) * 13; i < b[2]; i += 26) {
        x.beginPath();
        x.arc(i, j, 3.4, 0, TAU);
        x.fill();
      }
  },
  stripes(x, b, c) {
    x.fillStyle = c;
    for (let i = b[0]; i < b[2]; i += 20) x.fillRect(i, b[1], 5, b[3] - b[1]);
  },
  checks(x, b, c) {
    x.fillStyle = c;
    x.globalAlpha *= 0.6;
    for (let i = b[0]; i < b[2]; i += 30) x.fillRect(i, b[1], 13, b[3] - b[1]);
    for (let j = b[1]; j < b[3]; j += 30) x.fillRect(b[0], j, b[2] - b[0], 13);
  },
  sprigs(x, b, c) {
    x.fillStyle = c;
    for (let j = b[1], k = 0; j < b[3]; j += 34, k++)
      for (let i = b[0] + (k % 2) * 20; i < b[2]; i += 40)
        for (const q of [-0.9, 0, 0.9]) {
          x.save();
          x.translate(i, j);
          x.rotate(q);
          x.beginPath();
          x.ellipse(0, -7, 3, 7, 0, 0, TAU);
          x.fill();
          x.restore();
        }
  },
};
/** One patch of cotton, padded from behind, with its print and a running stitch inside the edge. */
function patch(x, P, colour, { print = 'plain', tint = 0.16, stitch = '#fff6e4', puff = 1, inset = 9 } = {}) {
  const A = P.map((p) => p[0]),
    B = P.map((p) => p[1]),
    b = [Math.min(...A), Math.min(...B), Math.max(...A), Math.max(...B)];
  x.save();
  outline(x, P);
  x.fillStyle = colour;
  x.fill();
  x.clip();
  const [r, g, u] = hex(colour),
    dark = r * 0.3 + g * 0.6 + u * 0.1 < 120;
  x.save();
  x.globalAlpha = 0.8;
  PRINTS[print](x, b, mix(colour, dark ? '#fff2da' : '#3a2016', tint));
  x.restore();
  x.fillStyle = x.createPattern(COTTON, 'repeat');
  x.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]);
  x.lineJoin = 'round';
  for (const [w, a] of [[34, 0.07], [22, 0.09], [12, 0.13], [5, 0.24]]) {
    x.strokeStyle = `rgba(28,14,20,${a * puff})`;
    x.lineWidth = w;
    outline(x, P);
    x.stroke();
  }
  x.translate(5, 7);
  x.strokeStyle = `rgba(255,250,235,${0.13 * puff})`;
  x.lineWidth = 16;
  outline(x, P);
  x.stroke();
  x.restore();
  if (!stitch) return;
  x.save();
  outline(x, P);
  x.clip();
  const n = P.length,
    mid = [A.reduce((q, v) => q + v, 0) / n, B.reduce((q, v) => q + v, 0) / n],
    half = [Math.max(20, (b[2] - b[0]) / 2), Math.max(20, (b[3] - b[1]) / 2)],
    I = P.map(([a, d]) => [mid[0] + (a - mid[0]) * (1 - inset / half[0]), mid[1] + (d - mid[1]) * (1 - inset / half[1])]);
  x.setLineDash([10, 7]);
  x.lineCap = 'round';
  for (const [o, c] of [[1.6, 'rgba(30,14,16,.35)'], [0, stitch]]) {
    x.strokeStyle = c;
    x.lineWidth = 2.6;
    x.save();
    x.translate(o, o);
    outline(x, I);
    x.stroke();
    x.restore();
  }
  x.restore();
}
const sewn = (w, h, px, py, fn) => {
  const x = cv(w, h);
  x.translate(px, py);
  fn(x);
  return { c: x.c, px, py };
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
