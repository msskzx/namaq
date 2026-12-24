class Mosaic {
  constructor(U, { seed = 1, g = 17, field = null, grout = '#3b2a24' } = {}) {
    this.U = U;
    this.grout = grout;
    const r = rng(seed);
    const T = [];
    const F = field || ((x, y) => y + 18 * Math.sin(x * 6e-3) + 9 * Math.sin(x * 0.015 + y * 4e-3));
    const row = (x, v) => {
      let y = v;
      for (let k = 0; k < 5; k++) y -= F(x, y) - v;
      return y;
    };
    for (let v = -60; v < U.h + 60; v += g) {
      let x = -g + r() * g;
      while (x < U.w + g) {
        const w = g * (0.78 + r() * 0.75),
          e = () => (r() - 0.5) * g * 0.16,
          m = g * 0.055,
          a = x + m,
          b = x + w - m;
        const q = [
          [a + e(), row(a, v) + m + e()],
          [b + e(), row(b, v) + m + e()],
          [b + e(), row(b, v + g) - m + e()],
          [a + e(), row(a, v + g) - m + e()],
        ];
        T.push({ x: (a + b) / 2, y: (q[0][1] + q[2][1]) / 2, p: q, j: r() * 2 - 1, h: r() * 2 - 1, k: r() });
        x += w;
      }
    }
    this.T = T;
  }
  draw(x, [vx, vy, z] = [0, 0, 1], { cut = false, lit = null, alpha = 0.5, picked = () => true } = {}) {
    const U = this.U;
    U.read();
    const { C, D } = U;
    x.save();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = this.grout;
    if (!cut && !lit) x.fillRect(0, 0, W, H);
    x.setTransform(z, 0, 0, z, -vx * z, -vy * z);
    const x1 = vx + W / z + 30,
      y1 = vy + H / z + 30;
    for (const s of this.T) {
      if (s.x < vx - 30 || s.x > x1 || s.y < vy - 30 || s.y > y1) continue;
      const i = U.at(s.x, s.y),
        wet = D[i + 1] / 255;
      if ((cut && C[i + 3] < 128) || !picked(s, wet)) continue;
      const j = s.j * 15 + (wet > 0.05 ? Math.sin(s.k * 20) * 13 * wet : 0),
        h = s.h * 8;
      const Q = (v) => Math.round(v / 9) * 9;
      const R = cl(Q(C[i]) + j + h, 0, 255),
        G = cl(Q(C[i + 1]) + j, 0, 255),
        B = cl(Q(C[i + 2]) + j * 0.9 - h, 0, 255);
      const p = s.p;
      if (cut) {
        x.fillStyle = x.strokeStyle = this.grout;
        x.lineWidth = 2;
        x.beginPath();
        for (const q of p) x.lineTo(q[0], q[1]);
        x.closePath();
        x.fill();
        x.stroke();
      }
      x.fillStyle = lit ? `rgba(${lit},${alpha})` : `rgb(${R | 0},${G | 0},${B | 0})`;
      x.beginPath();
      x.moveTo(p[0][0], p[0][1]);
      x.lineTo(p[1][0], p[1][1]);
      x.lineTo(p[2][0], p[2][1]);
      x.lineTo(p[3][0], p[3][1]);
      x.fill();
      if (lit) continue;
      x.fillStyle = `rgba(255,248,225,${0.06 + s.k * 0.12})`;
      x.beginPath();
      x.moveTo(p[0][0], p[0][1]);
      x.lineTo(p[1][0], p[1][1]);
      x.lineTo(lerp(p[1][0], p[2][0], 0.2), lerp(p[1][1], p[2][1], 0.2));
      x.lineTo(lerp(p[0][0], p[3][0], 0.2), lerp(p[0][1], p[3][1], 0.2));
      x.fill();
    }
    x.restore();
  }
}
