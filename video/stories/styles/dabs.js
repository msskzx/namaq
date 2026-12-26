const smooth = (a, b, v) => ease((v - a) / (b - a));
const toned = (a, b, t) => a.map((v, i) => lerp(v, b[i], cl(t)));
const ramp = (colours, t) => {
  const k = cl(t) * (colours.length - 1),
    i = Math.min(colours.length - 2, Math.floor(k));
  return toned(colours[i], colours[i + 1], k - i);
};
const GRID = Array.from({ length: 4096 }, rng(5));
const cell = (a, b) => GRID[(a & 63) + (b & 63) * 64];
const grain = (x, y) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = ease(x - i),
    v = ease(y - j);
  return lerp(lerp(cell(i, j), cell(i + 1, j), u), lerp(cell(i, j + 1), cell(i + 1, j + 1), u), v);
};
const grains = (x, y) => grain(x, y) * 0.55 + grain(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + grain(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
const along = (points) => (x) => {
  let i = 1;
  while (i < points.length - 1 && points[i][0] < x) i++;
  const [a, b] = [points[i - 1], points[i]];
  return lerp(a[1], b[1], cl((x - a[0]) / (b[0] - a[0])));
};
function dab(x, [cx, cy], long, wide, turn, colour, r, alpha = 0.92) {
  const dx = Math.cos(turn),
    dy = Math.sin(turn),
    bend = (r() - 0.5) * long * 0.12,
    hairs = Math.max(3, Math.round(wide / 3.2));
  x.lineCap = 'round';
  x.lineWidth = (wide / hairs) * 1.55;
  for (let i = 0; i < hairs; i++) {
    const across = (i / (hairs - 1) - 0.5) * wide,
      begin = r() * 0.16,
      end = 1 - r() * 0.2,
      tint = (r() - 0.5) * 9;
    const at = (t) => {
      const off = across + bend * Math.sin(t * 3.1);
      return [cx + dx * long * (t - 0.5) - dy * off, cy + dy * long * (t - 0.5) + dx * off];
    };
    x.strokeStyle = `rgba(${colour.map((v) => Math.round(cl(v + tint, 0, 255)))},${alpha})`;
    x.beginPath();
    x.moveTo(...at(begin));
    x.quadraticCurveTo(...at(0.5), ...at(end));
    x.stroke();
  }
}
