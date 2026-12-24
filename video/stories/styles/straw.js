const SEAM = '#1a120d';
const LIGHT_FROM = -0.7;
const layerOf = (paint, w = W, h = H, left = 0, top = 0) => {
  const x = cv(w, h);
  x.translate(-left, -top);
  x.lineJoin = x.lineCap = 'round';
  paint(x);
  return placed(x.c, left, top);
};
const outline = (x, P) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.closePath();
};
const straws = (x, P, angle, [dark, body, light], seed, { width = 11, seam = 2.4 } = {}) => {
  const r = rng(seed),
    xs = P.map((p) => p[0]),
    ys = P.map((p) => p[1]),
    cx = (Math.min(...xs) + Math.max(...xs)) / 2,
    cy = (Math.min(...ys) + Math.max(...ys)) / 2,
    reach = Math.hypot(Math.max(...xs) - cx, Math.max(...ys) - cy) + width * 2,
    sheen = 0.5 + 0.5 * Math.cos(2 * (angle - LIGHT_FROM));
  x.save();
  outline(x, P);
  x.clip();
  x.translate(cx, cy);
  x.rotate(angle);
  for (let v = -reach; v < reach; ) {
    const w = width * (0.75 + r() * 0.5),
      k = cl(sheen * 0.62 + r() * 0.36),
      tone = k < 0.5 ? mix(dark, body, k * 2) : mix(body, light, k * 2 - 1),
      g = x.createLinearGradient(0, v, 0, v + w);
    g.addColorStop(0, mix(tone, dark, 0.35));
    g.addColorStop(0.35, mix(tone, light, 0.16));
    g.addColorStop(1, mix(tone, dark, 0.22));
    x.fillStyle = g;
    x.fillRect(-reach, v, reach * 2, w + 0.6);
    x.globalAlpha = 0.16;
    for (let i = 0; i < 3; i++) {
      const at = v + r() * w,
        from = -reach + r() * reach * 1.6;
      x.fillStyle = r() < 0.5 ? light : dark;
      x.fillRect(from, at, reach * (0.2 + r() * 0.5), 0.9);
    }
    x.globalAlpha = 1;
    v += w;
  }
  x.restore();
  if (!seam) return;
  outline(x, P);
  x.strokeStyle = SEAM;
  x.lineWidth = seam;
  x.stroke();
};
const fan = (x, cx, cy, from, to, count, radius, colours, seed, options) => {
  for (let i = 0; i < count; i++) {
    const a = lerp(from, to, i / count),
      b = lerp(from, to, (i + 1) / count);
    straws(
      x,
      [
        [cx, cy],
        [cx + Math.cos(a) * radius, cy + Math.sin(a) * radius],
        [cx + Math.cos(b) * radius, cy + Math.sin(b) * radius],
      ],
      (a + b) / 2 + (i % 2 ? 0.5 : -0.5) * (b - a),
      colours[i % colours.length],
      seed + i,
      options,
    );
  }
};
const GOLD = ['#8a5a1f', '#d69a3c', '#ffe3a0'],
  AMBER = ['#6d3a18', '#b86c2a', '#f0b765'],
  LEAF = ['#243d22', '#5b7f3a', '#b9cf7a'];
function grain(x, cx, cy, length, angle, seed, wide = 0.4, tones = [GOLD, AMBER]) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    put = (along, across) => [cx + c * along * length - s * across * length, cy + s * along * length + c * across * length],
    edge = (side) => Array.from({ length: 15 }, (_, i) => put(i / 14 - 0.5, side * wide * 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(i / 14, 0.86)), 0.72)));
  const w = Math.max(2.2, length * 0.05),
    seam = Math.max(1.1, Math.min(3, length * 0.018));
  straws(x, edge(-1), angle + 0.2, tones[0], seed, { width: w, seam });
  straws(x, edge(1), angle - 0.3, tones[1], seed + 1, { width: w, seam });
}
const EAR_ROWS = 20,
  EAR_ACROSS = [-1, 1, -0.5, 0.5, 0];
function ear(x, cx, cy, length, angle, seed, { rows = [0, EAR_ROWS], awns = true, kernels = true } = {}) {
  const r = rng(seed),
    c = Math.cos(angle),
    s = Math.sin(angle),
    put = (along, across) => [cx + c * along - s * across, cy + s * along + c * across],
    half = (t) => length * 0.12 * Math.pow(Math.sin(Math.PI * (0.16 + 0.72 * t)), 0.7),
    size = (length / EAR_ROWS) * 2.5;
  if (awns)
    for (let i = 0; i < 44; i++) {
      const t = 0.1 + (0.9 * i) / 43,
        side = i % 2 ? 1 : -1,
        [a, b] = put(t * length, side * half(t) * 0.6),
        q = angle + side * (0.36 - 0.24 * t) + (r() - 0.5) * 0.06,
        l = length * (0.4 + r() * 0.12);
      x.strokeStyle = mix(GOLD[1], GOLD[2], r() * 0.8);
      x.lineWidth = Math.max(1.2, length * 0.004);
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(a + Math.cos(q) * l, b + Math.sin(q) * l);
      x.stroke();
    }
  if (!kernels) return;
  for (let row = rows[1] - 1; row >= rows[0]; row--)
    for (const u of EAR_ACROSS) {
      const t = (row + (Math.abs(u) === 0.5 ? 0.5 : 0)) / EAR_ROWS,
        [a, b] = put((t + 0.03) * length, u * half(t));
      grain(x, a, b, size * (1 - t * 0.2), angle + u * (0.5 - t * 0.2), seed + row * 11 + u * 8 + 60, 0.42);
    }
}
function blade(x, cx, cy, length, angle, droop, width, seed, tones = LEAF) {
  const at = (t) => [cx + Math.cos(angle) * length * t, cy + Math.sin(angle) * length * t + droop * t * t],
    L = [],
    M = [],
    R = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18,
      [a, b] = at(t),
      [a2, b2] = at(t + 0.01),
      q = Math.atan2(b2 - b, a2 - a),
      w = width * Math.pow(Math.sin(Math.PI * (0.2 + 0.8 * t)), 0.8) * 0.5;
    L.push([a + Math.sin(q) * w, b - Math.cos(q) * w]);
    M.push([a, b]);
    R.push([a - Math.sin(q) * w, b + Math.cos(q) * w]);
  }
  const back = [...M].reverse(),
    along = Math.atan2(at(1)[1] - cy, at(1)[0] - cx);
  straws(x, [...L, ...back], along + 0.15, tones, seed, { width: 6, seam: 1.8 });
  straws(x, [...R, ...back], along - 0.35, tones, seed + 1, { width: 6, seam: 1.8 });
}
