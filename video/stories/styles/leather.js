const rgb = (c, k = 1) => `rgb(${c.map((v) => Math.round(cl(v * k, 0, 255))).join(',')})`;
const filled = (x, points, colour) => {
  x.fillStyle = colour;
  x.beginPath();
  for (const [a, b] of points) x.lineTo(a, b);
  x.closePath();
  x.fill();
};
const lined = (x, points, colour, width) => {
  x.strokeStyle = colour;
  x.lineWidth = width;
  x.lineJoin = 'round';
  x.beginPath();
  for (const [a, b] of points) x.lineTo(a, b);
  x.stroke();
};
const bell = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());

function plaster(x, stops, seed) {
  const r = rng(seed);
  const at = (y) => {
    const i = Math.max(1, stops.findIndex(([low]) => low >= y));
    const [[a, from], [b, to]] = [stops[i - 1], stops[i]];
    return from.map((v, k) => lerp(v, to[k], (y - a) / (b - a)));
  };
  for (let y = 0; y < H; y++) {
    x.fillStyle = rgb(at(y));
    x.fillRect(0, y, W, 1);
  }
  for (let i = 0; i < 11000; i++) {
    const [a, b, l, q] = [r() * W, r() * (H - 1), 20 + r() * 40, bell(r) * 0.3];
    lined(x, [[a, b], [a + Math.cos(q) * l, b + Math.sin(q) * l]], rgb(at(b).map((v) => v + bell(r) * 2)), 8);
  }
}

function board(x, top, edge, foot, seed) {
  const r = rng(seed);
  filled(x, [[0, top], [W, top], [W, edge], [0, edge]], rgb([74, 55, 44]));
  filled(x, [[0, edge], [W, edge], [W, foot], [0, foot]], rgb([52, 39, 33]));
  for (let i = 0; i < 520; i++) {
    const [a, b] = [r() * (W + 80) - 80, lerp(top + 2, foot - 2, r())];
    lined(x, [[a, b], [a + 40 + r() * 120, b]], rgb((b < edge ? [72, 54, 43] : [51, 38, 32]).map((v) => v + bell(r) * 4)), 1.2);
  }
  lined(x, [[0, edge], [W, edge]], rgb([112, 84, 64]), 2);
}

function mushaf(x, { left, right, back, front, foot, slant }) {
  const r = rng(9);
  const [leather, dark, gold, paper] = [[92, 38, 40], [58, 25, 29], 'rgb(186,150,92)', [196, 180, 148]];
  const [boards, inner] = [14, 12];
  x.save();
  x.filter = 'blur(10px)';
  filled(x, [[left - 18, foot + 2], [right + 18, foot + 2], [right + 38, foot + 24], [left - 38, foot + 24]], 'rgba(14,12,14,.6)');
  x.restore();
  filled(x, [[left, foot], [right, foot], [right, foot + boards], [left, foot + boards]], rgb(dark));
  lined(x, [[left, foot + 1], [right, foot + 1]], rgb(leather), 2);
  filled(x, [[left + inner, front + boards], [right - inner, front + boards], [right - inner, foot], [left + inner, foot]], rgb(paper));
  for (let y = front + boards + 1; y < foot; y += 2.08) lined(x, [[left + inner, y], [right - inner, y]], rgb(paper, 0.8 + r() * 0.23), 0.9);
  filled(x, [[left + inner, front + boards], [right - inner, front + boards], [right - inner, front + boards + 10], [left + inner, front + boards + 10]], rgb([128, 114, 94]));
  filled(x, [[left, front], [right, front], [right, front + boards], [left, front + boards]], rgb(dark));
  filled(x, [[left + slant, back], [right - slant, back], [right, front], [left, front]], rgb(leather));
  const at = (u, v) => [lerp(left + slant * (1 - v), right - slant * (1 - v), u), lerp(back, front, v)];
  for (const [m, width] of [[0.035, 2.4], [0.062, 1]]) lined(x, [[m, m * 1.9], [1 - m, m * 1.9], [1 - m, 1 - m * 1.9], [m, 1 - m * 1.9], [m, m * 1.9]].map((p) => at(...p)), gold, width);
  const round = (reach) => Array.from({ length: 193 }, (_, i) => reach((i / 192) * TAU));
  lined(x, round((q) => at(0.5 + 0.13 * (1 + 0.1 * Math.cos(16 * q)) * Math.cos(q), 0.5 + 0.3 * (1 + 0.1 * Math.cos(16 * q)) * Math.sin(q))), gold, 1.8);
  filled(x, round((q) => at(0.5 + 0.085 * (1 + 0.22 * Math.cos(8 * q)) * Math.cos(q), 0.5 + 0.2 * (1 + 0.22 * Math.cos(8 * q)) * Math.sin(q))), 'rgb(150,116,70)');
  lined(x, [[left, front], [right, front]], rgb([132, 62, 60]), 2);
}

function ribbon(colour, { from, foot, edge, to, sway }) {
  const half = 13, x = cv(80, to - from + 30), r = rng(3), mid = 40;
  for (let y = from; y < to; y += 0.5) {
    const s = cl((y - edge) / (to - edge));
    const k = y < foot ? 1 : y < edge ? 0.8 : 1.1 - 0.22 * s + 0.08 * Math.sin(s * 9 + sway);
    const c = mid + 5 * Math.sin(s * 4 + sway * 1.7) * s;
    x.fillStyle = rgb(colour, k);
    x.fillRect(c - half, y - from, 2 * half, 1);
    x.fillStyle = rgb(colour, k * 1.2);
    for (const e of [-half + 2, half - 3]) x.fillRect(c + e, y - from, 1, 1);
  }
  const end = mid + 5 * Math.sin(4 + sway * 1.7);
  for (let j = -half + 1; j < half; j += 3) lined(x, [[end + j, to - from], [end + j + (r() - 0.5) * 3, to - from + 11 + r() * 6]], rgb(colour, 0.85), 1.2);
  filled(x, [[mid - half - 3, 0], [mid + half + 3, 0], [mid + half + 3, 3], [mid - half - 3, 3]], 'rgb(74,62,50)');
  return x.c;
}

function named(word, colour) {
  const x = cv(180, 80);
  x.font = '42px Am';
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  x.direction = 'rtl';
  x.fillStyle = colour;
  x.fillText(word, 90, 48);
  return x.c;
}
