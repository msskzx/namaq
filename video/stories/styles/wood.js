let PIECE = 1;
const outline = (x, P) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
};
function veneer(x, P, colour, o = {}) {
  const r = rng(PIECE++ * 131),
    xs = P.map((p) => p[0]),
    ys = P.map((p) => p[1]),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys),
    dir = o.dir ?? 0,
    light = o.light || mix(colour, '#ffe9c4', 0.35),
    dark = o.dark || mix(colour, '#1a0f0a', 0.4),
    long = o.long ?? 34,
    dx = Math.cos(dir),
    dy = Math.sin(dir);
  x.save();
  outline(x, P);
  if (o.fade) {
    const g = x.createLinearGradient(0, y0, 0, y1);
    o.fade.forEach((c, i) => g.addColorStop(i / (o.fade.length - 1), c));
    x.fillStyle = g;
  } else x.fillStyle = colour;
  x.fill();
  x.clip();
  x.lineCap = 'round';
  const n = Math.min(9000, ((x1 - x0) * (y1 - y0)) / 190);
  for (let i = 0; i < n; i++) {
    const a = x0 + r() * (x1 - x0),
      b = y0 + r() * (y1 - y0),
      l = long * (0.4 + r());
    x.globalAlpha = (o.tone ?? 0.3) * (0.3 + r() * 0.8);
    x.strokeStyle = r() < 0.5 ? light : dark;
    x.lineWidth = 0.8 + r() * 2;
    x.beginPath();
    x.moveTo(a - dx * l, b - dy * l);
    x.lineTo(a + dx * l, b + dy * l);
    x.stroke();
  }
  x.globalAlpha = 1;
  x.restore();
  outline(x, P);
  x.lineJoin = 'round';
  x.strokeStyle = o.joint || 'rgba(24,14,10,.55)';
  x.lineWidth = o.edge ?? 2.5;
  x.stroke();
}
const panel = (x0, y0, w, h, paint) => {
  const x = cv(w, h);
  x.translate(-x0, -y0);
  paint(x);
  return { c: x.c, x: x0, y: y0, w, h };
};
const place = (x, p, dx = 0, dy = 0, alpha = 1) => {
  if (alpha <= 0) return;
  x.globalAlpha = alpha;
  x.drawImage(p.c, p.x + dx, p.y + dy);
  x.globalAlpha = 1;
};
