const FIB = [1, 2, 3].map((s) => {
  const x = cv(512, 512),
    r = rng(s * 77);
  for (let i = 0; i < 5200; i++) {
    const d = r() < 0.55,
      l = 14 + r() * 52,
      a = 0.03 + r() * 0.09;
    x.strokeStyle = d ? `rgba(20,8,0,${a})` : `rgba(255,238,205,${a * 0.8})`;
    x.lineWidth = 0.8 + r() * 1.5;
    const px = r() * 512,
      py = r() * 512,
      dy = (r() - 0.5) * 3;
    for (const ox of [0, -512]) {
      x.beginPath();
      x.moveTo(px + ox, py);
      x.lineTo(px + ox + l, py + dy);
      x.stroke();
    }
  }
  return x.c;
});
let PS = 1;
function piece(x, pts, col, o = {}) {
  const r = rng(PS++ * 991),
    g = o.g ?? (r() - 0.5) * 0.5;
  const path = () => {
    x.beginPath();
    if (typeof pts === 'function') pts(x);
    else {
      pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
      x.closePath();
    }
  };
  x.save();
  if (o.sh) {
    x.shadowColor = `rgba(8,3,0,${o.sha ?? 0.45})`;
    x.shadowBlur = o.sh;
    x.shadowOffsetX = o.sx ?? o.sh * 0.25;
    x.shadowOffsetY = o.sh * 0.45;
  }
  path();
  x.fillStyle = col;
  x.fill();
  x.shadowColor = 'transparent';
  x.clip();
  const p = x.createPattern(FIB[Math.floor(r() * 3)], 'repeat');
  p.setTransform(
    new DOMMatrix()
      .translate(r() * 500, r() * 500)
      .rotate((g * 180) / Math.PI)
      .scale(o.f ?? 1),
  );
  x.globalAlpha = o.k ?? 0.8;
  x.fillStyle = p;
  x.fillRect(-1500, -1500, 6000, 6000);
  x.globalAlpha = 1;
  if (o.over) o.over(x);
  if (o.e !== 0) {
    path();
    x.lineWidth = o.ew ?? 2.4;
    x.strokeStyle = `rgba(255,226,180,${o.e ?? 0.16})`;
    x.translate(1.2, 1.6);
    x.stroke();
    x.translate(-1.2, -1.6);
  }
  x.restore();
  if (o.j !== 0) {
    path();
    x.lineWidth = 1.3;
    x.strokeStyle = `rgba(18,7,2,${o.j ?? 0.38})`;
    x.stroke();
  }
}
const rect = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
const jag = (p, r, a) => p.map((q) => [q[0] + (r() - 0.5) * a, q[1] + (r() - 0.5) * a]);

