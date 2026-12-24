const pp = (x, P) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
};
const fl = (x, P, c) => {
  pp(x, P);
  x.fillStyle = c;
  x.fill();
};
const lg = (x, y0, y1, C) => {
  const g = x.createLinearGradient(0, y0, 0, y1);
  C.forEach((c, i) => g.addColorStop(i / (C.length - 1), c));
  return g;
};
const a2 = (c, a) => {
  const h = hex(c);
  return `rgba(${h[0]},${h[1]},${h[2]},${a})`;
};
const hill = (y, amp, sd, f = 1) => {
  const P = [],
    k = rng(sd)() * 9;
  for (let x = -80; x <= 1160; x += 20) P.push([x, y + Math.sin(x * 35e-4 * f + k) * amp + Math.sin(x * 83e-4 * f + k * 2) * amp * 0.35]);
  return [...P, [1160, H + 60], [-80, H + 60]];
};
const mist = (x, y, h, c, a) => {
  const g = x.createLinearGradient(0, y - h, 0, y + h);
  g.addColorStop(0, a2(c, 0));
  g.addColorStop(0.5, a2(c, a));
  g.addColorStop(1, a2(c, 0));
  x.fillStyle = g;
  x.fillRect(0, y - h, W, 2 * h);
};
const orb = (x, a, b, r, c, hc, ha) => {
  const g = x.createRadialGradient(a, b, r * 0.9, a, b, r * 5);
  g.addColorStop(0, a2(hc, ha));
  g.addColorStop(1, a2(hc, 0));
  x.fillStyle = g;
  x.fillRect(a - r * 5, b - r * 5, r * 10, r * 10);
  x.fillStyle = c;
  x.beginPath();
  x.arc(a, b, r, 0, TAU);
  x.fill();
};
