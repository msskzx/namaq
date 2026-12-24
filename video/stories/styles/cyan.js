const layerOf = (paint, w = W, h = H, left = 0, top = 0) => {
  const x = cv(w, h);
  x.translate(-left, -top);
  x.lineJoin = x.lineCap = 'round';
  paint(x);
  return placed(x.c, left, top);
};
const PALE = '#eaf2f3';
const printed = (paint, soft = 1.1) =>
  layerOf((x) => {
    const own = cv(W, H);
    own.lineJoin = own.lineCap = 'round';
    own.fillStyle = own.strokeStyle = PALE;
    paint(own);
    x.filter = 'blur(12px)';
    x.globalAlpha = 0.3;
    x.drawImage(own.c, 0, 0);
    x.filter = `blur(${soft}px)`;
    x.globalAlpha = 1;
    x.drawImage(own.c, 0, 0);
    x.filter = 'none';
  });
const sheetOf = (stops, seed) =>
  layerOf((x) => {
    const g = x.createLinearGradient(0, 0, 0, H),
      r = rng(seed);
    stops.forEach(([p, c]) => g.addColorStop(p, c));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    const cloud = cv(W / 8, H / 8);
    for (let i = 0; i < 70; i++) {
      const a = r() * W,
        b = r() * H,
        s = 100 + r() * 260,
        q = cloud.createRadialGradient(a / 8, b / 8, 0, a / 8, b / 8, s / 8),
        c = r() < 0.5 ? '255,255,255' : '4,18,44';
      q.addColorStop(0, `rgba(${c},0.055)`);
      q.addColorStop(1, `rgba(${c},0)`);
      cloud.fillStyle = q;
      cloud.fillRect(0, 0, W / 8, H / 8);
    }
    x.drawImage(cloud.c, 0, 0, W, H);
    for (let i = 0; i < 16000; i++) {
      x.globalAlpha = 0.03 + r() * 0.07;
      x.fillStyle = r() < 0.55 ? '#cfe3ec' : '#051a38';
      x.fillRect(r() * W, r() * H, 1 + r() * 6, 1 + r() * 1.3);
    }
    x.globalAlpha = 1;
  });
const brushed = () =>
  layerOf((x) => {
    const r = rng(77);
    x.fillStyle = '#e9ebe2';
    for (const [w, h, turn] of [
      [W, H, 0],
      [H, W, 1],
    ])
      for (const far of [0, 1])
        {
          const P = [];
          for (let i = -10; i <= w + 10; i += 4) {
            const d = 15 + noise(i * 1.6, far * 900 + turn * 400) * 11 + r() * 6;
            P.push([i, far ? h - d : d]);
          }
          const all = [...P, [w + 10, far ? h + 10 : -10], [-10, far ? h + 10 : -10]];
          x.beginPath();
          all.forEach(([a, b], i) => (i ? x.lineTo(turn ? b : a, turn ? a : b) : x.moveTo(turn ? b : a, turn ? a : b)));
          x.fill();
        }
  });
const veil = (x, P, a) => {
  x.save();
  x.globalAlpha = a;
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.closePath();
  x.fill();
  x.restore();
};
const vein = (x, P, w, a = 0.6) => {
  x.save();
  x.globalCompositeOperation = 'destination-out';
  x.globalAlpha = a;
  x.lineWidth = w;
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.stroke();
  x.restore();
};
const thread = (x, P, w, a = 1) => {
  x.save();
  x.globalAlpha = a;
  x.lineWidth = w;
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.stroke();
  x.restore();
};
const sprig = (x, cx, cy, long, wide, angle, a = 0.8, ribs = 5) => {
  const at = (t, u) => [cx + Math.cos(angle) * t * long - Math.sin(angle) * u, cy + Math.sin(angle) * t * long + Math.cos(angle) * u],
    half = (t) => wide * 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.9),
    L = [],
    R = [];
  for (let i = 0; i <= 16; i++) {
    L.push(at(i / 16, half(i / 16)));
    R.push(at(i / 16, -half(i / 16)));
  }
  veil(x, [...L, ...R.reverse()], a);
  thread(x, [...L, ...R], Math.max(1.2, wide * 0.035), 0.9);
  vein(x, [at(0.04, 0), at(0.94, 0)], Math.max(1.4, wide * 0.05));
  for (let i = 1; i <= ribs; i++)
    for (const way of [-1, 1]) vein(x, [at((i - 0.4) / (ribs + 1), 0), at((i + 0.5) / (ribs + 1), way * half((i + 0.5) / (ribs + 1)) * 0.85)], Math.max(1, wide * 0.022), 0.45);
};
const bead = (x, cx, cy, rx, ry, a = 0.78, q = 0) => {
  x.save();
  x.translate(cx, cy);
  x.rotate(q);
  x.scale(1, ry / rx);
  const g = x.createRadialGradient(-rx * 0.25, -rx * 0.3, rx * 0.1, 0, 0, rx);
  g.addColorStop(0, `rgba(234,242,243,${a * 0.62})`);
  g.addColorStop(0.75, `rgba(234,242,243,${a * 0.85})`);
  g.addColorStop(1, 'rgba(234,242,243,1)');
  x.fillStyle = g;
  x.globalCompositeOperation = 'destination-out';
  x.beginPath();
  x.arc(0, 0, rx + 2.5, 0, TAU);
  x.fill();
  x.globalCompositeOperation = 'source-over';
  x.beginPath();
  x.arc(0, 0, rx, 0, TAU);
  x.fill();
  x.restore();
};