function trunk(x, cx, y0, y1, w, ramp, o = {}) {
  const r = rng(o.seed ?? 5),
    lit = o.lit ?? -0.6,
    lean = o.lean ?? 0,
    hw = (y) => (w / 2) * (1 + (o.flare ?? 0.12) * Math.pow(cl((y - y0) / (y1 - y0)), 5)),
    mx = (y) => cx + lean * (y - y0);
  const col = (a) => {
    const s = Math.cos(Math.asin(cl(a, -1, 1)) - lit * 1.25);
    return s < 0.45
      ? mix(ramp[0], ramp[1], (s / 0.45) * 0.55)
      : s < 0.8
        ? mix(ramp[0], ramp[1], 0.55 + ((s - 0.45) / 0.35) * 0.45)
        : mix(ramp[1], ramp[2], (s - 0.8) / 0.2);
  };
  const L = [],
    R = [];
  for (let y = y0; y <= y1; y += w * 0.14) {
    L.push([mx(y) - hw(y) + (r() - 0.5) * w * 0.025, y]);
    R.unshift([mx(y) + hw(y) + (r() - 0.5) * w * 0.025, y]);
  }
  L.push([mx(y1) - hw(y1), y1]);
  R.unshift([mx(y1) + hw(y1), y1]);
  piece(x, [...L, ...R], ramp[0], { g: 1.5, sh: o.sh ?? 0, e: 0 });
  const n = o.n ?? 5,
    rh = w * (o.rh ?? 0.215);
  let k = 0;
  x.save();
  x.beginPath();
  [...L, ...R].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.clip();
  for (let y = y0 - rh * 0.5; y < y1 + rh; y += rh, k++) {
    for (let i = -1; i <= n; i++) {
      const a0 = ((i + (k % 2 ? 0.5 : 0)) / n) * 2 - 1,
        a1 = a0 + 2 / n;
      if (a1 <= -1 || a0 >= 1) continue;
      const X = (a) => mx(y) + hw(y) * Math.sin((cl(a, -1, 1) * Math.PI) / 2),
        xa = X(a0),
        xb = X(a1),
        wd = xb - xa;
      if (wd < w * 0.018) continue;
      const am = cl((a0 + a1) / 2, -1, 1),
        c = mix(col(Math.sin((am * Math.PI) / 2)), ramp[0], r() * 0.16),
        arc = (1 - am * am) * rh * 0.16,
        j = () => (r() - 0.5) * rh * 0.13;
      const yt = y + arc,
        t1 = 0.2 + r() * 0.08,
        t2 = 0.8 - r() * 0.08;
      const p = [
        [xa + wd * 0.02, yt + rh * 1.35],
        [xa + wd * 0.03, yt + rh * 0.72 + j()],
        [xa + wd * t1, yt + rh * 0.12 + j()],
        [xa + wd * (0.4 + r() * 0.2), yt + j() * 0.7],
        [xa + wd * t2, yt + rh * 0.12 + j()],
        [xb - wd * 0.03, yt + rh * 0.72 + j()],
        [xb - wd * 0.02, yt + rh * 1.35],
      ];
      piece(x, p, c, { g: 1.57 + (r() - 0.5) * 0.3, sh: w * 0.03, sha: 0.5, e: 0.13, ew: w > 300 ? 4 : 2, j: 0.42, k: 0.95 });
      if (w > 150) {
        const s = [p[2], p[3], p[4], [xa + wd * (t2 - 0.06), yt + rh * 0.27], [xa + wd * (t1 + 0.06), yt + rh * 0.27]];
        piece(x, s, mix(c, ramp[2], 0.34), { g: 0, e: 0, j: 0.25 });
      }
      if (w > 380 && r() < 0.8) {
        x.strokeStyle = 'rgba(20,8,0,.3)';
        x.lineWidth = 2;
        for (let q = 0; q < 3; q++) {
          const fx = xa + wd * (0.25 + r() * 0.5);
          x.beginPath();
          x.moveTo(fx, yt + rh * (0.35 + r() * 0.15));
          x.lineTo(fx + (r() - 0.5) * 6, yt + rh * (0.65 + r() * 0.3));
          x.stroke();
        }
      }
    }
  }
  x.restore();
}
function frond(x, x0, y0, ang, len, c, o = {}) {
  const r = rng(o.seed ?? 3),
    b = o.bend ?? 0.9,
    P = [];
  let a = ang,
    px = x0,
    py = y0,
    N = 22;
  for (let i = 0; i <= N; i++) {
    P.push([px, py, a]);
    px += (Math.cos(a) * len) / N;
    py += (Math.sin(a) * len) / N;
    const d = Math.cos(a) >= 0 ? 1 : -1;
    a += ((d * b) / N) * (1 + i / N);
  }
  x.strokeStyle = c;
  x.lineCap = 'round';
  for (let i = 2; i <= N; i++) {
    const [qx, qy, qa] = P[i],
      t = i / N,
      l = len * 0.27 * Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.86)) * (0.85 + r() * 0.3);
    for (const s of [-1, 1]) {
      const la = qa + s * (0.95 - t * 0.45);
      x.fillStyle = s < 0 ? c : (o.c2 ?? c);
      x.beginPath();
      x.moveTo(qx, qy);
      const ex = qx + Math.cos(la) * l,
        ey = qy + Math.sin(la) * l + l * 0.18,
        n = len * 0.02;
      x.quadraticCurveTo(qx + Math.cos(la) * l * 0.5 - Math.sin(la) * n, qy + Math.sin(la) * l * 0.5 + Math.cos(la) * n, ex, ey);
      x.quadraticCurveTo(qx + Math.cos(la) * l * 0.45 + Math.sin(la) * n, qy + Math.sin(la) * l * 0.45 - Math.cos(la) * n, qx, qy);
      x.fill();
    }
  }
  x.lineWidth = len * 0.018;
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.strokeStyle = o.rib ?? c;
  x.stroke();
}
function crown(x, cx, cy, R, c, c2, seed, sway = 0) {
  const r = rng(seed),
    A = [];
  for (let i = 0; i < 15; i++) A.push(-Math.PI * 1.08 + (i / 14) * Math.PI * 1.16);
  A.sort((a, b) => Math.abs(Math.sin(a)) - Math.abs(Math.sin(b)));
  A.forEach((a, i) =>
    frond(x, cx, cy, a + (r() - 0.5) * 0.12 + sway, R * (0.82 + r() * 0.28), i % 2 ? c : c2, {
      c2: i % 2 ? c2 : c,
      bend: 1.25 + r() * 0.4,
      seed: seed + i,
      rib: c2,
    }),
  );
}
function bricks(x, x0, y0, x1, y1, bh, c0, c1, o = {}) {
  const r = rng(o.seed ?? 9);
  let k = 0;
  x.save();
  x.beginPath();
  x.rect(x0, y0, x1 - x0, y1 - y0);
  x.clip();
  x.fillStyle = mix(c0, '#000000', 0.35);
  x.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let y = y0; y < y1; y += bh, k++) {
    let bx = x0 - (k % 2) * bh * 1.1 - r() * 20;
    while (bx < x1) {
      const w = bh * (1.9 + r() * 0.7);
      piece(
        x,
        jag(rect(bx + 2, y + 2, w - 3.5, bh - 3.5), r, 3),
        mix(c0, c1, (o.light ? o.light(bx + w / 2, y) : 0.5) + (r() - 0.5) * 0.32),
        { g: (r() - 0.5) * 0.2, e: 0.09, j: 0.2, k: 0.7 },
      );
      bx += w;
    }
  }
  x.restore();
}
function hillside(x, y, amp, c, cs, seed, x1 = W) {
  const r = rng(seed),
    P = [];
  let v = 0;
  for (let i = -60; i <= x1 + 60; i += 26 + r() * 34) {
    v = v * 0.72 + (r() - 0.5) * amp;
    P.push([i, y + v + Math.sin(i / 170 + seed) * amp * 0.45]);
  }
  piece(x, [...P, [x1 + 80, y + 400], [-80, y + 400]], c, { g: 0.1 });
  for (let i = 1; i < P.length - 2; i++)
    if (P[i][1] < P[i + 1][1] && r() < 0.8) {
      const d = 22 + r() * 50;
      piece(x, [P[i], P[i + 1], [P[i + 1][0] + d * 0.5, P[i + 1][1] + d], [P[i][0] + d * 0.2, P[i][1] + d * 1.5]], cs, {
        e: 0,
        j: 0,
        g: 0.9,
      });
    }
}
function cloudstrip(x, cx, cy, w, h, c) {
  piece(
    x,
    (q) => {
      q.moveTo(cx - w / 2, cy);
      q.quadraticCurveTo(cx - w * 0.1, cy - h * 1.4, cx + w / 2, cy - h * 0.1);
      q.quadraticCurveTo(cx, cy + h * 0.9, cx - w / 2, cy);
    },
    c,
    { g: 0, j: 0.1, e: 0.1 },
  );
}
