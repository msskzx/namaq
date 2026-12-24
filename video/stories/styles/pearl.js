const LACQUER = ['#0d0b14', '#15121f', '#1d1a2c'];
const field = (seed, cell) => {
  const n = 128,
    r = rng(seed),
    G = Float32Array.from({ length: n * n }, () => r());
  return (a, b) => {
    const u = a / cell + 512,
      v = b / cell + 512,
      i = u | 0,
      j = v | 0,
      p = ease(u - i),
      q = ease(v - j),
      at = (x, y) => G[(y & 127) * n + (x & 127)];
    return lerp(lerp(at(i, j), at(i + 1, j), p), lerp(at(i, j + 1), at(i + 1, j + 1), p), q);
  };
};
const WARP = field(3, 150),
  FINE = field(5, 38),
  VEIN = field(8, 260);
const PLAY = ['#f3d3dc', '#c9e6d8', '#bcd8ee', '#f4ead2', '#d9c8ec', '#cdeae6'].map(hex);
/** Turns flat pieces into shell: their own colour, under the colours that shell throws back. `turn` moves the light. */
function shell(x, turn, play) {
  const { width: w, height: h } = x.c,
    p = x.getImageData(0, 0, w, h),
    d = p.data;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 4;
      if (!d[o + 3]) continue;
      const own = (d[o] * 7 + d[o + 1] * 13 + d[o + 2] * 5) / 255,
        t = WARP(i, j) * 5 + FINE(i, j) * 1.5 + own * 1.7 + turn,
        u = (((t % PLAY.length) + PLAY.length) % PLAY.length),
        k = u | 0,
        A = PLAY[k],
        B = PLAY[(k + 1) % PLAY.length],
        q = u - k,
        ring = 0.93 + 0.1 * Math.sin((VEIN(i, j) * 26 + FINE(i, j) * 2.4 + turn) * TAU * 0.5),
        glint = Math.pow(cl(Math.sin(t * 1.9 + own * 6)), 6) * 0.2,
        lum = (d[o] * 0.3 + d[o + 1] * 0.55 + d[o + 2] * 0.15) / 255;
      for (let c = 0; c < 3; c++) {
        const iris = lerp(A[c], B[c], q) * (0.34 + lum * 0.74);
        d[o + c] = (lerp(d[o + c], iris, play) * ring + 255 * glint * (0.25 + lum * 0.6)) * 0.99;
      }
    }
  x.putImageData(p, 0, 0);
  return x.c;
}
/** An inlay in two lights: `a` and `b` are the same pieces seen from two sides. */
const inlay = (w, h, px, py, fn, play = 0.55) => {
  const one = (turn) => {
    const x = cv(w, h, { willReadFrequently: true });
    x.translate(px, py);
    fn(x);
    return shell(x, turn, play);
  };
  return { a: one(0), b: one(1.6), px, py };
};
const set = (x, l, a, b, light, alpha = 1, s = 1, skew = 0) => {
  if (alpha <= 0) return;
  x.save();
  x.translate(a, b);
  x.transform(s, 0, skew, s, 0, 0);
  x.globalAlpha = alpha;
  x.drawImage(l.a, -l.px, -l.py);
  x.globalAlpha = alpha * light;
  x.drawImage(l.b, -l.px, -l.py);
  x.restore();
};
/** One cut piece, a hair smaller than its bed, with a thin silver line round it. */
const piece = (x, P, colour, gap = 2.6) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
  x.fillStyle = colour;
  x.fill();
  x.lineJoin = 'round';
  x.globalCompositeOperation = 'destination-out';
  x.lineWidth = gap;
  x.stroke();
  x.globalCompositeOperation = 'source-over';
};
const tone = (r, c, k = 0.12) => mix(c, r() < 0.5 ? '#ffffff' : '#141022', r() * k);
