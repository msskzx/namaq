const slab = (x, a, b, q, l, w, colour, sd, alpha = 1) => {
  const r = rng(sd),
    edge = Array.from({ length: 6 }, () => (r() - 0.5) * 0.22);
  x.save();
  x.globalAlpha = alpha;
  x.translate(a, b);
  x.rotate(q);
  x.beginPath();
  x.moveTo(-l / 2, -w * (0.42 + edge[0]));
  x.lineTo(-l * 0.1, -w * (0.5 + edge[1] * 0.4));
  x.lineTo(l / 2, -w * (0.4 + edge[2]));
  x.lineTo(l * (0.5 + edge[3] * 0.4), w * (0.4 + edge[4]));
  x.lineTo(-l * (0.48 + edge[5] * 0.4), w * 0.46);
  x.closePath();
  const g = x.createLinearGradient(0, -w / 2, 0, w / 2);
  g.addColorStop(0, mix(colour, '#fff8e8', 0.42));
  g.addColorStop(0.16, mix(colour, '#fff8e8', 0.1));
  g.addColorStop(0.7, colour);
  g.addColorStop(1, mix(colour, '#15102c', 0.32));
  x.fillStyle = g;
  x.fill();
  x.clip();
  for (let i = 0; i < 7; i++) {
    const y = (r() - 0.5) * w;
    x.globalAlpha = alpha * (0.12 + r() * 0.22);
    x.strokeStyle = mix(colour, r() < 0.5 ? '#fff4da' : '#1c1838', 0.55);
    x.lineWidth = 1 + r() * w * 0.07;
    x.beginPath();
    x.moveTo(-l * (0.2 + r() * 0.35), y);
    x.lineTo(l * (0.1 + r() * 0.4), y + (r() - 0.5) * 6);
    x.stroke();
  }
  x.restore();
};
class Laid {
  constructor(slabs, height = H) {
    this.slabs = slabs;
    this.x = cv(W, height);
    this.n = 0;
  }
  draw(x, k) {
    const upTo = k * this.slabs.length,
      whole = Math.floor(upTo);
    if (whole < this.n) {
      this.x.clearRect(0, 0, W, this.x.c.height);
      this.n = 0;
    }
    for (; this.n < whole; this.n++) slab(this.x, ...this.slabs[this.n], this.n * 7 + 3);
    x.drawImage(this.x.c, 0, 0);
  }
}
