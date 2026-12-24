const HZ = 1290;
const seq = (y, amp, seed, st = 120) => {
  const r = rng(seed),
    P = [];
  for (let a = -120; a <= 1220; a += st) P.push([a, y + (r() - 0.5) * 2 * amp]);
  return spl(P, false, 22);
};
const land = (x, y, amp, seed, col, o) => wc(x, [...seq(y, amp, seed), [1230, H + 80], [-130, H + 80]], col, o);
function hills(x, c1, c2, a = 0.6) {
  WS = 501;
  wc(x, [...ridge(-160, 1240, HZ - 20, 150, 17, 44), [1260, HZ + 140], [-180, HZ + 140]], c1, { a: a * 0.8, v: 0.2, n: 16, e: 0 });
  wc(x, [...ridge(-160, 1240, HZ + 4, 96, 29, 38), [1260, HZ + 140], [-180, HZ + 140]], c2, {
    a: Math.min(0.95, a * 1.3),
    v: 0.2,
    n: 16,
    e: 0,
  });
}
function field(x, c, dk, k = 1) {
  land(x, HZ + 22, 8, 5, c, { a: 0.96, n: 18, v: 0.12 });
  land(x, HZ + 230, 16, 7, mix(c, dk, 0.35), { a: 0.42, n: 14, v: 0.2, e: 0 });
  land(x, HZ + 430, 20, 9, dk, { a: 0.4, n: 14, v: 0.2, e: 0 });
  if (k)
    for (let i = -9; i <= 9; i++) {
      const a = 540 + i * 20,
        b = 540 + i * 190;
      wc(
        x,
        [
          [a - 2, HZ + 34],
          [a + 3, HZ + 34],
          [b + 34, H + 30],
          [b - 26, H + 30],
        ],
        dk,
        { a: 0.44 * k, n: 9, v: 0.16, e: 0.12 },
      );
    }
}
const rows = (f, seed) => {
  const r = rng(seed);
  for (let j = 0; j < 15; j++) {
    const u = Math.pow((j + 1) / 15, 1.7),
      y = HZ + 44 + u * 560,
      s = 0.16 + u * 1.15;
    for (let i = -9; i <= 9; i++) {
      for (let q = 0; q < 2; q++) {
        const a = 540 + (i + (q - 0.5) * 0.36 + (r() - 0.5) * 0.2) * lerp(20, 190, u);
        if (a > -60 && a < 1140) f(a, y + (r() - 0.5) * 16 * s, s, r);
      }
    }
  }
};
function stalk(x, a, y, s, r, g, ear) {
  if (!ear) {
    const h = (150 + r() * 60) * s;
    wc(
      x,
      [
        [a - 3 * s, y],
        [a + 3 * s, y],
        [a + 2 * s, y - h * 0.6],
        [a - 2 * s, y - h * 0.6],
      ],
      g[0],
      { a: 0.85, n: 5, v: 0.1, e: 0.2 },
    );
    for (const d of [-1, 0.35, 1])
      wc(
        x,
        spl(
          [
            [a, y - h * 0.2],
            [a + d * 20 * s, y - h * 0.62],
            [a + d * 34 * s, y - h * 0.8],
            [a + d * 12 * s, y - h * 0.5],
          ],
          true,
          14,
        ),
        g[1],
        { a: 0.8, n: 5, v: 0.14, e: 0.2 },
      );
    return;
  }
  for (let q = 0; q < 2; q++) {
    const h = (165 + r() * 55) * s,
      l = (r() * 0.8 + 0.1) * 46 * s,
      b = a + (q - 0.5) * 30 * s + (r() - 0.5) * 12 * s,
      tx = b + l,
      ty = y - h;
    wc(
      x,
      spl(
        [
          [b - 2.4 * s, y],
          [b + l * 0.2 - 2 * s, y - h * 0.5],
          [tx - 1.6 * s, ty],
          [tx + 1.6 * s, ty],
          [b + l * 0.2 + 2 * s, y - h * 0.5],
          [b + 2.4 * s, y],
        ],
        true,
        16,
      ),
      r() < 0.5 ? g[0] : '#a9a552',
      { a: 0.9, n: 3, v: 0.06, e: 0.2 },
    );
    if (q)
      wc(
        x,
        spl(
          [
            [b + l * 0.1, y - h * 0.34],
            [b - 22 * s, y - h * 0.56],
            [b - 50 * s, y - h * 0.5],
            [b - 20 * s, y - h * 0.48],
          ],
          true,
          14,
        ),
        g[1],
        { a: 0.8, n: 3, v: 0.1, e: 0.15 },
      );
    x.save();
    x.translate(tx, ty);
    x.rotate(0.18 + r() * 0.3);
    x.strokeStyle = 'rgba(214,176,92,.75)';
    x.lineWidth = Math.max(0.8, 1.5 * s);
    for (let k = -2; k <= 2; k++) {
      x.beginPath();
      x.moveTo(0, -20 * s);
      x.quadraticCurveTo(k * 5 * s, -60 * s, k * 10 * s, -(92 - Math.abs(k) * 6) * s);
      x.stroke();
    }
    for (let k = 0; k < 5; k++)
      for (const d of [-1, 1]) {
        x.fillStyle = mix(ear, k % 2 ? '#f0d58a' : '#b5862f', 0.35 + r() * 0.2);
        x.beginPath();
        x.ellipse(d * 4.6 * s, -k * 11 * s - 6 * s, 5.2 * s, 9 * s, d * 0.42, 0, TAU);
        x.fill();
      }
    x.restore();
  }
}
const d0 = (r) => (r() < 0.5 ? -1 : 1);
const straw = (x, a, y, s, r) => {
  const n = 2 + ((r() * 2) | 0);
  for (let i = 0; i < n; i++) {
    const q = (r() - 0.5) * 0.9 + (r() < 0.5 ? 0 : Math.PI),
      l = (60 + r() * 70) * s,
      b = y - r() * 14 * s,
      cx = a + (r() - 0.5) * 60 * s;
    wc(
      x,
      [
        [cx, b - 3 * s],
        [cx + Math.cos(q) * l, b + Math.sin(q) * l * 0.35 - 2 * s],
        [cx + Math.cos(q) * l, b + Math.sin(q) * l * 0.35 + 2 * s],
        [cx, b + 3 * s],
      ],
      ['#a8854a', '#7d6038', '#c2a062'][(r() * 3) | 0],
      { a: 0.85, n: 4, v: 0.12, e: 0.3 },
    );
  }
  if (r() < 0.4)
    wc(
      x,
      [
        [a - 3 * s, y],
        [a + 3 * s, y],
        [a + 6 * s, y - 34 * s],
        [a + 1 * s, y - 40 * s],
      ],
      '#8d6d3e',
      { a: 0.85, n: 4, v: 0.1, e: 0.3 },
    );
};
function tree(x, a, y, s, lit) {
  const tk = lit ? '#4b2f2a' : '#5d4436';
  wc(
    x,
    spl([
      [a - 34 * s, y],
      [a - 20 * s, y - 130 * s],
      [a - 26 * s, y - 250 * s],
      [a - 104 * s, y - 370 * s],
      [a - 88 * s, y - 382 * s],
      [a - 2 * s, y - 286 * s],
      [a + 40 * s, y - 400 * s],
      [a + 58 * s, y - 392 * s],
      [a + 26 * s, y - 240 * s],
      [a + 22 * s, y - 120 * s],
      [a + 44 * s, y],
    ]),
    tk,
    { a: 0.96, n: 14, v: 0.12 },
  );
  const r = rng(8);
  for (let i = 0; i < 70; i++) {
    const k = i / 70,
      q = r() * TAU,
      R = Math.sqrt(r()),
      u = a + Math.cos(q) * R * 225 * s - 10 * s,
      v = y - (400 + k * 110) * s + Math.sin(q) * R * 70 * s,
      w = (34 + r() * 40) * s;
    wc(
      x,
      spl(
        [
          [u - w, v],
          [u - w * 0.4, v - w * 0.5],
          [u + w * 0.5, v - w * 0.5],
          [u + w, v + w * 0.05],
          [u + w * 0.3, v + w * 0.4],
          [u - w * 0.6, v + w * 0.4],
        ],
        true,
        14,
      ),
      mix(mix('#20382f', '#3f6b4a', r()), lit ? '#8d9a55' : '#8fb060', k * k * 0.9),
      { a: 0.8, n: 7, v: 0.4, e: 0.12 },
    );
  }
  if (lit) {
    x.save();
    x.globalCompositeOperation = 'soft-light';
    const g = x.createRadialGradient(a + 440 * s, y, 0, a + 440 * s, y, 720 * s);
    g.addColorStop(0, 'rgba(255,180,90,.9)');
    g.addColorStop(1, 'rgba(255,170,90,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.restore();
  }
}
function fire(x, a, y, s) {
  x.save();
  x.globalCompositeOperation = 'screen';
  let g = x.createRadialGradient(a, y - 60 * s, 0, a, y - 60 * s, 520 * s);
  g.addColorStop(0, 'rgba(240,150,70,.62)');
  g.addColorStop(0.4, 'rgba(190,90,50,.26)');
  g.addColorStop(1, 'rgba(120,50,40,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  x.restore();
  const F = (w, h, c, o) =>
    wc(
      x,
      spl([
        [a - w * s, y],
        [a - w * 1.1 * s, y - h * 0.3 * s],
        [a - w * 0.35 * s, y - h * 0.52 * s],
        [a - w * 0.3 * s, y - h * 0.8 * s],
        [a + w * 0.1 * s, y - h * s],
        [a + w * 0.28 * s, y - h * 0.62 * s],
        [a + w * 0.9 * s, y - h * 0.4 * s],
        [a + w * s, y],
      ]),
      c,
      { op: 'source-over', n: 16, v: 0.2, ...o },
    );
  F(78, 230, '#c9502f', { a: 0.9 });
  F(56, 168, '#ec8a3c', { a: 0.92, e: 0 });
  F(32, 104, '#ffd98a', { a: 0.95, e: 0 });
  for (const [p, q, ro] of [
    [-70, 6, 0.16],
    [60, 8, -0.2],
    [0, 16, 0.04],
  ]) {
    x.save();
    x.translate(a + p * s * 0.4, y + q * s);
    x.rotate(ro);
    wc(
      x,
      [
        [-120 * s, -11 * s],
        [120 * s, -9 * s],
        [122 * s, 10 * s],
        [-118 * s, 12 * s],
      ],
      '#3b2420',
      { op: 'source-over', a: 0.95, n: 10, v: 0.08 },
    );
    x.restore();
  }
}
function cloud(x, a, y, s, c, seed) {
  const r = rng(seed);
  for (let i = 0; i < 26; i++) {
    const k = i / 26,
      u = a + (r() - 0.5) * 640 * s,
      v = y + (60 - k * 150) * s * (1 - Math.abs(u - a) / (420 * s)) + (r() - 0.5) * 40 * s,
      w = (80 + r() * 90) * s;
    wc(
      x,
      spl(
        [
          [u - w, v + w * 0.2],
          [u - w * 0.7, v - w * 0.34],
          [u, v - w * 0.56],
          [u + w * 0.7, v - w * 0.3],
          [u + w, v + w * 0.2],
          [u, v + w * 0.3],
        ],
        true,
        24,
      ),
      mix(c[0], c[1], k * 0.8 + r() * 0.2),
      { a: 0.5, n: 9, v: 0.42, e: 0.05 },
    );
  }
}
function stars(x, n) {
  const r = rng(31);
  for (let i = 0; i < n; i++) {
    x.globalAlpha = 0.35 + r() * 0.6;
    x.fillStyle = '#f7ecd2';
    x.beginPath();
    x.arc(r() * W, 60 + r() * 1080, 0.8 + r() * r() * 2.6, 0, TAU);
    x.fill();
  }
  x.globalAlpha = 1;
}
