const layerOf = (paint, w = W, h = H, left = 0, top = 0) => {
  const x = cv(w, h, { willReadFrequently: true });
  x.translate(-left, -top);
  x.lineJoin = x.lineCap = 'round';
  paint(x);
  return placed(x.c, left, top);
};
const path = (x, P, close = true) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  if (close) x.closePath();
};
const blurred = (c, radius) => {
  const x = cv(c.width, c.height, { willReadFrequently: true });
  if (radius) {
    x.filter = `blur(${radius * 4}px)`;
    for (let i = 0; i < 4; i++) x.drawImage(c, 0, 0);
    x.filter = `blur(${radius}px)`;
  }
  x.drawImage(c, 0, 0);
  return x.getImageData(0, 0, c.width, c.height).data;
};
const PASSES = [
  { r: 30, off: 0, blur: 8, long: 3.2 },
  { r: 17, off: 18, blur: 4, long: 3 },
  { r: 9, off: 28, blur: 2, long: 2.8 },
  { r: 5, off: 33, blur: 1, long: 2.4 },
  { r: 2.6, off: 37, blur: 0, long: 2.4 },
  { r: 1.5, off: 44, blur: 0, long: 2.6 },
];
const oiled = ({ c, x: left, y: top, ...rest }, seed) => {
  const r = rng(seed),
    U = (a, b) => a + (b - a) * r(),
    [w, h] = [c.width, c.height];
  const at = (x, y) => (cl(Math.round(y), 0, h - 1) * w + cl(Math.round(x), 0, w - 1)) * 4,
    soft = blurred(c, 7),
    lum = (x, y) => {
      const i = at(x, y);
      return soft[i] * 0.3 + soft[i + 1] * 0.6 + soft[i + 2] * 0.1;
    },
    along = (x, y) => {
      const dx = lum(x + 7, y) - lum(x - 7, y),
        dy = lum(x, y + 7) - lum(x, y - 7);
      return Math.hypot(dx, dy) < 2.4 ? -0.2 + Math.sin(x * 0.0032 + y * 0.005) * 0.4 : Math.atan2(dx, -dy);
    };
  const o = cv(w, h, { willReadFrequently: true });
  o.drawImage(c, 0, 0);
  o.lineJoin = 'round';
  const own = o.getImageData(0, 0, w, h).data;
  for (const { r: size, off, blur, long } of PASSES) {
    const colour = blurred(c, blur),
      now = o.getImageData(0, 0, w, h).data,
      step = size * (off ? 0.95 : 0.8),
      starts = [];
    const apart = (from, i, j) => Math.abs(colour[i] - from[j]) + Math.abs(colour[i + 1] - from[j + 1]) + Math.abs(colour[i + 2] - from[j + 2]);
    for (let y = -step; y < h + step; y += step)
      for (let x = -step; x < w + step; x += step) {
        const p = [x + U(-step, step) * 0.6, y + U(-step, step) * 0.6],
          i = at(...p);
        if (own[i + 3] > 12 && (!off || apart(now, i, i) > off)) starts.push(p);
      }
    for (let i = starts.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [starts[i], starts[j]] = [starts[j], starts[i]];
    }
    const hairs = size > 12 ? 9 : size > 4 ? 5 : 3,
      thick = (size * 1.7) / hairs;
    o.lineCap = size > 4 ? 'butt' : 'round';
    o.lineWidth = thick * 1.25;
    for (const [x, y] of starts) {
      const i = at(x, y),
        reach = (size * long * U(0.7, 1.3)) / 5,
        P = [[x, y]];
      let [px, py, a] = [x, y, along(x, y)];
      for (let k = 0; k < 5; k++) {
        let b = along(px, py);
        if (Math.cos(b - a) < 0) b += Math.PI;
        a = b;
        px += Math.cos(a) * reach;
        py += Math.sin(a) * reach;
        const j = at(px, py);
        if (k && apart(colour, i, j) > 70) break;
        P.push([px, py]);
      }
      const shade = U(-7, 7) * (size > 4 ? 1 : 0.4),
        [nx, ny] = [-Math.sin(a), Math.cos(a)];
      for (let b = 0; b < hairs; b++) {
        const across = (b - (hairs - 1) / 2) * thick,
          v = shade + (b === 0 ? 13 : b === hairs - 1 ? -13 : U(-6, 6)) * (size > 4 ? 1 : 0.5);
        o.strokeStyle = `rgb(${Math.round(colour[i] + v)},${Math.round(colour[i + 1] + v)},${Math.round(colour[i + 2] + v * 0.85)})`;
        path(o, P.map(([p, q]) => [p + nx * across, q + ny * across]), false);
        o.stroke();
      }
    }
  }
  o.globalAlpha = 0.45;
  o.drawImage(c, 0, 0);
  o.globalAlpha = 1;
  o.globalCompositeOperation = 'destination-in';
  o.drawImage(c, 0, 0);
  return { ...rest, ...placed(o.c, left, top) };
};
