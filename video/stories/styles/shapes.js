const layerOf = (paint, w = W, h = H, left = 0, top = 0) => {
  const x = cv(w, h);
  x.translate(-left, -top);
  paint(x);
  const r = rng(w + h + Math.round(left) + 5);
  x.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < (w * h) / 170; i++) {
    x.globalAlpha = 0.03 + r() * 0.06;
    x.fillStyle = r() < 0.5 ? '#fff6e0' : '#1a1712';
    x.fillRect(left + r() * w, top + r() * h, 1 + r() * 3, 1 + r() * 2);
  }
  return placed(x.c, left, top);
};
const disc = (x, cx, cy, r, colour) => {
  x.fillStyle = colour;
  x.beginPath();
  x.arc(cx, cy, r, 0, TAU);
  x.fill();
};
const half = (x, cx, cy, r, turn, colour) => {
  x.fillStyle = colour;
  x.beginPath();
  x.arc(cx, cy, r, turn, turn + Math.PI);
  x.closePath();
  x.fill();
};
const quarter = (x, cx, cy, r, turn, colour) => {
  x.fillStyle = colour;
  x.beginPath();
  x.moveTo(cx, cy);
  x.arc(cx, cy, r, turn, turn + Math.PI / 2);
  x.closePath();
  x.fill();
};
const lens = (x, cx, cy, s, turn, colour, other) => {
  x.save();
  x.translate(cx, cy);
  x.rotate(turn);
  for (const [way, c] of [
    [1, colour],
    [-1, other ?? colour],
  ]) {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(s * 0.5, way * s * 0.52, s, 0);
    x.closePath();
    x.fill();
  }
  x.restore();
};
const bar = (x, a, b, w, h, colour) => {
  x.fillStyle = colour;
  x.fillRect(a, b, w, h);
};
const field = (stops) =>
  layerOf((x) => {
    let from = 0;
    for (const [to, colour] of stops) {
      bar(x, 0, from, W, to - from + 1, colour);
      from = to;
    }
  });
