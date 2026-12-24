const INK = '#3a2418';
const placedSheet = (paint, w = W, h = H, left = 0, top = 0) => {
  const x = cv(w, h);
  x.translate(-left, -top);
  x.lineJoin = x.lineCap = 'round';
  paint(x);
  return placed(x.c, left, top);
};
const trace = (x, P, closed) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  if (closed) x.closePath();
};
const penned = (x, P, width = 3, colour = INK, seed = 1) => {
  const r = rng(seed);
  x.strokeStyle = colour;
  for (let i = 1; i < P.length; i++) {
    x.lineWidth = width * (0.7 + 0.5 * Math.abs(Math.sin(i * 0.23 + seed)) + r() * 0.15);
    x.beginPath();
    x.moveTo(P[i - 1][0], P[i - 1][1]);
    x.lineTo(P[i][0], P[i][1]);
    x.stroke();
  }
};
const painted = (x, P, colour, { width = 3, line = INK, worn = 0.12, seed = 1 } = {}) => {
  const xs = P.map((p) => p[0]),
    ys = P.map((p) => p[1]),
    a = Math.min(...xs),
    b = Math.min(...ys),
    w = Math.max(...xs) - a,
    h = Math.max(...ys) - b,
    r = rng(seed * 31);
  x.save();
  trace(x, P, true);
  x.fillStyle = colour;
  x.fill();
  x.clip();
  for (let i = 0; i < Math.min(500, (w * h) / 700); i++) {
    x.globalAlpha = worn * r();
    x.fillStyle = r() < 0.5 ? '#fff4d8' : '#4a2a1a';
    x.beginPath();
    x.ellipse(a + r() * w, b + r() * h, 6 + r() * 26, 4 + r() * 12, r() * 3, 0, TAU);
    x.fill();
  }
  x.restore();
  if (width) penned(x, [...P, P[0]], width, line, seed);
};
const parchment = (tint, seed) =>
  placedSheet((x) => {
    x.fillStyle = tint;
    x.fillRect(0, 0, W, H);
    const r = rng(seed);
    for (let i = 0; i < 260; i++) {
      const a = r() * W,
        b = r() * H,
        s = 60 + r() * 260,
        g = x.createRadialGradient(a, b, 0, a, b, s),
        c = r() < 0.55 ? '255,250,230' : '150,100,50';
      g.addColorStop(0, `rgba(${c},${0.015 + r() * 0.03})`);
      g.addColorStop(1, `rgba(${c},0)`);
      x.fillStyle = g;
      x.fillRect(a - s, b - s, 2 * s, 2 * s);
    }
    for (let i = 0; i < 2600; i++) {
      x.globalAlpha = 0.05 + r() * 0.13;
      x.strokeStyle = r() < 0.5 ? '#8a5c30' : '#fffaf0';
      x.lineWidth = 0.8 + r();
      const a = r() * W,
        b = r() * H,
        q = r() * 3;
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(a + Math.cos(q) * 14, b + Math.sin(q) * 14);
      x.stroke();
    }
    x.globalAlpha = 1;
  });
const almond = (a, b, l, w, q) => {
  const P = [];
  for (let i = 0; i <= 8; i++) P.push([(i / 8) * l, -Math.sin((i / 8) * Math.PI) * w * (1.25 - (i / 8) * 0.5)]);
  for (let i = 7; i > 0; i--) P.push([(i / 8) * l, Math.sin((i / 8) * Math.PI) * w * (1.25 - (i / 8) * 0.5)]);
  return P.map(([u, v]) => [a + u * Math.cos(q) - v * Math.sin(q), b + u * Math.sin(q) + v * Math.cos(q)]);
};
const lobedHill = (x, x0, x1, base, top, colours, seed) => {
  const r = rng(seed);
  for (let row = 0; row < colours.length; row++) {
    const k = row / colours.length,
      P = [];
    const n = 7 - row;
    for (let i = 0; i < n; i++) {
      const c = lerp(x0, x1, (i + 0.5) / n),
        rad = ((x1 - x0) / n) * 0.62,
        arch = Math.sin((Math.PI * (i + 0.5)) / n);
      const y = lerp(base, top, (0.25 + 0.75 * arch) * (1 - k * 0.72)) + (r() - 0.5) * 24;
      for (let t = 0; t <= 14; t++) P.push([c - Math.cos((t / 14) * Math.PI) * rad, y - Math.sin((t / 14) * Math.PI) * rad * 0.8]);
    }
    painted(x, [[x0 - 20, base + 30], ...P, [x1 + 20, base + 30]], colours[row], { width: 3.4, seed: seed + row });
    penned(x, P.map(([a, b]) => [a, b + 13]), 1.6, 'rgba(255,240,210,.65)', seed + row + 7);
  }
};
