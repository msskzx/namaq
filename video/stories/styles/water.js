const spl = (P, close = true, st = 9) => {
  const O = [],
    n = P.length,
    g = (i) => (close ? P[(i + n) % n] : P[cl(i, 0, n - 1)]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)],
      m = Math.max(2, (Math.hypot(c[0] - b[0], c[1] - b[1]) / st) | 0);
    for (let k = 0; k < m; k++) {
      const t = k / m,
        f = (j) =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * t +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
            (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      O.push([f(0), f(1)]);
    }
  }
  if (!close) O.push(P[n - 1]);
  return O;
};
const rgba = (c, a) => {
  const h = hex(c);
  return `rgba(${h[0]},${h[1]},${h[2]},${a})`;
};
let WS = 1;
const gauss = (r) => {
  let s = 0;
  for (let i = 0; i < 4; i++) s += r();
  return (s - 2) / 1.15;
};
function deform(P, amt, r, n) {
  for (let k = 0; k < n; k++) {
    const O = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      O.push(a);
      if (l > 7) O.push([(a[0] + b[0]) / 2 + gauss(r) * l * amt, (a[1] + b[1]) / 2 + gauss(r) * l * amt]);
    }
    P = O;
  }
  return P;
}
const trc = (x, P) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
};
function wc(x, P, col, o = {}) {
  const r = rng(WS++ * 617),
    n = o.n ?? 22,
    A = o.a ?? 0.9,
    al = 1 - Math.pow(1 - A, 1 / n),
    v = o.v ?? 0.34;
  const base = deform(P, v * 0.5, r, 2);
  x.save();
  x.globalCompositeOperation = o.op ?? 'source-over';
  for (let i = 0; i < n; i++) {
    const Q = deform(base, v, r, 2);
    trc(x, Q);
    const c = o.c2 ? mix(col, o.c2, r()) : mix(col, r() < 0.5 ? '#ffffff' : '#000000', r() * 0.06);
    x.fillStyle = rgba(c, al);
    x.fill();
  }
  if (o.e !== 0) {
    x.strokeStyle = rgba(mix(col, '#1a1420', 0.25), o.e ?? 0.28);
    x.lineWidth = 2.4;
    x.lineJoin = 'round';
    trc(x, deform(base, v * 0.4, r, 1));
    x.stroke();
  }
  x.restore();
}
const PAPER = (() => {
  const x = cv(W, H),
    im = x.createImageData(W, H),
    r = rng(3),
    g = cv(270, 480);
  const a = g.createImageData(270, 480);
  for (let i = 0; i < 270 * 480; i++) {
    const v = 118 + r() * 20;
    a.data.set([v, v, v, 255], i * 4);
  }
  g.putImageData(a, 0, 0);
  x.imageSmoothingEnabled = true;
  x.drawImage(g.c, 0, 0, W, H);
  const b = x.getImageData(0, 0, W, H).data;
  for (let i = 0; i < W * H; i++) {
    const l = (b[i * 4] - 128) * 1.1 + (b[Math.min(W * H - 1, i + W + 1) * 4] - b[i * 4]) * 2.2 + (r() - 0.5) * 9;
    im.data.set([128 + l, 128 + l, 128 + l, 255], i * 4);
  }
  x.putImageData(im, 0, 0);
  return x.c;
})();
function grainPaper(x) {
  x.save();
  x.globalCompositeOperation = 'soft-light';
  x.globalAlpha = 0.75;
  x.drawImage(PAPER, 0, 0);
  x.restore();
}
function blooms(x, y0, y1, col, n, seed, a = 0.07) {
  const r = rng(seed),
    L = cv(270, 480);
  L.scale(0.25, 0.25);
  L.filter = 'blur(5px)';
  for (let i = 0; i < n; i++) {
    const X = r() * W,
      Y = lerp(y0, y1, r()),
      w = 220 + r() * 420,
      h = 26 + r() * 74;
    wc(
      L,
      spl(
        [
          [X - w, Y],
          [X - w * 0.5, Y - h * (0.5 + r() * 0.6)],
          [X + w * 0.1, Y - h * (0.3 + r() * 0.7)],
          [X + w * 0.7, Y - h * (0.4 + r() * 0.5)],
          [X + w, Y + h * 0.1],
          [X + w * 0.4, Y + h * (0.3 + r() * 0.5)],
          [X - w * 0.4, Y + h * (0.3 + r() * 0.6)],
        ],
        true,
        30,
      ),
      col,
      { op: 'source-over', a: a * 1.5, n: 7, v: 0.42, e: 0 },
    );
  }
  x.save();
  x.globalCompositeOperation = 'multiply';
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = 'high';
  x.drawImage(L.c, 0, 0, W, H);
  x.restore();
}
function sky(x, cols, y1) {
  const g = x.createLinearGradient(0, 0, 0, y1);
  cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
}
