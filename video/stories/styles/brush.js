class Brush {
  constructor(U, { seed = 1, k = 1 } = {}) {
    this.U = U;
    U.solid = 0.9;
    const r = rng(seed);
    this.L = [
      [40, 96, 27, 0],
      [21, 56, 13, 0],
      [11, 27, 6.5, 1],
    ].map(([g, l, w, fine]) => {
      g *= k;
      l *= k;
      w *= k;
      const A = [];
      for (let y = -g; y < U.h + g; y += g)
        for (let x = -g; x < U.w + g; x += g)
          A.push([x + r() * g * 1.3, y + r() * g * 1.3, l * (0.65 + r() * 0.7), w * (0.7 + r() * 0.6), r() * 2 - 1, r() * 2 - 1, r(), r()]);
      for (let i = A.length - 1; i > 0; i--) {
        const j = (r() * (i + 1)) | 0;
        [A[i], A[j]] = [A[j], A[i]];
      }
      return { A, fine };
    });
  }
  draw(x, [vx, vy, z]) {
    const U = this.U;
    U.read();
    const { C, D } = U;
    x.save();
    x.imageSmoothingEnabled = true;
    x.setTransform(z, 0, 0, z, -vx * z, -vy * z);
    x.filter = 'blur(3px)';
    x.drawImage(U.c.c, 0, 0, U.cw, U.ch, 0, 0, U.cw * U.q, U.ch * U.q);
    x.filter = 'none';
    x.lineCap = 'round';
    const x1 = vx + W / z + 60,
      y1 = vy + H / z + 60;
    for (const { A, fine } of this.L)
      for (const s of A) {
        const px = s[0],
          py = s[1];
        if (px < vx - 60 || px > x1 || py < vy - 60 || py > y1) continue;
        const i = U.at(px, py);
        const f = D[i + 2] > 127;
        if (fine && !f) continue;
        if (!fine && f && s[2] > 66) continue;
        const mid = D[i + 2] > 50 && !f;
        if (mid && s[2] > 66) continue;
        const a = (D[i] / 255) * TAU + s[4] * 0.2 + noise(px, py) * 0.35;
        let len = s[2],
          w = s[3];
        if (f && !fine) {
          len *= 0.6;
          w *= 0.7;
        }
        const j = s[5] * 6,
          h = s[4] * 4,
          R = cl(C[i] + j + h, 0, 255),
          G = cl(C[i + 1] + j * 0.95 - h * 0.15, 0, 255),
          B = cl(C[i + 2] + j * 0.8 - h, 0, 255);
        const ca = Math.cos(a),
          sa = Math.sin(a);
        const near = (d) => {
          const k = U.at(px + ca * d, py + sa * d);
          return Math.abs(C[k] - C[i]) + Math.abs(C[k + 1] - C[i + 1]) + Math.abs(C[k + 2] - C[i + 2]) < 34;
        };
        {
          const e = len / 2;
          if (!near(e) || !near(-e)) {
            len *= 0.5;
            w *= 0.8;
            if (!near(e / 2) || !near(-e / 2)) continue;
          }
        }
        const cx = (ca * len) / 2,
          cy = (sa * len) / 2,
          bn = s[7] * w * 0.7 - w * 0.35;
        x.strokeStyle = `rgba(${R | 0},${G | 0},${B | 0},.55)`;
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(px - cx, py - cy);
        x.quadraticCurveTo(px - cy * bn * 0.02, py + cx * bn * 0.02, px + cx, py + cy);
        x.stroke();
        if (w > 5) {
          const e = s[6] > 0.5 ? 1.06 : 0.94,
            nx = -Math.sin(a) * w * 0.24,
            ny = Math.cos(a) * w * 0.24;
          x.strokeStyle = `rgba(${cl(R * e, 0, 255) | 0},${cl(G * e, 0, 255) | 0},${cl(B * e, 0, 255) | 0},.35)`;
          x.lineWidth = w * 0.2;
          x.beginPath();
          x.moveTo(px - cx * 0.85 + nx, py - cy * 0.85 + ny);
          x.lineTo(px + cx * 0.8 + nx, py + cy * 0.8 + ny);
          x.stroke();
        }
      }
    x.restore();
  }
}
