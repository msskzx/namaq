const RING = 72;
class Bath {
  constructor(drops) {
    this.drops = drops;
  }
  draw(x, t, swirl = 1) {
    const live = [];
    for (const d of this.drops) {
      const k = out((t - d.at) / (d.slow || 1.6));
      if (k <= 0) continue;
      const R = d.r * k,
        R2 = R * R;
      for (const { P } of live)
        for (let i = 0; i < P.length; i += 2) {
          const a = P[i] - d.a,
            b = P[i + 1] - d.b,
            m = Math.sqrt(1 + R2 / (a * a + b * b + 0.01));
          P[i] = d.a + a * m;
          P[i + 1] = d.b + b * m;
        }
      const n = d.r > 60 ? RING * 2 : 44,
        P = new Float64Array(n * 2);
      for (let i = 0; i < n; i++) {
        P[i * 2] = d.a + Math.cos((i / n) * TAU) * R;
        P[i * 2 + 1] = d.b + Math.sin((i / n) * TAU) * R;
      }
      live.push({ P, colour: d.colour });
    }
    for (const { P, colour } of live) {
      x.beginPath();
      for (let i = 0; i < P.length; i += 2) {
        const [a, b] = drawn(P[i], P[i + 1], t, swirl);
        i ? x.lineTo(a, b) : x.moveTo(a, b);
      }
      x.closePath();
      x.fillStyle = colour;
      x.fill();
    }
  }
}
const drawn = (a, b, t, s) => [
  a + s * (26 * Math.sin(b * 0.009 + t * 0.21) + 13 * Math.sin(b * 0.023 + a * 0.004 - t * 0.17)),
  b + s * (20 * Math.sin(a * 0.008 + 1 + t * 0.18) + 10 * Math.sin(a * 0.019 - b * 0.006 + t * 0.13)),
];
const marbled = (w, h, C, sd, o = {}) => {
  const r = rng(sd),
    drops = Array.from({ length: o.n ?? 90 }, (_, i) => ({ a: r() * w, b: r() * h, r: (o.size ?? 70) * (0.4 + r()), colour: C[(r() * C.length) | 0], at: -9 - i })),
    x = cv(w, h);
  x.fillStyle = C[0];
  x.fillRect(0, 0, w, h);
  x.save();
  if (o.squash) x.scale(1, o.squash);
  new Bath(drops).draw(x, 0, o.swirl ?? 1);
  x.restore();
  return x.c;
};
