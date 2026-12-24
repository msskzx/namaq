const LINE = '#16264f';
const trace = (x, P, close = true) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  if (close) x.closePath();
};
const glaze = (x, P, colour, o = {}) => {
  const ys = P.map((p) => p[1]),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys),
    g = x.createLinearGradient(0, y0, 0, y1),
    line = o.line ?? 5;
  g.addColorStop(0, mix(colour, '#fff6df', o.lift ?? 0.24));
  g.addColorStop(0.55, colour);
  g.addColorStop(1, mix(colour, '#0f2350', o.pool ?? 0.24));
  x.save();
  trace(x, P);
  x.fillStyle = g;
  x.fill();
  x.clip();
  x.strokeStyle = mix(colour, '#0f2350', 0.45);
  x.globalAlpha = 0.35;
  x.lineWidth = line * 3.4;
  x.stroke();
  x.restore();
  if (!line) return;
  x.lineJoin = 'round';
  x.lineCap = 'round';
  x.strokeStyle = o.ink || LINE;
  x.lineWidth = line;
  trace(x, P);
  x.stroke();
};
const curve = (a, b, c, d, e, f, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n,
      v = 1 - u;
    return [v * v * a + 2 * u * v * c + u * u * e, v * v * b + 2 * u * v * d + u * u * f];
  });
const line = (x, P, width, colour = LINE) => {
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.strokeStyle = colour;
  x.lineWidth = width;
  trace(x, P, false);
  x.stroke();
};
const leaf = (x, a, b, q, l, w, colour, thin = 3) => {
  const c = Math.cos(q),
    s = Math.sin(q),
    at = (u, v) => [a + c * u - s * v, b + s * u + c * v],
    P = [];
  for (let i = 0; i <= 8; i++) P.push(at((l * i) / 8, -w * Math.sin(Math.PI * Math.pow(i / 8, 0.8))));
  for (let i = 7; i > 0; i--) P.push(at((l * i) / 8, w * Math.sin(Math.PI * Math.pow(i / 8, 0.8))));
  glaze(x, P, colour, { line: thin });
  line(x, [at(l * 0.08, 0), at(l * 0.8, 0)], thin * 0.6);
};
const disc = (x, a, b, R, colour, thin = 4) => {
  glaze(
    x,
    Array.from({ length: 26 }, (_, i) => [a + Math.cos((i / 26) * TAU) * R, b + Math.sin((i / 26) * TAU) * R]),
    colour,
    { line: thin },
  );
  x.fillStyle = 'rgba(255,250,232,.65)';
  x.beginPath();
  x.ellipse(a - R * 0.34, b - R * 0.4, R * 0.2, R * 0.13, -0.6, 0, TAU);
  x.fill();
};
const kiln = (() => {
  const x = cv(W, H),
    r = rng(71),
    S = 270;
  for (let j = -1; j < 8; j++)
    for (let i = 0; i < 4; i++) {
      const a = i * S,
        b = j * S + 120,
        g = x.createLinearGradient(a, b, a + S, b + S),
        v = r();
      g.addColorStop(0, `rgba(255,248,226,${0.1 + v * 0.07})`);
      g.addColorStop(0.4, 'rgba(255,248,226,0)');
      g.addColorStop(1, `rgba(8,18,48,${0.1 + (1 - v) * 0.1})`);
      x.fillStyle = g;
      x.fillRect(a, b, S, S);
      x.strokeStyle = 'rgba(12,20,44,.5)';
      x.lineWidth = 3.4;
      x.strokeRect(a, b, S, S);
      x.strokeStyle = 'rgba(255,246,222,.2)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(a + 4, b + S - 6);
      x.lineTo(a + 4, b + 4);
      x.lineTo(a + S - 6, b + 4);
      x.stroke();
      x.strokeStyle = 'rgba(16,28,60,.13)';
      x.lineWidth = 1;
      for (let k = 0; k < 9; k++) {
        let p = a + r() * S,
          q = b + r() * S;
        x.beginPath();
        x.moveTo(p, q);
        for (let n = 0; n < 5; n++) {
          p = cl(p + (r() - 0.5) * 90, a, a + S);
          q = cl(q + (r() - 0.5) * 90, b, b + S);
          x.lineTo(p, q);
        }
        x.stroke();
      }
    }
  return x.c;
})();
