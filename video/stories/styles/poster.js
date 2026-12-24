const poly = (x, P, colour) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.closePath();
  if (colour) {
    x.fillStyle = colour;
    x.fill();
  }
};
const flatSky = (x, stops, bottom) => {
  const g = x.createLinearGradient(0, 0, 0, bottom);
  stops.forEach(([at, colour]) => g.addColorStop(at, colour));
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
};
const flatRange = (x, y, amp, sd, colour) => poly(x, [[-40, H], ...ridge(-40, W + 40, y, amp, sd, 22), [W + 60, H]], colour);
const flatLand = (x, y, amp, sd, colour) => {
  const k = rng(sd)() * 9;
  poly(x, [[0, H], ...Array.from({ length: 91 }, (_, i) => [i * 12, y + Math.sin(i * 0.052 + k) * amp + Math.sin(i * 0.12 + k * 2) * amp * 0.4]), [W, H]], colour);
};
const flatRock = (x, peaks, crest, base, tones, sd) => {
  const r = rng(sd),
    each = crest.length / (peaks.length - 1),
    tone = (v) => tones[Math.round(cl(v) * (tones.length - 1))],
    spurs = peaks.map(([a, b], i) => {
      const L = [[a, b]],
        lean = (a - 560) / 900;
      let [u, v, side] = [a, b, i % 2 ? 1 : -1];
      while (v < base) {
        const down = 46 + r() * 70;
        side = -side;
        v += down;
        u += down * lean * 0.75 + side * (12 + r() * 30);
        L.push([u, Math.min(v, base)]);
      }
      return L;
    });
  x.save();
  poly(x, [...crest, [peaks.at(-1)[0], base], [peaks[0][0], base]], tone(0.4));
  x.clip();
  for (let i = 0; i < peaks.length - 1; i++) {
    const A = spurs[i],
      B = spurs[i + 1],
      lit = i % 2 === 0,
      v = lit ? 0.84 - r() * 0.12 : 0.2 + r() * 0.1;
    poly(x, [...crest.slice(Math.floor(i * each), Math.floor((i + 1) * each) + 1), ...B, ...[...A].reverse()], tone(v));
    for (let k = 0; k < Math.min(A.length, B.length) - 1; k++) {
      const [a, b, a2, b2] = [A[k], B[k], A[k + 1], B[k + 1]],
        c = [lerp(a2[0], b2[0], 0.3 + r() * 0.4), lerp(a2[1], b2[1], 0.5) + (r() - 0.4) * 50];
      if (r() < 0.62) poly(x, [a, b, c], tone(v + (lit ? -0.16 : 0.15) * (0.5 + r())));
      if (r() < 0.55) poly(x, [lit ? a : b, lit ? a2 : b2, c], tone(v + (lit ? 0.14 : -0.12)));
      if (r() < 0.45) {
        const q = [lerp(a[0], b[0], 0.35 + r() * 0.3), lerp(a[1], b[1], 0.5) + 20];
        poly(x, [q, [q[0] + 9 + r() * 12, q[1] + 60 + r() * 60], [q[0] - 6, q[1] + 120 + r() * 60]], tone(v + (lit ? -0.3 : 0.22)));
      }
    }
  }
  x.restore();
};
