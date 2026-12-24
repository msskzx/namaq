const WAX = '#efe0c0';
const trace = (x, P, close = true) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  if (close) x.closePath();
};
const waxLine = (x, P, width, sd = 1, close = false, colour = WAX) => {
  const r = rng(sd * 41);
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.strokeStyle = colour;
  const Q = close ? [...P, P[0]] : P;
  for (let i = 1; i < Q.length; i++) {
    const [a, b] = Q[i - 1],
      [c, d] = Q[i],
      n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 22));
    let u = a,
      v = b;
    for (let k = 1; k <= n; k++) {
      const e = lerp(a, c, k / n) + (k < n ? (r() - 0.5) * 5 : 0),
        f = lerp(b, d, k / n) + (k < n ? (r() - 0.5) * 5 : 0);
      x.lineWidth = width * (0.6 + r() * 0.75);
      x.beginPath();
      x.moveTo(u, v);
      x.lineTo(e, f);
      x.stroke();
      u = e;
      v = f;
    }
  }
};
const dye = (x, P, top, bottom = top, sd = 1) => {
  const r = rng(sd * 77),
    ys = P.map((p) => p[1]),
    xs = P.map((p) => p[0]),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    g = x.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  x.save();
  trace(x, P);
  x.fillStyle = g;
  x.fill();
  x.clip();
  const n = Math.min(70, 6 + ((x1 - x0) * (y1 - y0)) / 16000);
  for (let i = 0; i < n; i++) {
    const a = lerp(x0, x1, r()),
      b = lerp(y0, y1, r()),
      R = 30 + r() * 120,
      s = x.createRadialGradient(a, b, R * 0.2, a, b, R),
      c = hex(r() < 0.5 ? mix(top, '#050a20', 0.6) : mix(bottom, '#fff0cc', 0.5));
    s.addColorStop(0, `rgba(${c},.16)`);
    s.addColorStop(0.6, `rgba(${c},.07)`);
    s.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = s;
    x.fillRect(a - R, b - R, 2 * R, 2 * R);
  }
  x.restore();
};
const crackle = (sd = 1, n = 150) => {
  const r = rng(sd * 19),
    x = cv(W, H);
  x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    let a = r() * W,
      b = r() * H,
      q = r() * TAU;
    const steps = 8 + r() * 22;
    x.strokeStyle = r() < 0.72 ? `rgba(12,14,40,${0.12 + r() * 0.2})` : `rgba(244,226,190,${0.06 + r() * 0.1})`;
    for (let k = 0; k < steps; k++) {
      q += (r() - 0.5) * 0.9;
      const c = a + Math.cos(q) * 24,
        d = b + Math.sin(q) * 24;
      x.lineWidth = 0.8 + r() * 1.8;
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(c, d);
      x.stroke();
      a = c;
      b = d;
    }
  }
  x.globalAlpha = 0.05;
  x.fillStyle = '#fff6e0';
  for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 1.4);
  x.fillStyle = '#04081c';
  for (let a = 0; a < W; a += 4) x.fillRect(a, 0, 1.4, H);
  x.globalAlpha = 1;
  return x.c;
};
