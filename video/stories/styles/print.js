const KEY = '#17294a';
const layerOf = (paint, w = W, h = H, left = 0, top = 0) => {
  const x = cv(w, h);
  x.translate(-left, -top);
  x.lineJoin = x.lineCap = 'round';
  paint(x);
  return placed(x.c, left, top);
};
const washi = (x, seed, box = [0, 0, W, H]) => {
  const r = rng(seed);
  x.save();
  x.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 15000; i++) {
    x.globalAlpha = 0.03 + r() * 0.08;
    x.fillStyle = r() < 0.6 ? '#fff6e0' : '#10203c';
    x.fillRect(box[0] + r() * box[2], box[1] + r() * box[3], 1 + r() * 5, 1 + r() * 1.6);
  }
  x.restore();
};
const bokashi = (stops, seed) =>
  layerOf((x) => {
    const g = x.createLinearGradient(0, 0, 0, H);
    stops.forEach(([p, c]) => g.addColorStop(p, c));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    washi(x, seed);
  });
const land = (x, top, colours, { line = 3.4, seed = 1, foot = H + 20, fade = 260 } = {}) => {
  const P = [];
  for (let a = -20; a <= W + 20; a += 8) P.push([a, top(a)]);
  const y0 = Math.min(...P.map((p) => p[1])),
    g = x.createLinearGradient(0, y0, 0, y0 + fade);
  colours.forEach((c, i) => g.addColorStop(i / (colours.length - 1), c));
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.lineTo(W + 20, foot);
  x.lineTo(-20, foot);
  x.closePath();
  x.fillStyle = g;
  x.fill();
  if (!line) return;
  x.strokeStyle = KEY;
  x.lineWidth = line;
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.stroke();
};
const wavy = (y, amp, seed, long = 1) => (a) => y + Math.sin((a * 0.0046) / long + seed) * amp + Math.sin((a * 0.0121) / long + seed * 2.1) * amp * 0.35;
function cloud(cx, base, w, h, [light, body, dark], seed, rows = 3) {
  const pad = 70,
    left = Math.floor(cx - w / 2 - pad),
    top = Math.floor(base - h - pad);
  return layerOf(
    (x) => {
      const r = rng(seed);
      for (let j = 0; j < rows; j++) {
        const k = j / (rows - 1 || 1),
          wide = (w / 2) * (1 - k * 0.1),
          n = Math.max(4, Math.round((w / h) * (2 + j * 0.5))),
          own = [];
        const lump = r() * 6;
        for (let i = 0; i < n; i++) {
          const u = -1 + (2 * (i + 0.5)) / n + (r() - 0.5) * (0.5 / n),
            swellAt = 0.68 + 0.32 * Math.sin(u * 3.4 + lump) * Math.cos(u * 1.7 + lump * 2),
            dome = Math.sqrt(cl(1 - u * u)) * swellAt,
            s = Math.min(h * 0.4, w * 0.2) * (0.3 + dome * 0.62) * (0.8 + r() * 0.45) * (1 - k * 0.22),
            b = base - Math.max(s, h * dome * (1 - k * 0.66) - s);
          own.push([cx + u * (wide - s), b, s]);
        }
        const first = Math.min(...own.map(([a]) => a)),
          last = Math.max(...own.map(([a]) => a)),
          under = ([a, b, s], more) => {
            const from = Math.max(first, a - s * 0.98 - more),
              to = Math.min(last, a + s * 0.98 + more);
            x.fillRect(from, b, to - from, base - b);
          };
        own.sort((a, b) => a[2] - b[2]);
        const high = Math.min(...own.map(([, b, s]) => b - s)),
          disc = (a, b, s) => {
            x.beginPath();
            x.arc(a, b, s, 0, TAU);
            x.fill();
          };
        x.fillStyle = k === 0 ? KEY : mix(KEY, body, 0.42);
        own.forEach((p) => {
          disc(p[0], p[1], p[2] + 3);
          under(p, 3);
        });
        const tone = (q) => (q < 0.5 ? mix(light, body, q * 2) : mix(body, dark, q * 2 - 1)),
          g = x.createLinearGradient(0, high, 0, base);
        g.addColorStop(0, tone(k * 0.3));
        g.addColorStop(0.35, tone(0.14 + k * 0.34));
        g.addColorStop(1, tone(0.62 + k * 0.38));
        x.fillStyle = g;
        own.forEach(([a, b, s]) => disc(a, b, s));
        own.forEach((p) => under(p, 0));
        x.save();
        x.beginPath();
        own.forEach(([a, b, s]) => {
          x.moveTo(a + s, b);
          x.arc(a, b, s, 0, TAU);
        });
        x.clip();
        for (const [a, b, s] of own) {
          x.strokeStyle = tone(k * 0.12);
          x.globalAlpha = 0.6;
          x.lineWidth = s * 0.07;
          x.beginPath();
          x.arc(a, b, s * 0.93, -2.75, -1.1);
          x.stroke();
        }
        x.restore();
      }
      x.globalCompositeOperation = 'destination-out';
      const P = [];
      for (let a = left; a <= left + w + pad * 2; a += 6) P.push([a, base - 5 - Math.sin((a - left) * 0.013 + seed) * 4]);
      x.beginPath();
      P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
      x.lineTo(left + w + pad * 2, base + pad);
      x.lineTo(left, base + pad);
      x.fill();
      x.globalCompositeOperation = 'source-atop';
      x.strokeStyle = KEY;
      x.lineWidth = 5;
      x.beginPath();
      P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
      x.stroke();
      x.globalCompositeOperation = 'source-over';
      washi(x, seed + 1, [left, top, w + pad * 2, h + pad * 2]);
    },
    Math.ceil(w + pad * 2),
    Math.ceil(h + pad * 2),
    left,
    top,
  );
}
