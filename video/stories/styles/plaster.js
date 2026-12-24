const Q = 0.75,
  RW = Math.round(W * Q),
  RH = Math.round(H * Q);
const spread = (src, radius) => {
  let a = src;
  for (let pass = 0; pass < 2; pass++) {
    const b = new Float32Array(a.length),
      k = 1 / (radius * 2 + 1);
    for (let y = 0; y < RH; y++) {
      let sum = 0;
      const row = y * RW;
      for (let i = -radius; i <= radius; i++) sum += a[row + cl(i, 0, RW - 1)];
      for (let i = 0; i < RW; i++) {
        b[row + i] = sum * k;
        sum += a[row + Math.min(RW - 1, i + radius + 1)] - a[row + Math.max(0, i - radius)];
      }
    }
    const c = new Float32Array(a.length);
    for (let i = 0; i < RW; i++) {
      let sum = 0;
      for (let y = -radius; y <= radius; y++) sum += b[cl(y, 0, RH - 1) * RW + i];
      for (let y = 0; y < RH; y++) {
        c[y * RW + i] = sum * k;
        sum += b[Math.min(RH - 1, y + radius + 1) * RW + i] - b[Math.max(0, y - radius) * RW + i];
      }
    }
    a = c;
  }
  return a;
};
class Plaster {
  constructor(seed) {
    this.h = new Float32Array(RW * RH);
    this.tint = cv(RW, RH, { willReadFrequently: true });
    this.tint.fillStyle = '#f3ede2';
    this.tint.fillRect(0, 0, RW, RH);
    const r = rng(seed);
    this.grit = spread(
      Float32Array.from({ length: RW * RH }, () => r() - 0.5),
      1,
    );
    this.trowel = spread(
      Float32Array.from({ length: RW * RH }, () => r() - 0.5),
      9,
    );
  }
  put(paint, { base, bulge = 0, round = 3, colour }) {
    const x = cv(RW, RH, { willReadFrequently: true });
    x.scale(Q, Q);
    x.lineCap = x.lineJoin = 'round';
    x.fillStyle = x.strokeStyle = '#fff';
    paint(x);
    const px = x.getImageData(0, 0, RW, RH).data,
      mask = new Float32Array(RW * RH);
    for (let i = 0; i < mask.length; i++) mask[i] = px[i * 4 + 3] / 255;
    const soft = spread(mask, round);
    for (let i = 0; i < mask.length; i++) {
      if (!mask[i]) continue;
      const up = ease((soft[i] - 0.45) * 1.9);
      this.h[i] = lerp(this.h[i], base + bulge * up, mask[i]);
    }
    if (colour) {
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = colour;
      x.fillRect(0, 0, W, H);
      this.tint.drawImage(x.c, 0, 0);
    }
    return this;
  }
  settle() {
    this.full = this.h.map((v, i) => v + this.grit[i] * 0.95 + this.trowel[i] * 9);
    this.wide = spread(this.h, 14);
    this.colours = this.tint.getImageData(0, 0, RW, RH).data;
    return this;
  }
  lit({ from = -0.22, height, sun, strength, top, foot }) {
    const { full, wide, colours } = this,
      out = cv(RW, RH),
      image = out.createImageData(RW, RH),
      d = image.data,
      dx = Math.cos(from),
      dy = Math.sin(from),
      rise = Math.tan(height),
      ch = Math.cos(height),
      sh = Math.sin(height);
    for (let y = 0; y < RH; y++)
      for (let a = 0; a < RW; a++) {
        const i = y * RW + a,
          h = full[i],
          gx = full[y * RW + Math.min(RW - 1, a + 1)] - full[y * RW + Math.max(0, a - 1)],
          gy = full[Math.min(RH - 1, y + 1) * RW + a] - full[Math.max(0, y - 1) * RW + a],
          nz = 1 / Math.sqrt(1 + (gx * gx + gy * gy) * 0.25);
        let open = 1;
        if (strength > 0)
          for (let s = 1.5; s < 210; s *= 1.09) {
            const p = (a + dx * s) | 0,
              q = (y + dy * s) | 0;
            if (p < 0 || q < 0 || p >= RW || q >= RH) break;
            const over = this.h[q * RW + p] - this.h[i] - s * rise - 0.6;
            if (over > 0) {
              open = Math.min(open, 1 - cl(over / (0.35 + s * 0.028)));
              if (open <= 0) break;
            }
          }
        const face = cl((-gx * 0.5 * dx - gy * 0.5 * dy) * nz * ch * -1 * -1 + nz * sh, 0, 1.4) / Math.max(sh, 0.34),
          hollow = cl(1 - (wide[i] - this.h[i]) * 0.055, 0.45, 1.06),
          soft = cl(0.94 - gy * 0.05 + (nz - 1) * 0.5, 0.45, 1.1) * hollow,
          v = cl(y / RH / 0.8),
          j = i * 4;
        for (let c = 0; c < 3; c++) d[j + c] = colours[j + c] * (lerp(top[c], foot[c], v) * soft + sun[c] * strength * Math.min(1.25, face) * open);
        d[j + 3] = 255;
      }
    out.putImageData(image, 0, 0);
    const x = cv(W, H);
    x.imageSmoothingQuality = 'high';
    x.drawImage(out.c, 0, 0, W, H);
    return placed(x.c);
  }
}
