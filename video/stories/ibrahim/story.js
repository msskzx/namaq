const page = (d, s) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['كشجرة طيبة'],
  sub: 'سورة إبراهيم، الآيات ٢٤ إلى ٢٦',
  ref: 'سورة إبراهيم، الآيات ٢٤ إلى ٢٦',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2,
  fps: 15,
  shade: '8,38,46',
  colors: { ink: '#fff6e2', gold: '#ffe0a8' },
  pages: { 0: page(9, 78), 1: page(8, 88), 2: page(11, 68), 3: page(10, 70) },
  shots: [
    { n: 'palm', shade: 0.95 },
    { n: 'root', from: [1, -0.5], fade: 1.3, shade: 1 },
    { n: 'fruit', from: [2, -0.5], fade: 1.3, shade: 1 },
    { n: 'cut', from: [3, -0.5], fade: 1.3, shade: 1 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const GREENS = [
  ['#0f4a44', '#1b6450', '#0a3338', '#4f9a63'],
  ['#1c6b4f', '#2f8757', '#0f4a44', '#a4c86a'],
  ['#2b8054', '#4ba05c', '#14564a', '#d3dc7c'],
];
function frond(x, cx, cy, angle, length, droop, [low, high, dark, light], seed) {
  const r = rng(seed),
    at = (t) => [cx + Math.cos(angle) * length * t, cy + Math.sin(angle) * length * t + droop * t * t],
    width = length * 0.017;
  for (let i = 0; i < 46; i++) {
    const t = 0.1 + (i / 45) * 0.9,
      [a, b] = at(t),
      [a2, b2] = at(t + 0.02),
      along = Math.atan2(b2 - b, a2 - a),
      l = length * 0.29 * Math.pow(Math.sin(Math.PI * (0.13 + 0.8 * t)), 0.75) * (0.9 + r() * 0.2);
    for (const side of [-1, 1]) {
      const q = along + side * lerp(0.95, 0.42, t) + (r() - 0.5) * 0.08,
        ex = a + Math.cos(q) * l,
        ey = b + Math.sin(q) * l + l * 0.2,
        mx = a + Math.cos(q) * l * 0.45,
        my = b + Math.sin(q) * l * 0.45 + l * 0.03,
        k = width * (0.75 + 0.35 * Math.sin(Math.PI * t));
      const upper = Math.sin(q) < Math.sin(along);
      fillPath(
        x,
        [
          [a, b],
          [mx - Math.sin(q) * k * 0.6, my + Math.cos(q) * k * 0.6],
          [ex, ey],
          [mx + Math.sin(q) * k * 0.6, my - Math.cos(q) * k * 0.6],
        ],
        mix(upper ? high : low, upper ? light : dark, r() * 0.5),
      );
    }
  }
  x.strokeStyle = light;
  x.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const [a, b] = at(i / 24),
      [a2, b2] = at((i + 1) / 24);
    x.lineWidth = lerp(length * 0.024, 2, i / 24);
    x.beginPath();
    x.moveTo(a, b);
    x.lineTo(a2, b2);
    x.stroke();
  }
}
const FRONDS = {
  back: [0, [-2.9, -2.46, -2.02, -1.57, -1.12, -0.68, -0.24], 1.02, 0.26],
  left: [1, [-3.62, -3.16, -2.72, -2.24], 1.06, 0.46],
  right: [1, [0.48, 0.02, -0.42, -0.9], 1.06, 0.46],
  front: [2, [-1.84, -1.3, -2.56, -0.58], 0.78, 0.34],
};
function crown(cx, cy, size, seed) {
  return Object.fromEntries(
    Object.entries(FRONDS).map(([name, [tone, angles, reach, droop]], k) => [
      name,
      sheet((x) => {
        const r = rng(seed + k);
        angles.forEach((angle, i) => frond(x, cx, cy, angle + (r() - 0.5) * 0.12, size * reach * (0.92 + r() * 0.14), size * droop * (0.85 + r() * 0.3), GREENS[tone], seed + k * 20 + i));
        const box = [cx - size * 1.3, cy - size * 1.3, size * 2.6, size * 2.8];
        speck(x, '#062a30', 90000, 2.6, seed + k + 60, (a, b) => 0.75 * Math.exp(-Math.hypot(a - cx, b - cy) / (size * 0.3)) + 0.2 * cl((b - cy) / size), box);
        speck(x, '#f6e79a', 60000, 2.4, seed + k + 70, (a, b) => 0.4 * cl((cx + size * 0.4 - a + (cy - b) * 1.1) / size / 1.8), box);
      }),
    ]),
  );
}
const trunkLine = (cx, cy, foot, lean) => (t) => [cx + lean * Math.sin(t * 1.5) , lerp(cy, foot, t)];
const trunk = (cx, cy, foot, w, lean, seed) =>
  sheet((x) => {
    const at = trunkLine(cx, cy, foot, lean),
      n = Math.round((foot - cy) / (w * 0.27)),
      half = (t) => w * (0.5 + 0.1 * t + 0.34 * Math.pow(cl((t - 0.93) / 0.07), 2)),
      L = [],
      R = [];
    for (let i = 0; i <= 60; i++) {
      const [a, b] = at(i / 60);
      L.push([a - half(i / 60), b]);
      R.push([a + half(i / 60), b]);
    }
    fillPath(x, [...L, ...R.reverse()], '#8a5638');
    for (let i = n; i >= 0; i--) {
      const t = i / n,
        [a, b] = at(t),
        h = half(t),
        odd = i % 2;
      for (let k = -2; k <= 2; k++) {
        const u = (k + (odd ? 0.5 : 0)) / 2.2;
        if (Math.abs(u) > 1.02) continue;
        const px = a + Math.sin(cl(u, -1, 1) * 1.45) * h * 0.96,
          pw = h * 0.42 * Math.cos(u * 1.1);
        fillPath(
          x,
          [
            [px - pw, b - w * 0.16],
            [px, b - w * 0.3],
            [px + pw, b - w * 0.16],
            [px + pw * 0.2, b + w * 0.2],
            [px - pw * 0.2, b + w * 0.2],
          ],
          mix(u < 0.1 ? '#c98a55' : '#94593c', '#6e3f30', cl(u * 0.5 + 0.35 + ((i * 7 + k * 3) % 5) * 0.06)),
        );
      }
    }
    const box = [cx - w * 1.4 - Math.abs(lean), cy, w * 2.8 + 2 * Math.abs(lean), foot - cy + 10],
      side = (a, b) => (a - at(cl((b - cy) / (foot - cy)))[0]) / w;
    speck(x, '#3a1f2a', 46000, 2.6, seed, (a, b) => 0.75 * cl(side(a, b) * 1.4 + 0.12) + 0.8 * Math.exp(-(b - cy) / (w * 1.1)), box);
    speck(x, '#ffd99a', 30000, 2.4, seed + 1, (a, b) => 0.5 * cl(-side(a, b) * 1.7 - 0.2), box);
  });
const DATES = { young: ['#7fa94f', '#4d7f45', '#cfe08a'], yellow: ['#eaa93a', '#bd6f25', '#ffe08a'], ripe: ['#8f3a26', '#56202a', '#e58a55'] };
const bunches = (cx, cy, size, colours) =>
  sheet((x) => {
    const r = rng(77),
      [body, dark, light] = colours;
    for (const [way, far, drop] of [
      [-1, 0.5, 0.36],
      [1, 0.52, 0.4],
      [-1, 0.24, 0.6],
      [1, 0.22, 0.64],
    ]) {
      const hx = cx + way * far * size,
        hy = cy + drop * size * 0.42;
      x.strokeStyle = '#e39a3c';
      x.lineCap = 'round';
      x.lineWidth = size * 0.028;
      x.beginPath();
      x.moveTo(cx + way * size * 0.04, cy);
      x.quadraticCurveTo(cx + way * far * size * 0.9, cy - size * 0.05, hx, hy);
      x.stroke();
      const strands = Array.from({ length: 17 }, (_, i) => (i / 16 - 0.5) * 2);
      strands.sort((a, b) => Math.abs(b) - Math.abs(a));
      for (const u of strands) {
        const l = size * (0.44 - Math.abs(u) * 0.13) * (0.9 + r() * 0.2),
          point = (t) => [hx + u * size * 0.15 * Math.sin(t * 1.9), hy + l * t];
        x.lineWidth = 2.5;
        x.beginPath();
        for (let t = 0; t <= 1; t += 0.1) x.lineTo(...point(t));
        x.stroke();
        for (let t = 0.2; t <= 1; t += 0.085) {
          const [a, b] = point(t),
            s = size * 0.026,
            off = (r() - 0.5) * s * 1.5;
          x.fillStyle = mix(body, dark, 0.15 + r() * 0.45 + Math.abs(u) * 0.2);
          x.beginPath();
          x.ellipse(a + off, b, s * 0.78, s * 1.22, (r() - 0.5) * 0.7, 0, TAU);
          x.fill();
          x.fillStyle = light;
          x.globalAlpha = 0.75;
          x.beginPath();
          x.ellipse(a + off - s * 0.26, b - s * 0.42, s * 0.17, s * 0.36, 0.3, 0, TAU);
          x.fill();
          x.globalAlpha = 1;
        }
      }
      speck(x, '#2a1226', 9000, 2.4, 80 + way + far * 100, (a, b) => 0.5 * cl((a - hx) / (size * 0.16)), [hx - size * 0.2, hy, size * 0.4, size * 0.55]);
    }
  });
const GROUND = 1440;
const soil = (seed, top = GROUND) =>
  sheet((x) => {
    const surface = swell(top, 7, seed);
    dune(x, surface, '#8f4c35', '#2c1620', '#f2b46c', seed, 560);
    const r = rng(seed + 9);
    for (const [deep, colour] of [
      [150, '#6f3830'],
      [300, '#4f2830'],
    ]) {
      const line = swell(top + deep, 16, seed + deep),
        P = [];
      for (let a = -10; a <= W + 10; a += 12) P.push([a, line(a)]);
      const own = cv(W, H);
      fillPath(own, [...P, [W + 10, H], [-10, H]], colour);
      speck(own, '#1f0f1c', 110000, 2, seed + deep + 1, (a, b) => 0.7 * cl((b - line(a)) / 300), [0, top + deep - 30, W, H - top - deep + 30]);
      speck(own, '#b9674a', 40000, 1.9, seed + deep + 2, (a, b) => 0.6 * Math.exp(-(b - line(a)) / 34), [0, top + deep - 30, W, 160]);
      x.drawImage(own.c, 0, 0);
    }
    for (let i = 0; i < 26; i++) {
      const a = r() * W,
        b = top + 60 + r() * 400,
        s = 7 + r() * 18;
      const own = cv(80, 60);
      own.fillStyle = mix('#a8705a', '#5b3a40', r());
      own.beginPath();
      own.ellipse(40, 30, s, s * 0.62, (r() - 0.5) * 0.6, 0, TAU);
      own.fill();
      speck(own, '#2c1620', 900, 2.4, i, (p, q) => cl((q - 24) / 22), [0, 0, 80, 60]);
      x.drawImage(own.c, a - 40, b - 30);
    }
  });
const roots = (cx, seed) =>
  sheet((x) => {
    const r = rng(seed);
    x.lineCap = 'round';
    const grow = (a, b, q, w, left) => {
      while (left > 0 && w > 1.3) {
        const a2 = a + Math.cos(q) * 14,
          b2 = b + Math.sin(q) * 14;
        x.lineWidth = w;
        x.strokeStyle = mix('#f0bd7c', '#a8623f', cl((b - GROUND) / 480));
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a2, b2);
        x.stroke();
        if (r() < 0.055 && w > 2.4) grow(a2, b2, q + (r() < 0.5 ? -1 : 1) * (0.4 + r() * 0.4), w * 0.55, left * 0.55);
        a = a2;
        b = b2;
        q += (r() - 0.5) * 0.24 + (Math.PI / 2 - q) * 0.018;
        w *= 0.972;
        left -= 14;
      }
    };
    for (let i = 0; i < 19; i++) {
      const u = i / 18;
      grow(cx + (u - 0.5) * 120, GROUND - 6, lerp(Math.PI - 0.32, 0.32, u), 11 + 7 * Math.sin(u * Math.PI), 330 + Math.sin(u * Math.PI) * 190);
    }
    speck(x, '#3a1a24', 60000, 2.4, seed + 1, (a, b) => 0.5 * cl((b - GROUND) / 420), [0, GROUND, W, H - GROUND]);
  });
