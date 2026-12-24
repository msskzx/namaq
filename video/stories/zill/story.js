const page = (d, s, o) => ({ d, s, f: 'Hf', ...o }),
  DAYLIGHT = { ink: '#1f130d', au: '#642a10' };
const STORY = {
  title: ['كيف مد الظل'],
  sub: 'سورة الفرقان، الآيات ٤٥ إلى ٤٩',
  ref: 'سورة الفرقان، الآيات ٤٥ إلى ٤٩',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2.4,
  fps: 15,
  flat: 1,
  tau: '#fff0d0',
  colors: { ink: '#fffaf0', gold: '#ffdc9c' },
  pages: { 0: page(9, 76), 1: page(7, 90, DAYLIGHT), 2: page(8, 90, DAYLIGHT), 3: page(11, 72), 4: page(10, 70), 5: page(11, 72, DAYLIGHT) },
  shots: [
    { n: 'shade' },
    { n: 'sun', from: [1, -0.6], fade: 0.9 },
    { n: 'drawn', from: [2, -0.4], fade: 0.8 },
    { n: 'night', from: [3, -0.6], fade: 1.4 },
    { n: 'wind', from: [4, -0.5], fade: 1.4 },
    { n: 'alive', from: [5, -0.5], fade: 1.4 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const shape = (x, P) => {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.closePath();
  x.fill();
};
const rolling = (y, amp, seed, long = 1) => (x) => {
  const P = [];
  for (let a = -20; a <= W + 20; a += 10) P.push([a, y + Math.sin((a * 0.0044) / long + seed) * amp + Math.sin((a * 0.011) / long + seed * 2.3) * amp * 0.36]);
  shape(x, [...P, [W + 20, H + 20], [-20, H + 20]]);
};
const palm = (cx, foot, tall, size, seed, green) => (relief, base) => {
  const r = rng(seed),
    top = foot - tall,
    lean = (r() - 0.5) * 40;
  relief.put(
    (x) => {
      const L = [],
        R = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24,
          a = cx + lean * Math.sin(t * 1.5),
          w = size * (0.052 + 0.02 * (1 - t) + 0.012 * (i % 2));
        L.push([a - w, foot - tall * t]);
        R.push([a + w, foot - tall * t]);
      }
      shape(x, [...L, ...R.reverse()]);
    },
    { base, bulge: 9, round: 4, colour: green && '#d9b993' },
  );
  const hx = cx + lean * Math.sin(1.5);
  for (const [j, angles] of [
    [-2.95, -2.2, -1.57, -0.92, -0.2],
    [-3.45, -2.62, -1.88, -1.26, -0.52, 0.31],
  ].entries())
    relief.put(
      (x) => {
        for (const q of angles) {
          const l = size * (0.95 + r() * 0.12);
          for (let i = 3; i <= 32; i++) {
            const t = i / 32,
              a = hx + Math.cos(q) * l * t,
              b = top + Math.sin(q) * l * t + l * 0.44 * t * t,
              along = Math.atan2(Math.sin(q) + 0.88 * t, Math.cos(q)),
              k = size * 0.23 * Math.pow(Math.sin(Math.PI * (0.12 + 0.8 * t)), 0.8);
            for (const side of [-1, 1]) {
              const p = along + side * lerp(0.95, 0.42, t);
              x.lineWidth = size * 0.019;
              x.beginPath();
              x.moveTo(a, b);
              x.lineTo(a + Math.cos(p) * k, b + Math.sin(p) * k + k * 0.16);
              x.stroke();
            }
            x.beginPath();
            x.arc(a, b, size * 0.016, 0, TAU);
            x.fill();
          }
        }
      },
      { base: base + 7 + j * 5, bulge: 5, round: 2, colour: green && ['#8fb07a', '#a9c78a'][j] },
    );
};
const house = (relief, a, foot, w, h, base) => {
  relief.put((x) => shape(x, [[a, foot], [a + w * 0.03, foot - h], [a + w * 0.97, foot - h], [a + w, foot]]), { base: base + 8, bulge: 5, round: 3 });
  relief.put(
    (x) => {
      for (let i = 0; i < Math.round(w / 34); i++) shape(x, [[a + w * 0.04 + i * 34, foot - h + 2], [a + w * 0.04 + i * 34 + 9, foot - h - 18], [a + w * 0.04 + i * 34 + 18, foot - h + 2]]);
    },
    { base: base + 9, bulge: 3, round: 2 },
  );
  relief.put(
    (x) => {
      const hole = (p, q, s, t) => {
        x.beginPath();
        x.moveTo(p - s, q);
        x.lineTo(p - s, q - t);
        x.quadraticCurveTo(p, q - t - s * 1.7, p + s, q - t);
        x.lineTo(p + s, q);
        x.fill();
      };
      if (w > 130) hole(a + w * 0.36, foot, 22, 66);
      for (let y = foot - h + 62; y < foot - 120; y += 78) for (const u of [0.26, 0.52, 0.78]) hole(a + w * u, y, 9, 20);
    },
    { base: base - 3, bulge: 0, round: 1 },
  );
};
let VILLAGE;
const village = () => {
  if (VILLAGE) return VILLAGE;
  const p = new Plaster(4);
  p.put(rolling(1250, 46, 0.6, 0.8), { base: 3, bulge: 5, round: 12 });
  p.put(rolling(1330, 34, 2.8), { base: 9, bulge: 6, round: 12 });
  p.put(rolling(1410, 16, 4.4), { base: 16, bulge: 5, round: 10 });
  house(p, 118, 1470, 150, 300, 17);
  house(p, 250, 1478, 210, 210, 21);
  palm(650, 1530, 390, 190, 5)(p, 26);
  palm(486, 1512, 250, 140, 8)(p, 24);
  p.put(rolling(1560, 18, 1.4), { base: 27, bulge: 6, round: 12 });
  palm(830, 1660, 330, 165, 12)(p, 37);
  p.put(rolling(1730, 24, 5.2), { base: 37, bulge: 8, round: 14 });
  p.put(
    (x) => {
      for (const [a, b, s] of [[330, 1690, 34], [386, 1702, 22], [560, 1850, 44], [640, 1868, 26], [180, 1830, 30]]) {
        x.beginPath();
        x.ellipse(a, b, s, s * 0.62, 0, 0, TAU);
        x.fill();
      }
    },
    { base: 40, bulge: 12, round: 7 },
  );
  return (VILLAGE = p.settle());
};
const SHADE = { height: 0.3, strength: 0, sun: [0, 0, 0], top: [0.27, 0.36, 0.52], foot: [0.6, 0.64, 0.74] },
  LOW = { height: 0.085, strength: 0.72, sun: [1, 0.78, 0.52], top: [0.62, 0.6, 0.67], foot: [0.42, 0.44, 0.58] },
  MORNING = { height: 0.2, strength: 0.62, sun: [1, 0.84, 0.62], top: [0.5, 0.52, 0.6], foot: [0.42, 0.45, 0.56] },
  HIGHER = { height: 0.42, strength: 0.58, sun: [1, 0.91, 0.76], top: [0.5, 0.53, 0.58], foot: [0.44, 0.47, 0.54] },
  HIGH = { height: 0.85, from: -0.7, strength: 0.52, sun: [1, 0.96, 0.87], top: [0.51, 0.54, 0.58], foot: [0.48, 0.5, 0.54] },
  NIGHT = { height: 0.5, from: -2.2, strength: 0.13, sun: [0.7, 0.82, 1], top: [0.07, 0.1, 0.21], foot: [0.14, 0.18, 0.32] };
const lightOn = (relief, state) => {
  relief.lamps ??= new Map();
  if (!relief.lamps.has(state)) relief.lamps.set(state, relief.lit(state));
  return relief.lamps.get(state);
};
const disc = () => {
  const x = cv(220, 220),
    g = x.createRadialGradient(100, 96, 10, 110, 110, 84);
  g.addColorStop(0, '#fffdf2');
  g.addColorStop(0.8, '#ffe9b8');
  g.addColorStop(1, '#f8cf8a');
  x.shadowColor = 'rgba(120,70,40,.4)';
  x.shadowBlur = 12;
  x.shadowOffsetX = -5;
  x.shadowOffsetY = 5;
  x.fillStyle = g;
  x.beginPath();
  x.arc(110, 110, 78, 0, TAU);
  x.fill();
  return placed(x.c, 0, 0);
};
const plain = (revived) => {
  const p = new Plaster(9);
  p.put(rolling(1270, 40, 3.1, 0.9), { base: 3, bulge: 5, round: 12, colour: revived && '#dfe3cf' });
  p.put(rolling(1370, 26, 0.4), { base: 10, bulge: 6, round: 12, colour: revived && '#c8d6ae' });
  p.put(rolling(1470, 16, 2.2), { base: 17, bulge: 6, round: 12, colour: revived ? '#b4c993' : '#e6d6c0' });
  if (revived) {
    p.put(
      (x) => {
        const L = [],
          R = [];
        for (let i = 0; i <= 40; i++) {
          const t = i / 40,
            a = 420 + Math.sin(t * 4) * 170 * (0.3 + t),
            w = 10 + t * 120;
          L.push([a - w, 1478 + Math.pow(t, 1.2) * 460]);
          R.push([a + w, 1478 + Math.pow(t, 1.2) * 460]);
        }
        shape(x, [...L, ...R.reverse()]);
      },
      { base: 13, bulge: 1, round: 4, colour: '#9cc3cf' },
    );
    palm(800, 1580, 330, 170, 21, true)(p, 25);
    palm(930, 1640, 250, 140, 26, true)(p, 27);
    palm(170, 1600, 280, 150, 33, true)(p, 25);
  }
  const r = rng(12);
  if (revived)
    for (const [j, [from, to, colour]] of [
      [1500, 1640, '#a4c07c'],
      [1640, 1780, '#8fb26a'],
      [1780, 1930, '#7ea35c'],
    ].entries())
      p.put(
        (x) => {
          for (let i = 0; i < 150; i++) {
            const a = r() * W,
              b = lerp(from, to, r()),
              t = Math.pow(cl((b - 1478) / 460), 0.83);
            if (Math.abs(a - 420 - Math.sin(t * 4) * 170 * (0.3 + t)) < 26 + t * 130) continue;
            const s = 16 + (b - 1480) * 0.075;
            for (const q of [-0.9, -0.4, 0.1, 0.55, 1]) {
              x.lineWidth = s * 0.17;
              x.beginPath();
              x.moveTo(a, b);
              x.quadraticCurveTo(a + q * s * 0.3, b - s * 0.8, a + q * s, b - s * (1.5 - Math.abs(q) * 0.4));
              x.stroke();
            }
          }
        },
        { base: 21 + j * 2, bulge: 4, round: 2, colour },
      );
  else
    p.put(
      (x) => {
        const rows = 9,
          corner = Array.from({ length: rows + 1 }, (_, j) => {
            const y = 1492 + Math.pow(j / rows, 1.5) * 460,
              wide = lerp(74, 210, j / rows);
            return Array.from({ length: 18 }, (_, i) => [540 + (i - 8.5 + (j % 2) * 0.5 + (r() - 0.5) * 0.8) * wide, y + (r() - 0.5) * wide * 0.5]);
          });
        const crack = (from, to, w) => {
          x.lineWidth = w;
          x.beginPath();
          x.moveTo(...from);
          for (let k = 1; k < 4; k++) x.lineTo(lerp(from[0], to[0], k / 4) + (r() - 0.5) * w * 4, lerp(from[1], to[1], k / 4) + (r() - 0.5) * w * 3);
          x.lineTo(...to);
          x.stroke();
        };
        corner.forEach((row, j) =>
          row.forEach((c, i) => {
            const w = lerp(1.6, 5, j / rows);
            if (row[i + 1] && r() < 0.78) crack(c, row[i + 1], w);
            const below = corner[j + 1]?.[i];
            if (below && r() < 0.62) crack(c, below, w);
          }),
        );
      },
      { base: 18, bulge: 0, round: 1 },
    );
  return p.settle();
};
let BARE_LAND;
const bareLand = () => (BARE_LAND ??= plain(false));
const RAINY = { height: 0.5, from: -1.2, strength: 0.16, sun: [0.8, 0.88, 1], top: [0.17, 0.24, 0.36], foot: [0.5, 0.49, 0.51] };
const billow = (w, h, colour, seed) => {
  const r = rng(seed),
    full = [w + 40, h + 40],
    high = new Float32Array(full[0] * full[1]),
    base = h + 14;
  for (let i = 0; i < 26; i++) {
    const u = -1 + (2 * (i + 0.5)) / 26,
      dome = Math.sqrt(1 - u * u) * (0.7 + 0.3 * Math.sin(u * 4 + seed)),
      s = h * (0.13 + dome * 0.19 + r() * 0.07),
      a = 20 + w / 2 + u * (w / 2 - s),
      b = base - s * 0.6 - Math.max(0, h - 1.7 * s) * dome * r();
    for (let y = Math.max(0, Math.floor(b - s)); y < Math.min(full[1], b + s); y++)
      for (let x = Math.max(0, Math.floor(a - s)); x < Math.min(full[0], a + s); x++) {
        const d = 1 - ((x - a) ** 2 + (y - b) ** 2) / (s * s);
        if (d > 0) high[y * full[0] + x] = Math.max(high[y * full[0] + x], Math.sqrt(d) * s * 0.62);
      }
  }
  const smooth = cv(...full),
    out = cv(...full),
    image = out.createImageData(...full),
    [red, green, blue] = hex(colour),
    at = (x, y) => high[cl(y, 0, full[1] - 1) * full[0] + cl(x, 0, full[0] - 1)];
  for (let pass = 0; pass < 3; pass++) {
    const next = new Float32Array(high.length);
    for (let y = 0; y < full[1]; y++) for (let x = 0; x < full[0]; x++) next[y * full[0] + x] = (at(x - 2, y) + at(x + 2, y) + at(x, y - 2) + at(x, y + 2) + at(x, y)) / 5;
    high.set(next);
  }
  for (let y = 0; y < full[1]; y++)
    for (let x = 0; x < full[0]; x++) {
      const k = y * full[0] + x,
        gx = at(x + 1, y) - at(x - 1, y),
        gy = at(x, y + 1) - at(x, y - 1),
        n = 1 / Math.sqrt(1 + (gx * gx + gy * gy) / 4),
        light = 0.5 + 0.34 * n + 0.3 * cl((gy * 0.42 - gx * 0.2) * n, -1, 1) - 0.16 * (y / full[1]) + (r() - 0.5) * 0.025;
      image.data.set([red * light * 1.25, green * light * 1.25, blue * light * 1.25, 255 * cl(high[k] / 5) * cl((base - y) / 5)], k * 4);
    }
  out.putImageData(image, 0, 0);
  smooth.shadowColor = 'rgba(14,20,38,.5)';
  smooth.shadowBlur = 14;
  smooth.shadowOffsetX = -4;
  smooth.shadowOffsetY = 7;
  smooth.drawImage(out.c, 0, 0);
  return smooth.c;
};
const LAYERS = {
  shade: () => ({ shade: lightOn(village(), SHADE) }),
  sun: () => ({ shade: lightOn(village(), SHADE), low: lightOn(village(), LOW), disc: disc() }),
  drawn: () => ({ low: lightOn(village(), LOW), morning: lightOn(village(), MORNING), higher: lightOn(village(), HIGHER), high: lightOn(village(), HIGH), disc: disc() }),
  night: () => ({ night: lightOn(village(), NIGHT), shade: lightOn(village(), SHADE) }),
  wind: () => ({
    bare: lightOn(bareLand(), RAINY),
    b0: placed(billow(680, 270, '#7d8aa0', 3), -110, 830),
    b1: placed(billow(760, 300, '#6d7b94', 5), 400, 810),
    b2: placed(billow(640, 230, '#8f9bae', 7), 200, 960),
  }),
  alive: () => ({ bare: lightOn(bareLand(), { ...MORNING, height: 0.3 }), green: lightOn(plain(true), { ...MORNING, height: 0.3 }) }),
};
const pick = rng(23),
  DROPS = Array.from({ length: 300 }, () => [pick(), pick(), 0.8 + pick() * 0.5, pick()]);
const sunAt = (pen, y) => {
  pen.glow(905, y, 560, [[255, 236, 190], [255, 214, 150], [255, 200, 140]], [0.5, 0.2, 0], [0, 0.35, 1]);
  pen.layer('disc', 1, 905 - 110, y - 110);
};
const FRAMES = {
  shade(pen, { grown, length }) {
    pen.layer('shade');
    pen.glow(1000, 1290, 760, [[255, 214, 170], [240, 180, 160], [200, 170, 190]], [0.34 * ease(grown / length), 0.14 * ease(grown / length), 0], [0, 0.4, 1]);
  },
  sun(pen, { grown }) {
    const up = ease(grown / 4.5);
    pen.layer('shade');
    pen.layer('low', up);
    pen.glow(1000, 1290, 760, [[255, 214, 170], [240, 180, 160], [200, 170, 190]], [0.34 * (1 - up), 0.14 * (1 - up), 0], [0, 0.4, 1]);
    pen.within(905, 1150, 1, 1, 0, () => pen.layer('disc', ease(grown / 2.2), 905 - 110, 1150 - 110 - 40 * up));
    pen.glow(905, 1110, 560, [[255, 236, 190], [255, 214, 150], [255, 200, 140]], [0.5 * up, 0.2 * up, 0], [0, 0.35, 1]);
  },
  drawn(pen, { grown, length }) {
    const up = grown / (length * 0.9);
    pen.layer('low');
    pen.layer('morning', ease(up * 3));
    pen.layer('higher', ease(up * 3 - 1));
    pen.layer('high', ease(up * 3 - 2));
    sunAt(pen, 1110 - 160 * ease(up));
  },
  night(pen, { grown, length }) {
    pen.layer('night');
    const day = ease((grown - length * 0.66) / (length * 0.3));
    pen.layer('shade', day);
    pen.glow(1000, 1290, 760, [[255, 214, 170], [240, 180, 160], [200, 170, 190]], [0.4 * day, 0.17 * day, 0], [0, 0.4, 1]);
  },
  wind(pen, { grown, clock, wind }) {
    pen.layer('bare');
    const come = (wait) => ease((grown - wait) / 5);
    const falling = ease((grown - 5) / 2.5),
      ends = [];
    for (const [u, phase, speed, first] of DROPS) {
      if (first > falling) continue;
      const down = (phase + clock * speed * 0.6) % 1,
        y = 1120 + down * 800,
        x = u * 1240 - 60 - down * (90 - wind * 800),
        l = 40 + speed * 36;
      ends.push(x, y, x - l * (0.12 - wind), y + l);
    }
    pen.streaks(ends, 3, [232, 242, 250], 0.6);
    pen.layer('b0', 1, -760 * (1 - come(0)) + Math.sin(clock * 0.3) * 10 + wind * 160);
    pen.layer('b1', 1, -1240 * (1 - come(0.8)) - Math.sin(clock * 0.26) * 12 + wind * 200);
    pen.layer('b2', 1, -980 * (1 - come(1.6)) + Math.sin(clock * 0.22) * 14 + wind * 240);
  },
  alive(pen, { grown }) {
    pen.layer('bare');
    pen.layer('green', ease((grown - 0.8) / 5));
  },
};
const SCENES = live(LAYERS, FRAMES);
