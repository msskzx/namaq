const BOARD = '#100e16';
const scratches = (x, P, o) => {
  const r = rng((o.sd ?? 1) * 91),
    xs = P.map((p) => p[0]),
    ys = P.map((p) => p[1]),
    a0 = Math.min(...xs),
    a1 = Math.max(...xs),
    b0 = Math.min(...ys),
    b1 = Math.max(...ys),
    q = o.dir ?? 0,
    ca = Math.cos(q),
    sa = Math.sin(q),
    mx = (a0 + a1) / 2,
    my = (b0 + b1) / 2,
    R = Math.hypot(a1 - a0, b1 - b0) / 2 + 20,
    long = o.long ?? 70,
    gap = (o.gap ?? 9) * 0.62;
  x.save();
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
  if (o.board !== false) {
    x.fillStyle = o.board || BOARD;
    x.fill();
  }
  x.clip();
  x.lineCap = 'round';
  for (let v = -R; v < R; v += gap)
    for (let u = -R; u < R; u += long * 0.8) {
      const a = mx + ca * u - sa * v + (r() - 0.5) * long * 0.7,
        b = my + sa * u + ca * v + (r() - 0.5) * gap * 0.8;
      if (a < a0 - long || a > a1 + long || b < b0 - long || b > b1 + long) continue;
      const tone = o.tone ? cl(o.tone(a, b) * 1.35 + 0.05) : 1;
      if (r() > tone * 1.15) continue;
      const l = long * (0.35 + r() * 0.75) * (0.4 + tone * 0.6),
        bend = (r() - 0.5) * l * (o.bend ?? 0.1);
      x.strokeStyle = typeof o.colour === 'function' ? o.colour(a, b, r()) : o.colour;
      x.globalAlpha = 0.5 + r() * 0.5;
      x.lineWidth = (o.width ?? 2.2) * 1.45 * (0.45 + r() * 0.8) * (0.5 + tone * 0.5);
      x.beginPath();
      x.moveTo(a - (ca * l) / 2, b - (sa * l) / 2);
      x.quadraticCurveTo(a - sa * bend, b + ca * bend, a + (ca * l) / 2, b + (sa * l) / 2);
      x.stroke();
    }
  x.restore();
};
const scratchedEdge = (x, P, colour, sd = 1, width = 4) => {
  const r = rng(sd * 57);
  x.lineCap = 'round';
  x.strokeStyle = colour;
  for (let i = 1; i < P.length; i++) {
    const [a, b] = P[i - 1],
      [c, d] = P[i];
    for (let k = 0; k < 2; k++) {
      x.globalAlpha = 0.6 + r() * 0.4;
      x.lineWidth = width * (0.4 + r() * 0.8);
      x.beginPath();
      x.moveTo(a + (r() - 0.5) * 4, b + (r() - 0.5) * 4);
      x.lineTo(c + (r() - 0.5) * 4, d + (r() - 0.5) * 4);
      x.stroke();
    }
  }
  x.globalAlpha = 1;
};