function gourd(x, a, b, s, seed) {
  const own = cv(s * 2 + 8, s * 2 + 8),
    m = s + 4;
  own.fillStyle = '#d8b84e';
  own.beginPath();
  own.arc(m, m, s, 0, TAU);
  own.fill();
  own.globalCompositeOperation = 'source-atop';
  for (let k = -3; k <= 3; k++) {
    own.strokeStyle = '#5f7a3c';
    own.lineWidth = s * 0.13 * Math.cos(k * 0.36);
    own.beginPath();
    for (let t = -1; t <= 1.01; t += 0.1) own.lineTo(m + Math.sin(k * 0.45) * s * Math.cos(t * 1.5) + Math.sin(t * 17 + k) * s * 0.03, m + Math.sin(t * 1.55) * s);
    own.stroke();
  }
  own.globalCompositeOperation = 'source-over';
  speck(own, '#5a4a2c', 7000, 2.2, seed, (p, q) => 0.6 * cl((p - m) / s * 0.6 + ((q - m) / s) * 0.7 + 0.1), [0, 0, 2 * m, 2 * m]);
  speck(own, '#fff0b4', 5000, 2.4, seed + 1, (p, q) => 0.8 * cl(0.75 - Math.hypot(p - m + s * 0.4, q - m + s * 0.45) / (s * 0.6)), [0, 0, 2 * m, 2 * m]);
  x.drawImage(own.c, a - m, b - m);
}
function vineLeaf(x, a, b, s, q, r) {
  const P = [];
  for (let i = 0; i <= 60; i++) {
    const t = (i / 60) * TAU,
      lobe = 0.2 + 0.8 * Math.pow(Math.abs(Math.cos(t * 2.5)), 1.5) * (0.6 + 0.4 * Math.cos(t));
    P.push([a + Math.cos(t + q) * s * lobe, b + Math.sin(t + q) * s * lobe * 0.8]);
  }
  fillPath(x, P, mix(r() < 0.5 ? '#94a653' : '#6d8a4a', '#c0a052', r() * 0.45));
  x.strokeStyle = '#c9c078';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(a, b);
  x.lineTo(a + Math.cos(q) * s * 0.8, b + Math.sin(q) * s * 0.64);
  x.stroke();
}
const VINE = { x: 520, y: 1392 };
const vine = () =>
  sheet((x) => {
    const r = rng(12);
    x.lineCap = 'round';
    const runner = (from, q, l, bend, seed) => {
      const own = rng(seed);
      let [a, b] = from;
      const marks = [];
      for (let i = 0; i < l; i++) {
        const a2 = a + Math.cos(q) * 16,
          b2 = Math.min(1428, b + Math.sin(q) * 16);
        x.strokeStyle = '#8b8a4a';
        x.lineWidth = lerp(11, 3, i / l);
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a2, b2);
        x.stroke();
        a = a2;
        b = b2;
        q += bend + (own() - 0.5) * 0.3;
        if (i % 3 === 2) marks.push([a, b, q]);
      }
      marks.forEach(([p, t, along], i) => vineLeaf(x, p, t - 12, 54 + own() * 20, along + (i % 2 ? 1 : -1) * (0.8 + own() * 0.5), own));
    };
    runner([660, 1372], -2.85, 26, -0.012, 3);
    runner([660, 1376], 2.98, 20, 0.02, 5);
    runner([660, 1372], -2.5, 15, -0.05, 8);
    gourd(x, 330, 1378, 56, 21);
    gourd(x, 512, 1366, 66, 22);
    gourd(x, 205, 1390, 42, 23);
    for (let i = 0; i < 9; i++) {
      let a = 660,
        b = 1374,
        q = -0.75 + i * 0.17,
        w = i === 4 ? 17 : 8;
      while (w > 1.4) {
        const a2 = a + Math.cos(q) * 11,
          b2 = b + Math.sin(q) * 11;
        x.strokeStyle = mix('#e2b483', '#8f5a3e', r());
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a2, b2);
        x.stroke();
        a = a2;
        b = b2;
        q += (r() - 0.5) * 0.34;
        w *= i === 4 ? 0.93 : 0.9;
      }
    }
    speck(x, '#33261f', 50000, 2, 31, (a, b) => 0.5 * cl((b - 1370) / 160), [60, 1240, 860, 210]);
  });
