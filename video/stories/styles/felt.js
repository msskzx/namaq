let FS = 1;
const spl = (P, close = true, st = 12) => {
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
const tr = (x, P) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
};
function felt(P, col, o = {}) {
  const r = rng(FS++ * 331),
    xs = P.map((p) => p[0]),
    ys = P.map((p) => p[1]),
    fz = o.fz ?? 13,
    M = fz + 34,
    x0 = Math.floor(Math.min(...xs) - M),
    y0 = Math.floor(Math.min(...ys) - M),
    w = Math.ceil(Math.max(...xs) + M - x0),
    h = Math.ceil(Math.max(...ys) + M - y0),
    x = cv(w, h);
  x.translate(-x0, -y0);
  const c2 = o.c2 || mix(col, '#ffffff', 0.22);
  const hair = (a, b, q, l, c3, al, lw) => {
    x.globalAlpha = al;
    x.strokeStyle = c3;
    x.lineWidth = lw;
    const k = (r() - 0.5) * l * 0.7;
    x.beginPath();
    x.moveTo(a - (Math.cos(q) * l) / 2, b - (Math.sin(q) * l) / 2);
    x.quadraticCurveTo(a - Math.sin(q) * k, b + Math.cos(q) * k, a + (Math.cos(q) * l) / 2, b + (Math.sin(q) * l) / 2);
    x.stroke();
  };
  x.fillStyle = col;
  x.lineCap = 'round';
  tr(x, P);
  x.fill();
  x.globalCompositeOperation = 'source-atop';
  const A = w * h;
  for (let i = 0; i < A / 9e3 + 4; i++) {
    const a = x0 + r() * w,
      b = y0 + r() * h,
      R = 40 + r() * 110,
      g = x.createRadialGradient(a, b, 0, a, b, R),
      h2 = hex(r() < 0.5 ? c2 : mix(col, '#0b1024', 0.35));
    g.addColorStop(0, `rgba(${h2},.34)`);
    g.addColorStop(1, `rgba(${h2},0)`);
    x.fillStyle = g;
    x.fillRect(a - R, b - R, 2 * R, 2 * R);
  }
  const ed = (dy, c3, al) => {
    x.save();
    x.globalAlpha = al;
    x.shadowColor = c3;
    x.shadowBlur = 26;
    x.shadowOffsetY = dy;
    x.strokeStyle = c3;
    x.lineWidth = 9;
    tr(x, P);
    x.stroke();
    x.restore();
  };
  if (!o.flat) {
    ed(-6, mix(col, '#080a1c', 0.6), 0.42);
    x.save();
    x.globalAlpha = 0.5;
    x.strokeStyle = mix(col, '#fff6dc', 0.5);
    x.lineWidth = 8;
    x.translate(0, 7);
    tr(x, P);
    x.filter = 'blur(5px)';
    x.stroke();
    x.restore();
  }
  const dn = ((o.d ?? 1) * A) / 52,
    lean = o.dir;
  for (let i = 0; i < dn; i++) {
    const q = lean === void 0 ? r() * TAU : lean + (r() - 0.5) * 1.3;
    hair(
      x0 + r() * w,
      y0 + r() * h,
      q,
      16 + r() * 30,
      r() < 0.5 ? mix(c2, '#ffffff', r() * 0.25) : mix(col, '#0a0e22', 0.12 + r() * 0.3),
      0.16 + r() * 0.3,
      0.8 + r() * 1.1,
    );
  }
  x.globalCompositeOperation = 'source-over';
  let L = 0;
  for (let i = 0; i < P.length; i++) {
    const [a, b] = P[i],
      [c3, d] = P[(i + 1) % P.length],
      l = Math.hypot(c3 - a, d - b),
      n = Math.atan2(d - b, c3 - a);
    L += l;
    while (L > 2.6) {
      L -= 2.6;
      const u = r();
      hair(
        lerp(a, c3, u),
        lerp(b, d, u),
        n + (r() < 0.6 ? (r() - 0.5) * 1.1 : (r() - 0.5) * 3),
        fz * (0.7 + r() * 1.3),
        mix(col, c2, r()),
        0.22 + r() * 0.4,
        0.8 + r() * 0.9,
      );
    }
  }
  x.globalAlpha = 1;
  let c = x.c;
  if (o.sh !== 0) {
    const y = cv(w, h);
    y.shadowColor = 'rgba(4,8,22,.5)';
    y.shadowBlur = o.sh ?? 18;
    y.shadowOffsetY = (o.sh ?? 18) * 0.45;
    y.drawImage(c, 0, 0);
    c = y.c;
  }
  return { c, x: x0, y: y0, w, h };
}
const put = (x, p, dx = 0, dy = 0, a = 1) => {
  if (a <= 0) return;
  const g = x.globalAlpha;
  x.globalAlpha = g * a;
  x.drawImage(p.c, p.x + dx, p.y + dy);
  x.globalAlpha = g;
};
const at = (x, p, cx, cy, sx, sy = sx, q = 0, a = 1) => {
  if (sx <= 0 || sy <= 0) return;
  x.save();
  x.translate(cx, cy);
  x.rotate(q);
  x.scale(sx, sy);
  x.translate(-cx, -cy);
  put(x, p, 0, 0, a);
  x.restore();
};
const ell = (a, b, rx, ry = rx, j = 0.08, sd = 1) => {
  const r = rng(sd * 97),
    P = [];
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * TAU,
      k = 1 + (r() - 0.5) * 2 * j;
    P.push([a + Math.cos(q) * rx * k, b + Math.sin(q) * ry * k]);
  }
  return spl(P);
};
const strip = (y, amp, sd, bot = H + 80, x0 = -120, x1 = 1200) => {
  const r = rng(sd),
    P = [];
  for (let x = x0; x <= x1 + 50; x += 110) P.push([x, y + (r() - 0.5) * 2 * amp]);
  return [...spl(P, false), [x1 + 60, bot], [x0, bot]];
};
