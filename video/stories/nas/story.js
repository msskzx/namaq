const WIDE = W + 8 * 150,
  FROM = 1000,
  NIGHT = [12, 18, 43],
  LOW = [56, 66, 118],
  MIST = [66, 80, 126],
  WARM = [230, 176, 106];
const ROWS = [
  { base: 1424, rise: 84, tone: [40, 50, 96], homes: 0 },
  { base: 1470, rise: 54, tone: [34, 50, 86], homes: 0 },
  { base: 1522, rise: 64, tone: [30, 50, 74], homes: 40 },
  { base: 1594, rise: 76, tone: [28, 48, 64], homes: 44 },
  { base: 1684, rise: 82, tone: [24, 42, 56], homes: 40 },
  { base: 1784, rise: 80, tone: [19, 34, 47], homes: 30 },
  { base: 1884, rise: 44, tone: [12, 23, 35], homes: 0 },
];
const BROKEN = [[-8, 12, -6], [18, 2, 24], [-6, 4, 30], [14, 16, -2]];
const peak = (v) => 1 - 2 * Math.abs((((v % 1) + 1) % 1) - 0.5) * 2;
const crest = (k, a) => {
  const { base, rise } = ROWS[k];
  return base - rise * (0.72 * peak(a / (690 - k * 22) + k * 0.37) + 0.17 * peak(a / (263 + k * 9) + k * 0.61) + 0.07 * peak(a / 97 + k * 0.23) + 0.03 * Math.sin(a / 13 + k * 5));
};
const wooded = (a, b, k) => Math.sin(a / 47 + k * 1.9 + b / 31) + Math.sin(a / 83 - b / 19 + k) + 0.6 * Math.sin(a / 21 + b / 13);
const dusk = (b) => toned(NIGHT, LOW, Math.pow(cl((b - 1060) / 380), 1.5));

function sky(x) {
  const r = rng(4);
  for (let b = FROM; b < H; b += 2) {
    x.fillStyle = `rgb(${dusk(b)})`;
    x.fillRect(0, b - FROM, WIDE, 2);
  }
  for (let i = 0; i < 5200; i++) {
    const a = r() * WIDE,
      b = 1036 + r() * 430,
      seen = cl((b - 1040) / 150);
    const colour = toned(dusk(b), [...dusk(b)].map((v, n) => v + BROKEN[(r() * 4) | 0][n]), seen * (0.35 + r() * 0.5));
    dab(x, [a, b - FROM], lerp(130, 54, i / 5200) * (0.6 + r() * 0.6), lerp(20, 9, i / 5200), 0.1 * Math.sin(a / 170 + b / 90), colour, r, 0.75);
  }
  for (let i = 0; i < 100; i++) {
    x.fillStyle = 'rgba(176,184,206,.62)';
    x.beginPath();
    x.arc(r() * WIDE, 1050 + r() * 300 - FROM, 0.9 + r() * 0.7, 0, TAU);
    x.fill();
  }
}

