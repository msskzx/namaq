const layerOf = (paint, w = W, h = H, left = 0, top = 0) => {
  const x = cv(w, h);
  x.translate(-left, -top);
  x.lineJoin = x.lineCap = 'round';
  paint(x);
  return placed(x.c, left, top);
};
const trace = (x, P, close) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  if (close) x.closePath();
};
const strip = (x, P, colour, w = 5, { shadow = true, close = false } = {}) => {
  if (shadow) {
    x.save();
    x.translate(w * 0.5, w * 0.8);
    trace(x, P, close);
    x.strokeStyle = 'rgba(20,16,30,0.3)';
    x.lineWidth = w * 1.15;
    x.stroke();
    x.restore();
  }
  trace(x, P, close);
  x.strokeStyle = colour;
  x.lineWidth = w;
  x.stroke();
  x.strokeStyle = mix(colour, '#ffffff', 0.45);
  x.lineWidth = w * 0.32;
  x.stroke();
};
const coil = (x, cx, cy, reach, colour, { w = 5, gap = 2.1, seed = 1, fill = 0.34, off = 0, ground = '#1b1826' } = {}) => {
  const size = Math.max(...Array.from({ length: 12 }, (_, i) => Math.hypot(...reach((i / 12) * TAU)))),
    turns = Math.max(1.5, size / (w * gap)),
    n = Math.ceil(turns * 26),
    start = rng(seed)() * TAU,
    put = (k, a) => {
      const [u, v] = reach(a),
        s = 1 - k;
      return [cx + u * k + off * s * size * 0.6, cy + v * k];
    },
    rim = Array.from({ length: 60 }, (_, i) => put(1, (i / 60) * TAU));
  x.save();
  x.translate(w * 0.9, w * 1.5);
  trace(x, rim, true);
  x.fillStyle = 'rgba(18,14,28,0.26)';
  x.fill();
  x.restore();
  trace(x, rim, true);
  x.fillStyle = mix(colour, ground, fill);
  x.fill();
  strip(x, Array.from({ length: n + 1 }, (_, i) => put(i / n, start + (i / n) * turns * TAU)), colour, w, { shadow: false });
  strip(x, rim, colour, w, { shadow: false, close: true });
};
const round = (r) => (a) => [Math.cos(a) * r, Math.sin(a) * r];
const turned = (reach, q) => (a) => {
  const [u, v] = reach(a);
  return [u * Math.cos(q) - v * Math.sin(q), u * Math.sin(q) + v * Math.cos(q)];
};
const eye = (long, wide) => (a) => [Math.cos(a) * long, Math.sin(a) * Math.abs(Math.sin(a)) ** 0.7 * wide];
const tear = (long, wide) => (a) => [Math.cos(a) * long, Math.sin(a) * wide * Math.pow((1 - Math.cos(a)) / 2, 0.55)];
const petal = (x, cx, cy, long, wide, angle, colour, options) => coil(x, cx + (Math.cos(angle) * long) / 2, cy + (Math.sin(angle) * long) / 2, turned(eye(long / 2, wide / 2), angle), colour, options);
const curl = (x, cx, cy, r, angle, way, colour, w = 5, turns = 1.6) =>
  strip(
    x,
    Array.from({ length: 60 }, (_, i) => {
      const k = i / 59,
        a = angle + way * k * turns * TAU,
        s = r * (1 - k * 0.82);
      return [cx + Math.cos(a) * s, cy + Math.sin(a) * s];
    }),
    colour,
    w,
  );
const card = (stops, seed) =>
  layerOf((x) => {
    const g = x.createLinearGradient(0, 0, 0, H),
      r = rng(seed);
    stops.forEach(([p, c]) => g.addColorStop(p, c));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    for (let i = 0; i < 26000; i++) {
      x.globalAlpha = 0.02 + r() * 0.05;
      x.fillStyle = r() < 0.5 ? '#ffffff' : '#1a1420';
      x.fillRect(r() * W, r() * H, 1 + r() * 7, 1 + r() * 1.4);
    }
    x.globalAlpha = 1;
  });
const rise = (y, amp, seed) => (a) => y + Math.sin(a * 0.0043 + seed) * amp + Math.sin(a * 0.0107 + seed * 2.2) * amp * 0.35;
const hill = (x, top, colour, w = 9) => {
  const P = [];
  for (let a = -30; a <= W + 30; a += 10) P.push([a, top(a)]);
  x.fillStyle = 'rgba(18,14,28,0.24)';
  trace(x, [...P.map(([a, b]) => [a, b - 9]), [W + 30, H + 30], [-30, H + 30]], true);
  x.fill();
  x.fillStyle = colour;
  trace(x, [...P, [W + 30, H + 30], [-30, H + 30]], true);
  x.fill();
  strip(x, P, mix(colour, '#ffffff', 0.18), w, { shadow: false });
};
