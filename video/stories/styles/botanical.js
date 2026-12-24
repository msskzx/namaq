const INKED = '#33291f';
const PLATE = (() => {
  const x = cv(W, H, { willReadFrequently: true }),
    g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#f6eedb');
  g.addColorStop(0.55, '#f1e6cd');
  g.addColorStop(1, '#e8d9ba');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const p = x.getImageData(0, 0, W, H),
    r = rng(77);
  for (let i = 0; i < p.data.length; i += 4) {
    const a = (i / 4) % W,
      b = (i / 4 / W) | 0,
      v = noise(a * 0.7, b * 0.7, 3) * 3 + noise(a * 5, b * 5, 9) * 1.6 + (r() - 0.5) * 7;
    for (let k = 0; k < 3; k++) p.data[i + k] += v;
  }
  x.putImageData(p, 0, 0);
  for (let i = 0; i < 520; i++) {
    x.globalAlpha = 0.06 + r() * 0.07;
    x.strokeStyle = r() < 0.5 ? '#8c6d43' : '#fffaf0';
    const a = r() * W,
      b = r() * H,
      q = r() * TAU,
      l = 8 + r() * 26;
    x.beginPath();
    x.moveTo(a, b);
    x.quadraticCurveTo(a + Math.cos(q) * l, b + Math.sin(q) * l, a + Math.cos(q + 0.7) * l * 1.6, b + Math.sin(q + 0.7) * l * 1.6);
    x.stroke();
  }
  return x.c;
})();
const LIT = [-0.46, -0.6, 0.65];
const ramp = (C, t) => {
  const u = cl(t) * (C.length - 1),
    i = Math.min(C.length - 2, u | 0);
  return C[i].map((v, k) => lerp(v, C[i + 1][k], u - i));
};
/** Shades a height field like an engraving: washes from `colours`, dark to light, under ink lines that thicken in the shadow. */
function solid(w, h, { height, inside = height, colours, lines, paint, gap = 7, ink = 0.8, seed = 1 }) {
  const Q = 2,
    x = cv(w * Q, h * Q),
    p = x.createImageData(w * Q, h * Q),
    C = colours.map(hex),
    I = hex(INKED),
    r = rng(seed);
  for (let j = 0; j < h * Q; j++)
    for (let i = 0; i < w * Q; i++) {
      const a = i / Q,
        b = j / Q,
        rim = inside(a, b);
      if (rim <= -1) continue;
      const z = height(a, b);
      const dx = height(a + 1, b) - z,
        dy = height(a, b + 1) - z,
        n = 1 / Math.hypot(dx, dy, 1),
        light = cl((-dx * LIT[0] - dy * LIT[1] + LIT[2]) * n),
        o = (j * w * Q + i) * 4,
        wash = light + noise(a * 3 + seed * 50, b * 3, seed) * 0.07 + (r() - 0.5) * 0.05;
      let c = ramp(C, wash);
      if (paint) c = paint(a, b, c, light) || c;
      const stripe = Math.abs((((lines(a, b, z) / gap) % 1) + 1) % 1 - 0.5) * 2,
        weight = cl(0.72 - light * 0.95) * 0.95,
        line = cl((weight - stripe) * gap * 0.6 + 0.2) * (weight > 0.02 ? ink : 0);
      const edge = cl(1.6 - rim * 0.9) * 0.8,
        k = Math.max(line, edge);
      p.data[o] = lerp(c[0], I[0], k);
      p.data[o + 1] = lerp(c[1], I[1], k);
      p.data[o + 2] = lerp(c[2], I[2], k);
      p.data[o + 3] = 255 * cl(rim + 1);
    }
  x.putImageData(p, 0, 0);
  const s = cv(w, h);
  s.imageSmoothingQuality = 'high';
  s.drawImage(x.c, 0, 0, w, h);
  return s.c;
}
/** Knobs scattered over a skin, each `size` wide. */
const knobs = (w, h, size, tall, seed) => {
  const r = rng(seed),
    grid = new Map(),
    n = Math.round((w * h) / (size * size * 0.55));
  for (let i = 0; i < n; i++) {
    const a = (r() - 0.5) * w,
      b = (r() - 0.5) * h,
      key = `${Math.floor(a / size)},${Math.floor(b / size)}`;
    grid.set(key, [...(grid.get(key) || []), [a, b, 0.5 + r() * 0.7]]);
  }
  return (x, y) => {
    let z = 0;
    const i = Math.floor(x / size),
      j = Math.floor(y / size);
    for (let p = i - 1; p <= i + 1; p++)
      for (let q = j - 1; q <= j + 1; q++)
        for (const [a, b, s] of grid.get(`${p},${q}`) || []) {
          const d = ((x - a) ** 2 + (y - b) ** 2) / (size * size * 0.8);
          if (d < 1) z = Math.max(z, (1 - d) * (1 - d) * tall * s);
        }
    return z;
  };
};
const curve = (P, n = 24) => {
  const R = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[i],
      c = P[i + 1],
      d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n,
        t2 = t * t,
        t3 = t2 * t;
      R.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
    }
  }
  R.push(P.at(-1));
  return R;
};
const inkLine = (x, P, from, to = from, alpha = 0.85, colour = INKED) => {
  x.strokeStyle = colour;
  x.lineCap = 'round';
  x.globalAlpha = alpha;
  for (let i = 1; i < P.length; i++) {
    x.lineWidth = lerp(from, to, i / P.length);
    x.beginPath();
    x.moveTo(...P[i - 1]);
    x.lineTo(...P[i]);
    x.stroke();
  }
  x.globalAlpha = 1;
};
/** A stem: a coloured body with an ink edge and short lines on its shaded side. */
const stem = (x, P, from, to, light, dark) => {
  const L = curve(P);
  inkLine(x, L, from + 4, to + 3, 1);
  inkLine(x, L, from, to, 1, dark);
  inkLine(x, L.map(([a, b]) => [a - from * 0.12, b - from * 0.12]), from * 0.6, to * 0.6, 1, light);
  for (let i = 4; i < L.length - 1; i += 3) {
    const [a, b] = L[i],
      q = Math.atan2(L[i + 1][1] - b, L[i + 1][0] - a),
      w = lerp(from, to, i / L.length) / 2;
    inkLine(x, [[a - Math.sin(q) * w * -1, b + Math.cos(q) * w], [a, b + Math.cos(q) * w * 0.2]], 1.3, 0.5, 0.55);
  }
};
/** A leaf growing from the middle of its left edge towards +x; `lobes` cuts its edge. */
function leaf(length, width, colours, o = {}) {
  const w = Math.ceil(length + 20),
    h = Math.ceil(width + 40),
    m = h / 2,
    bow = o.bow ?? 0,
    half = (u) => (width / 2) * Math.pow(Math.sin(Math.PI * Math.pow(cl(u), o.belly ?? 0.8)), o.point ?? 0.85) * (o.lobes ? 0.5 + 0.5 * Math.abs(Math.cos(u * Math.PI * o.lobes)) : 1 + (o.teeth ? 0.05 * Math.sin(u * o.teeth) : 0)),
    mid = (u) => m + bow * Math.sin(u * Math.PI);
  const c = solid(w, h, {
    inside: (a, b) => {
      const u = (a - 10) / length;
      return u <= 0 || u >= 1 ? -2 : half(u) - Math.abs(b - mid(u));
    },
    height(a, b) {
      const u = (a - 10) / length,
        v = b - mid(u);
      const rib = 0.5 + 0.5 * Math.cos(((a - Math.abs(v) * (o.slant ?? 0.9)) / (length / (o.ribs ?? 9))) * TAU);
      return Math.sqrt(Math.abs(v)) * (v < 0 ? 2.2 : 3.4) + rib * width * 0.024;
    },
    lines: (a, b) => a - Math.abs(b - mid((a - 10) / length)) * (o.slant ?? 0.9),
    colours,
    gap: o.gap ?? 6,
    ink: 0.6,
    seed: o.seed ?? 1,
  });
  const x = c.getContext('2d'),
    rib = Array.from({ length: 30 }, (_, i) => [10 + (i / 29) * length, mid(i / 29)]);
  inkLine(x, rib, 3.4, 1, 0.8, mix(colours.at(-1), '#fffbe8', 0.35));
  inkLine(x, rib.map(([a, b]) => [a, b + 2]), 1.6, 0.6, 0.8);
  return { c, px: 10, py: m };
}
const stamp = (x, l, a, b, turn = 0, sx = 1, sy = sx, alpha = 1) => {
  if (alpha <= 0 || sx === 0) return;
  x.save();
  x.globalAlpha *= alpha;
  x.translate(a, b);
  x.rotate(turn);
  x.scale(sx, sy);
  x.drawImage(l.c, -l.px, -l.py);
  x.restore();
};