function hill(x, k, r) {
  const { base, rise, tone } = ROWS[k],
    deep = (ROWS[k + 1]?.base ?? H) - base + rise + 24,
    far = k < 2,
    size = 6.5 + k * 1.9;
  const misty = (colour, under, most) => toned(colour, MIST, Math.pow(cl((under / deep) * 1.5), 1.4) * (most - k * 0.07));
  x.fillStyle = `rgb(${tone})`;
  x.beginPath();
  x.moveTo(-20, H);
  for (let a = -20; a <= WIDE + 20; a += 4) x.lineTo(a, crest(k, a) - FROM);
  x.lineTo(WIDE + 20, H);
  x.fill();
  const count = Math.round((WIDE * deep) / (size * size * 1.15));
  for (let i = 0; i < count; i++) {
    const a = r() * WIDE,
      under = (i / count) * deep + r() * 5,
      b = crest(k, a) + 3 + under,
      open = !far && wooded(a, b, k) < -0.4;
    const other = BROKEN[Math.floor(grain(a / 34 + k * 7, b / 15) * 3.99 + r() * 1.4) % 4];
    const colour = misty(tone.map((v, n) => v * (open ? 1.16 : 1.02) + other[n] * (far ? 0.4 : 0.62)), under, 0.62);
    const fall = (crest(k, a + 8) - crest(k, a - 8)) / 16;
    dab(x, [a, b - FROM], size * (1.4 + r() * 1.5), size * (0.5 + r() * 0.4), Math.atan(fall * 0.8) + (r() - 0.5) * 0.5, colour, r);
  }
  if (far) return;
  const woods = Array.from({ length: Math.round(WIDE * 0.2) }, () => {
    const a = r() * WIDE;
    return [a, crest(k, a) + r() * 4];
  });
  for (let i = 0; i < WIDE * 2.1; i++) {
    const a = r() * WIDE,
      b = crest(k, a) + 4 + r() * deep;
    if (wooded(a, b, k) > 0.25) woods.push([a, b]);
  }
  for (const [a, b] of woods.sort((one, two) => one[1] - two[1])) {
    const wide = (2.2 + k * 0.62) * (0.7 + r() * 0.6),
      under = Math.max(0, b - crest(k, a));
    for (let j = 0; j < 3; j++)
      dab(x, [a + (r() - 0.5) * wide * 2, b - FROM - wide * 0.3 * j], wide * (1.6 + r() * 1.2), wide * (0.8 + r() * 0.4), (r() - 0.5) * 1.1, misty(tone, under, 0.5).map((v, n) => v * (0.68 + 0.14 * j) + BROKEN[(r() * 4) | 0][n] * 0.18), r);
  }
}

function homes(x, k, r) {
  const { homes: count, tone, base, rise } = ROWS[k],
    deep = (ROWS[k + 1]?.base ?? H) - base + rise,
    wanted = Math.round((count * WIDE) / W),
    hamlets = Array.from({ length: 3 + Math.round(wanted / 7) }, () => [r() * WIDE, r()]),
    set = [];
  for (let i = 0; i < 9000 && set.length < wanted; i++) {
    const near = r() < 0.7 && hamlets[(r() * hamlets.length) | 0];
    const a = near ? near[0] + (r() + r() + r() - 1.5) * 76 : r() * WIDE;
    const b = crest(k, a) + (near ? 12 + near[1] * deep * 0.5 + (r() + r() - 1) * 20 : 10 + r() * deep * 0.55);
    if (a < 6 || a > WIDE - 6 || b < crest(k, a) + 9 || b > crest(k + 1, a) - 8) continue;
    if (set.every(([c, d]) => (a - c) ** 2 + ((b - d) * 1.7) ** 2 > (13 + k * 1.7) ** 2)) set.push([a, b]);
  }
  for (const [a, y] of set) {
    const b = y - FROM,
      bright = 0.8 + r() * 0.2,
      halo = x.createRadialGradient(a, b, 0, a, b, 13);
    halo.addColorStop(0, `rgba(214,138,70,${0.42 * bright})`);
    halo.addColorStop(1, 'rgba(214,138,70,0)');
    x.fillStyle = halo;
    x.fillRect(a - 13, b - 13, 26, 26);
    dab(x, [a, b], 8, 5, 0.04, tone.map((v) => v * 0.6 + 12), r);
    dab(x, [a, b - 3.4], 9, 1.8, -0.04, tone.map((v) => v * 1.5 + 14), r);
    dab(x, [a, b + 0.3], 2.7, 3, 0, WARM.map((v) => v * bright), r, 1);
  }
}

function land() {
  const x = cv(WIDE, H - FROM, { alpha: false }),
    r = rng(21);
  sky(x);
  ROWS.forEach((_, k) => {
    hill(x, k, r);
    homes(x, k, r);
  });
  return { ...placed(x.c, 0, FROM), scale: 1 };
}

const LAYERS = { hills: () => ({ land: land() }) };
