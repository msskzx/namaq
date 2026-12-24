let COAT = 1;
const outline = (x, P) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
};
const strokeOf = (x, a, b, q, length, width, colour, alpha) => {
  x.globalAlpha = alpha;
  x.strokeStyle = colour;
  x.lineWidth = width;
  x.beginPath();
  x.moveTo(a - (Math.cos(q) * length) / 2, b - (Math.sin(q) * length) / 2);
  x.lineTo(a + (Math.cos(q) * length) / 2, b + (Math.sin(q) * length) / 2);
  x.stroke();
  x.globalAlpha = 1;
};
function coat(P, colour, o = {}) {
  const r = rng(COAT++ * 211),
    xs = P.map((p) => p[0]),
    ys = P.map((p) => p[1]),
    x0 = Math.floor(Math.min(...xs) - 30),
    y0 = Math.floor(Math.min(...ys) - 30),
    w = Math.ceil(Math.max(...xs) + 30 - x0),
    h = Math.ceil(Math.max(...ys) + 30 - y0),
    x = cv(w, h),
    light = o.light || mix(colour, '#fff3d6', 0.3),
    dark = o.dark || mix(colour, '#1a1f3c', 0.3),
    dir = o.dir ?? 0;
  x.translate(-x0, -y0);
  x.lineCap = 'butt';
  const Q = P.flatMap((p, i) => {
    const q = P[(i + 1) % P.length],
      n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 16));
    return Array.from({ length: n }, (_, k) => [lerp(p[0], q[0], k / n) + (r() - 0.5) * 5, lerp(p[1], q[1], k / n) + (r() - 0.5) * 5]);
  });
  outline(x, Q);
  if (o.fade) {
    const g = x.createLinearGradient(0, y0, 0, y0 + h);
    o.fade.forEach((c, i) => g.addColorStop(i / (o.fade.length - 1), c));
    x.fillStyle = g;
  } else x.fillStyle = colour;
  x.fill();
  x.globalCompositeOperation = 'source-atop';
  const n = Math.min(5200, ((w * h) / 620) * (o.dense ?? 1));
  for (let i = 0; i < n; i++) {
    const b = y0 + r() * h,
      up = (b - y0) / h,
      warm = r() > (o.lit === undefined ? 0.5 : lerp(o.lit, 1 - o.lit, up));
    strokeOf(
      x,
      x0 + r() * w,
      b,
      dir + (r() - 0.5) * 0.35,
      (o.long ?? 90) * (0.4 + r()),
      2 + r() * (o.wide ?? 11),
      warm ? light : dark,
      (o.tone ?? 0.16) * (0.4 + r()),
    );
  }
  return { c: x.c, x: x0, y: y0, w, h };
}
const dab = (x, p, dx = 0, dy = 0, alpha = 1) => {
  if (alpha <= 0) return;
  x.globalAlpha = alpha;
  x.drawImage(p.c, p.x + dx, p.y + dy);
  x.globalAlpha = 1;
};
const dabs = (a, b, rx, ry, C, n, size, sd) => {
  const r = rng(sd * 53),
    x = cv(rx * 2 + 120, ry * 2 + 120);
  x.translate(rx + 60, ry + 60);
  x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const q = r() * TAU,
      m = Math.sqrt(r()),
      u = Math.cos(q) * rx * m,
      v = Math.sin(q) * ry * m,
      up = cl(0.5 - v / ry / 2 + (r() - 0.5) * 0.5),
      k = Math.min(C.length - 1, Math.floor((up * 0.55 + (i / n) * 0.45) * C.length));
    strokeOf(x, u, v, r() * TAU, size * (0.5 + r() * 0.7), size * (0.5 + r() * 0.4), C[k], 0.95);
  }
  return { c: x.c, x: a - rx - 60, y: b - ry - 60, w: rx * 2 + 120, h: ry * 2 + 120 };
};
