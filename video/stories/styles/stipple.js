const speck = (x, colour, n, size, seed, chance, box = [0, 0, W, H]) => {
  const r = rng(seed);
  x.save();
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = colour;
  for (let i = 0; i < n; i++) {
    const a = box[0] + r() * box[2],
      b = box[1] + r() * box[3],
      s = size * (0.6 + r() * 0.8);
    if (r() < chance(a, b)) x.fillRect(a, b, s, s);
  }
  x.restore();
};
const fillPath = (x, P, colour) => {
  x.fillStyle = colour;
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
  x.fill();
};
const sheet = (paint, w = W, h = H, left = 0, top = 0) => {
  const x = cv(w, h);
  x.translate(-left, -top);
  paint(x);
  return placed(x.c, left, top);
};
const dottedSky = (stops, seed) =>
  sheet((x) => {
    const g = x.createLinearGradient(0, 0, 0, 1560);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    const n = stops.length - 1;
    stops.slice(0, -1).forEach((c, i) => {
      const y0 = (i / n) * 1560,
        y1 = ((i + 1) / n) * 1560;
      speck(x, c, 60000, 1.8, seed + i, (a, b) => 0.75 * (1 - (b - y0) / (y1 - y0)), [0, y0, W, y1 - y0]);
      speck(x, stops[i + 1], 60000, 1.8, seed + 40 + i, (a, b) => 0.75 * ((b - y0) / (y1 - y0)), [0, y0, W, y1 - y0]);
    });
  });
const swell = (y, amp, seed) => (a) => y + Math.sin(a * 0.0042 + seed) * amp + Math.sin(a * 0.0113 + seed * 2.3) * amp * 0.34;
const dune = (x, top, colour, dark, light, seed, depth = 300) => {
  const P = [];
  for (let a = -10; a <= W + 10; a += 10) P.push([a, top(a)]);
  const y0 = Math.min(...P.map((p) => p[1]));
  const own = cv(W, H);
  fillPath(own, [...P, [W + 10, H], [-10, H]], colour);
  const box = [0, y0, W, H - y0];
  speck(own, light, 90000, 2, seed, (a, b) => 0.85 * Math.exp(-(b - top(a)) / (depth * 0.22)), box);
  speck(own, dark, 130000, 2, seed + 1, (a, b) => 0.7 * cl((b - top(a)) / depth) * (0.55 + 0.45 * Math.sin(a * 0.006 + seed)), box);
  x.drawImage(own.c, 0, 0);
};
