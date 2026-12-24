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
const triangle = (x, P, colour) => {
  outline(x, P);
  x.fillStyle = x.strokeStyle = colour;
  x.lineWidth = 1.2;
  x.fill();
  x.stroke();
};
const facets = (x, P, cell, tones, seed, { rough = 0.34, shade = () => 0.5, spread = 0.42 } = {}) => {
  const r = rng(seed),
    xs = P.map((p) => p[0]),
    ys = P.map((p) => p[1]),
    x0 = Math.min(...xs) - cell,
    y0 = Math.min(...ys) - cell,
    cols = Math.ceil((Math.max(...xs) - x0) / cell) + 2,
    rows = Math.ceil((Math.max(...ys) - y0) / cell) + 2,
    G = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => [x0 + (i + (j % 2) * 0.5 - 0.5 + (r() - 0.5) * 2 * rough) * cell, y0 + (j + (r() - 0.5) * 2 * rough) * cell])),
    tone = (k) => {
      const at = cl(k) * (tones.length - 1),
        i = Math.min(tones.length - 2, Math.floor(at));
      return mix(tones[i], tones[i + 1], at - i);
    };
  x.save();
  outline(x, P);
  x.clip();
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = G[j][i],
        b = G[j][i + 1],
        c = G[j + 1][i],
        d = G[j + 1][i + 1];
      for (const T of j % 2 ? [[a, b, d], [a, c, d]] : [[a, b, c], [b, c, d]]) {
        const mx = (T[0][0] + T[1][0] + T[2][0]) / 3,
          my = (T[0][1] + T[1][1] + T[2][1]) / 3;
        triangle(x, T, tone(shade(mx, my) + (r() - 0.5) * spread));
      }
    }
  x.restore();
};
const down = (y0, y1) => (a, b) => (b - y0) / (y1 - y0);
const heaven = (tones, seed, foot = 1500) =>
  layerOf((x) =>
    facets(x, [[0, 0], [W, 0], [W, H], [0, H]], 150, tones, seed, { shade: (a, b) => b / foot, spread: 0.13 }),
  );
const crest = (y, amp, seed) => (a) => y + Math.sin(a * 0.0045 + seed) * amp + Math.sin(a * 0.0112 + seed * 2.1) * amp * 0.38;
const ground = (x, top, tones, seed, cell = 90, depth = 460) => {
  const P = [];
  for (let a = -20; a <= W + 20; a += 40) P.push([a, top(a)]);
  facets(x, [...P, [W + 20, H + 20], [-20, H + 20]], cell, tones, seed, { shade: (a, b) => (b - top(a)) / depth, spread: 0.36 });
};
const ball = (cx, cy, rx, ry, seed, sides = 9) => {
  const r = rng(seed);
  return Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * TAU + (r() - 0.5) * 0.3,
      k = 0.9 + r() * 0.18;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
};
const gem = (x, cx, cy, rx, ry, tones, seed, cell = Math.max(16, rx * 0.42)) =>
  facets(x, ball(cx, cy, rx, ry, seed), cell, tones, seed, { shade: (a, b) => 0.5 + ((a - cx) / rx) * 0.28 + ((b - cy) / ry) * 0.42, spread: 0.26 });
