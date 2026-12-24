const GOLD = '#e3b65c';
const path = (x, P, close = true) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  if (close) x.closePath();
};
const wash = (x, P, top, bottom, o = {}) => {
  const ys = P.map((p) => p[1]),
    xs = P.map((p) => p[0]),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    g = x.createLinearGradient(0, y0, 0, y1),
    r = rng((x0 * 7 + y0 * 13) | 0);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  x.save();
  path(x, P);
  x.fillStyle = g;
  x.fill();
  x.clip();
  const n = Math.min(260, ((x1 - x0) * (y1 - y0)) / 2600);
  for (let i = 0; i < n; i++) {
    const a = x0 + r() * (x1 - x0),
      b = y0 + r() * (y1 - y0),
      R = 14 + r() * 60,
      s = x.createRadialGradient(a, b, 0, a, b, R);
    s.addColorStop(0, r() < 0.5 ? 'rgba(6,10,34,.12)' : 'rgba(150,170,230,.06)');
    s.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = s;
    x.fillRect(a - R, b - R, R * 2, R * 2);
  }
  x.restore();
  if (o.gold !== 0) gilt(x, P, o.gold ?? 3, o.close ?? true);
};
const gilt = (x, P, width = 3, close = false, alpha = 1) => {
  x.lineJoin = 'round';
  x.lineCap = 'round';
  x.globalAlpha = alpha;
  x.strokeStyle = '#7d5a26';
  x.lineWidth = width + 1.4;
  path(x, P, close);
  x.stroke();
  x.strokeStyle = GOLD;
  x.lineWidth = width;
  x.stroke();
  x.strokeStyle = 'rgba(255,240,200,.55)';
  x.lineWidth = width * 0.35;
  x.stroke();
  x.globalAlpha = 1;
};
const bend = (a, b, c, d, e, f, n = 16) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n,
      v = 1 - u;
    return [v * v * a + 2 * u * v * c + u * u * e, v * v * b + 2 * u * v * d + u * u * f];
  });
