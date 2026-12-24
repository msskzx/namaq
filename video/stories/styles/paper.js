const GRAIN = [1, 2, 3].map((s) => {
  const x = cv(420, 420),
    r = rng(s * 51);
  for (let i = 0; i < 2600; i++) {
    const d = r() < 0.5,
      a = 0.03 + r() * 0.08;
    x.strokeStyle = d ? `rgba(20,10,10,${a})` : `rgba(255,250,235,${a * 1.2})`;
    x.lineWidth = 0.7 + r() * 1.3;
    const px = r() * 420,
      py = r() * 420,
      q = r() * TAU,
      l = 5 + r() * 22;
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(px + Math.cos(q) * l * 0.5 + r() * 5, py + Math.sin(q) * l * 0.5, px + Math.cos(q) * l, py + Math.sin(q) * l);
    x.stroke();
  }
  return x.c;
});
let SEED = 1;
const spl = (P, close = true, st = 7) => {
  const O = [],
    n = P.length,
    g = (i) => (close ? P[(i + n) % n] : P[cl(i, 0, n - 1)]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)],
      m = Math.max(2, (Math.hypot(c[0] - b[0], c[1] - b[1]) / st) | 0);
    for (let k = 0; k < m; k++) {
      const t = k / m,
        f = (j) =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * t +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
            (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      O.push([f(0), f(1)]);
    }
  }
  if (!close) O.push(P[n - 1]);
  return O;
};
const seg = (P, st = 9) => {
  const O = [];
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length],
      m = Math.max(1, (Math.hypot(b[0] - a[0], b[1] - a[1]) / st) | 0);
    for (let k = 0; k < m; k++) O.push([lerp(a[0], b[0], k / m), lerp(a[1], b[1], k / m)]);
  });
  return O;
};
const ell = (x, y, a, b = a, r = 0) => {
  const O = [],
    n = Math.max(18, ((a + b) / 5) | 0);
  for (let i = 0; i < n; i++) {
    const q = (i / n) * TAU,
      p = Math.cos(q) * a,
      s = Math.sin(q) * b;
    O.push([x + p * Math.cos(r) - s * Math.sin(r), y + p * Math.sin(r) + s * Math.cos(r)]);
  }
  return O;
};
function cut(P, col, o = {}) {
  const r = rng(SEED++ * 733),
    t = o.t ?? 1.6,
    rim = o.rim ?? 2.5,
    sh = o.sh ?? 16,
    pad = sh * 2 + rim * 3 + 6;
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  P = P.map(([a, b]) => [a + (r() - 0.5) * t * 2, b + (r() - 0.5) * t * 2]);
  for (const [a, b] of P) {
    x0 = Math.min(x0, a);
    y0 = Math.min(y0, b);
    x1 = Math.max(x1, a);
    y1 = Math.max(y1, b);
  }
  x0 = Math.max(x0, -260);
  x1 = Math.min(x1, W + 260);
  y0 = Math.max(y0, -260);
  y1 = Math.min(y1, H + 260);
  const ox = x0 - pad,
    oy = y0 - pad,
    x = cv(x1 - x0 + pad * 2, y1 - y0 + pad * 2);
  x.translate(-ox, -oy);
  const tr = (Q) => {
    x.beginPath();
    Q.forEach((p2, i) => (i ? x.lineTo(p2[0], p2[1]) : x.moveTo(p2[0], p2[1])));
    x.closePath();
  };
  if (sh) {
    x.shadowColor = `rgba(8,6,14,${o.sa ?? 0.5})`;
    x.shadowBlur = sh;
    x.shadowOffsetY = sh * 0.5;
    x.shadowOffsetX = sh * 0.2;
  }
  const rc = mix(col, '#fff6e2', 0.62);
  tr(P);
  x.fillStyle = rc;
  x.fill();
  x.shadowColor = 'transparent';
  if (rim) {
    x.lineJoin = 'round';
    x.strokeStyle = rc;
    x.lineWidth = rim;
    x.stroke();
  }
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  x.save();
  tr(
    P.map(([a, b]) => [
      a + Math.sign(cx - a) * Math.min(rim, Math.abs(cx - a)) * r() * 1.1,
      b + (b < cy ? 1 : -0.6) * rim * (0.3 + r() * 0.8),
    ]),
  );
  x.clip();
  x.fillStyle = col;
  x.fillRect(ox, oy, x.c.width, x.c.height);
  if (o.deco) o.deco(x);
  const g = x.createLinearGradient(x0, y0, x0 + (x1 - x0) * 0.3, y1);
  g.addColorStop(0, 'rgba(255,240,210,.10)');
  g.addColorStop(1, 'rgba(10,0,20,.16)');
  x.fillStyle = g;
  x.fillRect(ox, oy, x.c.width, x.c.height);
  const p = x.createPattern(GRAIN[SEED % 3], 'repeat');
  p.setTransform(new DOMMatrix().translate(r() * 400, r() * 400).rotate(r() * 360));
  x.fillStyle = p;
  x.globalAlpha = 0.9;
  x.fillRect(ox, oy, x.c.width, x.c.height);
  x.restore();
  return { c: x.c, ox, oy, cx, cy };
}
const put = (x, p, dx = 0, dy = 0, rot = 0, s = 1, al = 1) => {
  if (al <= 0 || s <= 0) return;
  x.save();
  x.globalAlpha = al;
  x.translate(p.cx + dx, p.cy + dy);
  if (rot) x.rotate(rot);
  if (s !== 1) x.scale(s, s);
  x.drawImage(p.c, p.ox - p.cx, p.oy - p.cy);
  x.restore();
};
const strip = (y, amp, seed, st = 26) => {
  const R = ridge(-120, 1200, y, amp, seed, st);
  return seg([...R, [1200, H + 100], [-120, H + 100]], 10);
};
const wave = (y, amp, seed) => {
  const r = rng(seed),
    P = [];
  for (let i = 0; i <= 8; i++) P.push([-120 + i * 165, y + (r() - 0.5) * 2 * amp]);
  return [...spl(P, false, 9), [1200, H + 140], [-120, H + 140]];
};
const cam = (x, z, fx, fy, dx = 0, dy = 0) => {
  x.translate(fx + dx, fy + dy);
  x.scale(z, z);
  x.translate(-fx, -fy);
};