const LAYERS = {
  palm() {
    return {
      sky: dottedSky(['#0d3c49', '#1d5f68', '#5f978a', '#e8c188', '#f6b275'], 1),
      hills: sheet((x) => {
        dune(x, swell(1330, 34, 2), '#7fa08a', '#3f7070', '#f8d9a0', 11, 160);
        dune(x, swell(1392, 26, 5), '#c98f5e', '#7a4a4a', '#ffe0a4', 13, 200);
      }),
      land: sheet((x) => {
        dune(x, swell(1470, 20, 1.2), '#c67a4a', '#5e2f38', '#ffd592', 15, 420);
        dune(x, swell(1690, 34, 3.4), '#9a5340', '#3a1c2c', '#f0ad6a', 17, 300);
      }),
      trunk: trunk(560, 1085, 1492, 46, 16, 3),
      ...crown(560, 1085, 250, 100),
      dates: bunches(560, 1085, 250, DATES.yellow),
    };
  },
  root() {
    return {
      sky: dottedSky(['#0f4a5c', '#23727c', '#64a79c', '#b9d3a8', '#f3dfa8'], 3),
      hills: sheet((x) => dune(x, swell(1380, 30, 4), '#8fb39a', '#4b8580', '#f7eab6', 19, 160)),
      soil: soil(1),
      roots: roots(548, 5),
      trunk: trunk(540, 1075, GROUND + 14, 70, 14, 5),
      ...crown(540, 1075, 300, 200),
      dates: bunches(540, 1075, 300, DATES.yellow),
    };
  },
  fruit() {
    const sky = dottedSky(['#17505a', '#3c7f76', '#a3b27c', '#f0c67c', '#f2a763'], 7);
    return {
      sky,
      land: sheet((x) => dune(x, swell(1730, 26, 2.2), '#a8623f', '#4a2530', '#ffc981', 23, 240)),
      trunk: trunk(540, 1275, 1960, 128, 10, 9),
      ...crown(540, 1275, 520, 300),
      young: bunches(540, 1290, 520, DATES.young),
      yellow: bunches(540, 1290, 520, DATES.yellow),
      ripe: bunches(540, 1290, 520, DATES.ripe),
    };
  },
  cut() {
    return {
      sky: dottedSky(['#1b2933', '#28353b', '#343a3f', '#7d5e4e', '#dcae80'], 9),
      hills: sheet((x) => dune(x, swell(1385, 24, 6), '#b08a6c', '#75605c', '#ecc99a', 25, 160)),
      soil: soil(4),
      vine: vine(),
    };
  },
};
const sway = (pen, cx, cy, clock, wind, size = 1) => {
  const move = (name, k, phase) =>
    pen.within(cx, cy, 1, 1 + Math.sin(clock * 0.8 + phase) * 0.012 * size, Math.sin(clock * 0.65 + phase) * 0.02 * k * size - wind * k, () => pen.layer(name));
  move('back', 0.7, 0);
  return { left: () => move('left', 1, 0.9), right: () => move('right', 1, 1.6), front: () => move('front', 0.8, 2.3) };
};
const whole = (pen, cx, cy, clock, wind) => {
  const part = sway(pen, cx, cy, clock, wind);
  pen.layer('trunk');
  part.left();
  part.right();
  pen.within(cx, cy, 1, 1, Math.sin(clock * 0.7 + 1) * 0.012 - wind * 0.5, () => pen.layer('dates'));
  part.front();
};
const FRAMES = {
  palm(pen, { grown, length, clock, wind }) {
    const up = ease(grown / length);
    pen.layer('sky');
    pen.glow(250, 1345 - 90 * up, 620, [[255, 226, 160], [255, 196, 120], [240, 160, 100]], [0.5 + 0.2 * up, 0.2, 0], [0, 0.35, 1]);
    pen.dot(250, 1370 - 130 * up, 52, [255, 240, 205], 1);
    pen.layer('hills');
    pen.within(540, 1480, 1.05 - 0.05 * up, 1.05 - 0.05 * up, 0, () => {
      pen.layer('land');
      whole(pen, 560, 1085, clock, wind);
    });
  },
  root(pen, { grown, length, clock, wind }) {
    const near = 1.05 - 0.05 * ease(grown / length);
    pen.layer('sky');
    pen.within(540, GROUND, near, near, 0, () => {
      pen.layer('hills');
      pen.layer('soil');
      pen.layer('roots', ease((grown - 0.4) / 3.4));
      whole(pen, 540, 1075, clock, wind);
    });
  },
  fruit(pen, { grown, clock, wind }) {
    pen.layer('sky');
    pen.layer('land');
    const part = sway(pen, 540, 1275, clock, wind, 0.7);
    pen.layer('trunk');
    part.left();
    part.right();
    pen.within(540, 1290, 1, 1, Math.sin(clock * 0.7 + 1) * 0.008 - wind * 0.5, () => {
      pen.layer('young');
      pen.layer('yellow', ease((grown - 1.5) / 3));
      pen.layer('ripe', ease((grown - 5.5) / 3.5));
    });
    part.front();
  },
  cut(pen, { grown, length, clock, wind }) {
    const gone = ease((grown - 1.2) / (length - 1.2));
    pen.layer('sky');
    pen.layer('hills');
    pen.layer('soil');
    pen.within(520, 1430, 1, 1, Math.sin(clock * 0.9) * 0.03 - wind * 2, () => {
      pen.layer('vine', 1, -60 * gone, Math.sin(clock * 0.9) * 2);
      pen.layer('vine', gone * 0.45, -60 * gone, Math.sin(clock * 0.9) * 2, 'withered');
    });
  },
};
const SCENES = live(LAYERS, FRAMES);
