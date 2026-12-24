const layerOf = (paint, w = W, h = H, left = 0, top = 0) => {
  const x = cv(w, h);
  x.translate(-left, -top);
  x.lineJoin = x.lineCap = 'round';
  paint(x);
  return placed(x.c, left, top);
};
const path = (x, P, close = true) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  if (close) x.closePath();
};
const paintGrain = (x, seed, box, amount = 9000) => {
  const r = rng(seed);
  x.save();
  x.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < amount; i++) {
    x.globalAlpha = 0.03 + r() * 0.06;
    x.fillStyle = r() < 0.5 ? '#fff4dc' : '#101a30';
    x.beginPath();
    x.ellipse(box[0] + r() * box[2], box[1] + r() * box[3], 1 + r() * 5, 0.8 + r() * 1.6, r() * 3, 0, TAU);
    x.fill();
  }
  x.restore();
};
const MOTIFS = {
  scales(x, a, b, s) {
    for (const k of [1, 0.6]) {
      x.beginPath();
      x.arc(a, b + s * 0.4, s * 0.5 * k, Math.PI, TAU);
      x.stroke();
    }
  },
  dots(x, a, b, s) {
    x.beginPath();
    x.arc(a, b, s * 0.17, 0, TAU);
    x.fill();
  },
  leaves(x, a, b, s, q) {
    for (const way of [-1, 1]) {
      x.beginPath();
      x.ellipse(a + way * s * 0.2, b, s * 0.27, s * 0.1, q + way * 0.75, 0, TAU);
      x.fill();
    }
  },
  rings(x, a, b, s) {
    x.beginPath();
    x.arc(a, b, s * 0.3, 0, TAU);
    x.stroke();
    x.beginPath();
    x.arc(a, b, s * 0.1, 0, TAU);
    x.fill();
  },
  chevrons(x, a, b, s) {
    x.beginPath();
    x.moveTo(a - s * 0.4, b + s * 0.2);
    x.lineTo(a, b - s * 0.2);
    x.lineTo(a + s * 0.4, b + s * 0.2);
    x.stroke();
  },
  curls(x, a, b, s) {
    x.beginPath();
    for (let i = 0; i <= 26; i++) {
      const t = i / 26,
        q = Math.PI + t * 7.4,
        k = s * 0.4 * (1 - t * 0.8);
      x[i ? 'lineTo' : 'moveTo'](a + Math.cos(q) * k, b + Math.sin(q) * k);
    }
    x.stroke();
  },
  drops(x, a, b, s) {
    x.beginPath();
    x.ellipse(a, b, s * 0.13, s * 0.3, 0, 0, TAU);
    x.fill();
  },
};
const band = (x, top, colours, plan, { left = 0, right = W, foot = H + 40, edge = '#fbf0d6', seed = 1, line = 7 } = {}) => {
  const P = [];
  for (let a = left; a <= right; a += 6) P.push([a, top(a)]);
  const all = [...P, [right, foot], [left, foot]],
    y0 = Math.min(...P.map((p) => p[1])),
    g = x.createLinearGradient(0, y0, 0, y0 + 620);
  colours.forEach((c, i) => g.addColorStop(i / (colours.length - 1), c));
  path(x, all);
  x.fillStyle = g;
  x.fill();
  x.save();
  path(x, all);
  x.clip();
  let deep = 0;
  for (const [kind, size, colour, w = 4] of plan) {
    deep += size * 0.62;
    if (kind === 'line') {
      path(x, P.map(([a, b]) => [a, b + deep]), false);
      x.strokeStyle = colour;
      x.lineWidth = w;
      x.stroke();
    } else {
      x.strokeStyle = x.fillStyle = colour;
      x.lineWidth = w;
      let run = 0,
        next = size * 0.5;
      for (let i = 1; i < P.length; i++) {
        const [a0, b0] = P[i - 1],
          [a1, b1] = P[i],
          d = Math.hypot(a1 - a0, b1 - b0);
        while (next <= run + d) {
          const t = (next - run) / d;
          MOTIFS[kind](x, lerp(a0, a1, t), lerp(b0, b1, t) + deep, size, Math.atan2(b1 - b0, a1 - a0));
          next += size;
        }
        run += d;
      }
    }
    deep += size * 0.62;
  }
  x.restore();
  path(x, P, false);
  x.strokeStyle = edge;
  x.lineWidth = line;
  x.stroke();
  paintGrain(x, seed, [left, y0, right - left, H - y0]);
};
const wash = (stops, seed) =>
  layerOf((x) => {
    const g = x.createLinearGradient(0, 0, 0, H);
    stops.forEach(([p, c]) => g.addColorStop(p, c));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    paintGrain(x, seed, [0, 0, W, H], 22000);
  });
const surge = (y, amp, long, at, sharp = 1.7) => (a) => y - amp * Math.pow(0.5 + 0.5 * Math.cos(((a - at) / long) * TAU), sharp) + Math.sin(a * 0.013 + at) * 5;
