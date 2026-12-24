const pick = (r, list) => list[(r() * list.length) | 0];
const touch = (x, a, b, q, length, width, colour, alpha = 1) => {
  const c = Math.cos(q) * length * 0.5,
    s = Math.sin(q) * length * 0.5;
  x.globalAlpha = alpha;
  x.strokeStyle = colour;
  x.lineWidth = width;
  x.beginPath();
  x.moveTo(a - c, b - s);
  x.quadraticCurveTo(a + s * 0.16, b - c * 0.16, a + c, b + s);
  x.stroke();
  x.globalAlpha = 1;
};
function broken(x, sd, count, spot, tones, o = {}) {
  const r = rng(sd);
  x.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const p = spot(r, i / count);
    if (!p) continue;
    const [a, b, u, lit = 0.5] = p,
      row = tones[cl(Math.floor(u * tones.length + (r() - 0.5) * 0.9), 0, tones.length - 1)],
      size = 0.6 + r() * 0.8,
      colour = mix(pick(r, row), lit > 0.5 ? '#fff2cf' : '#141433', Math.abs(lit - 0.5) * (0.3 + r() * 0.6));
    touch(x, a, b, (o.dir ?? 0) + (r() - 0.5) * (o.spread ?? 0.5), (o.long ?? 60) * size, (o.wide ?? 15) * size, colour, o.alpha ?? 0.92);
  }
}
