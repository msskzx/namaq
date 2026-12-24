const page = (d, s, o) => ({ d, s, f: 'Hf', ...o });
const STORY = {
  title: ['في موج كالجبال'],
  sub: 'سورة هود، الآيات ٤٢ إلى ٤٤',
  ref: 'سورة هود، الآيات ٤٢ إلى ٤٤',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2.4,
  fps: 15,
  flat: 1,
  colors: { ink: '#fff7e6', gold: '#ffdfae' },
  pages: { 0: page(9, 90), 1: page(10, 74), 2: page(11, 72), 3: page(8, 88), 4: page(10, 76), 5: page(10, 84) },
  shots: [
    { n: 'waves' },
    { n: 'apart', from: [1, -0.5], fade: 1.3 },
    { n: 'covered', from: [3, -0.5], fade: 1.2 },
    { n: 'swallow', from: [4, -0.5], fade: 1.3 },
    { n: 'judi', from: [5, -0.5], fade: 1.4 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const CREAM = '#f6e8c8',
  CORAL = '#e0785a',
  OCHRE = '#e3a84c',
  AQUA = '#7fc0bd',
  SEA = [
    ['#4c8f9c', '#2c6680', '#1b4666'],
    ['#2f7088', '#1f5070', '#143757'],
    ['#235a78', '#184262', '#102d4b'],
    ['#1a4766', '#123352', '#0c223d'],
  ],
  PLANS = [
    [['line', 14, AQUA, 4], ['dots', 34, CREAM], ['scales', 62, AQUA, 5], ['dots', 34, OCHRE], ['line', 14, CREAM, 3], ['chevrons', 52, AQUA, 5], ['dots', 34, CREAM], ['curls', 84, AQUA, 5], ['dots', 34, AQUA], ['scales', 62, AQUA, 5]],
    [['line', 14, CREAM, 4], ['curls', 86, AQUA, 5], ['line', 14, OCHRE, 4], ['leaves', 56, CREAM], ['line', 14, AQUA, 4], ['scales', 70, AQUA, 5], ['dots', 34, CREAM], ['rings', 52, AQUA, 4], ['line', 12, CREAM, 3], ['chevrons', 60, AQUA, 5]],
    [['line', 12, OCHRE, 4], ['chevrons', 50, CREAM, 5], ['line', 12, AQUA, 4], ['rings', 58, AQUA, 5], ['leaves', 54, AQUA], ['line', 14, CREAM, 3], ['curls', 92, AQUA, 5], ['dots', 36, OCHRE], ['scales', 70, AQUA, 5]],
    [['line', 14, AQUA, 4], ['scales', 84, CREAM, 5], ['dots', 36, OCHRE], ['line', 14, AQUA, 4], ['leaves', 64, AQUA], ['curls', 98, AQUA, 6], ['line', 14, CREAM, 3], ['rings', 60, AQUA, 5]],
  ];
const WIDE = { left: -300, right: W + 300 };
const wave = (y, amp, long, at, tone, sharp) => layerOf((x) => band(x, surge(y, amp, long, at, sharp), SEA[tone], PLANS[tone], { ...WIDE, seed: at, foot: H + 160 }), W + 600, H + 160, -300, 0);
const EARTHEN = [
  [['line', 14, CREAM, 4], ['leaves', 60, OCHRE], ['line', 14, CORAL, 4], ['chevrons', 62, CREAM, 5], ['dots', 36, CORAL], ['rings', 60, OCHRE, 5], ['line', 14, CREAM, 3], ['leaves', 64, CORAL], ['dots', 36, CREAM], ['chevrons', 62, OCHRE, 5], ['line', 14, CORAL, 4], ['rings', 64, CREAM, 5], ['leaves', 60, OCHRE], ['dots', 36, CORAL]],
];
const mound = (cx, y, wide, power = 2.6) => (a) => y * Math.exp(-Math.pow(Math.abs((a - cx) / wide), power)) * -1 + H + 30 + Math.sin(a * 0.02 + cx) * 6;
const peak = (cx, tall, wide, colours, seed) => layerOf((x) => band(x, mound(cx, tall, wide), colours, EARTHEN[0], { ...WIDE, seed }), W + 600, H + 40, -300, 0);
const SHIP = [540, 1200];
const ship = (s = 1) =>
  layerOf(
    (x) => {
      x.translate(...SHIP);
      x.scale(s, s);
      const deck = (u) => -34 * Math.pow(Math.abs(u), 2.4) - (u > 0 ? 26 : 14) * Math.pow(Math.abs(u), 6),
        keel = (u) => 128 * Math.pow(1 - Math.pow(Math.abs(u), 2.8), 0.6);
      const up = [],
        low = [];
      for (let i = 0; i <= 60; i++) {
        const u = -1 + i / 30;
        up.push([u * 290, deck(u)]);
        low.push([u * 262, deck(u) + keel(u)]);
      }
      const hull = [...up, ...[...low].reverse()];
      const house = [[-150, -8], [-140, -112], [142, -112], [152, -8]];
      path(x, house);
      x.fillStyle = '#b5633f';
      x.fill();
      x.save();
      path(x, house);
      x.clip();
      for (let i = -4; i <= 4; i++) {
        x.fillStyle = i % 2 ? '#c97a4c' : '#a5573a';
        x.fillRect(i * 34 - 17, -120, 32, 130);
        x.fillStyle = CREAM;
        x.beginPath();
        x.arc(i * 34 - 1, -64, 6, 0, TAU);
        x.fill();
      }
      x.restore();
      const roof = [[-184, -106], [-120, -158], [0, -176], [120, -158], [186, -106]];
      path(x, roof);
      x.fillStyle = OCHRE;
      x.fill();
      x.strokeStyle = CREAM;
      x.lineWidth = 5;
      x.stroke();
      x.strokeStyle = '#8c4a30';
      x.lineWidth = 4;
      for (let i = -4; i <= 4; i++) MOTIFS.scales(x, i * 32, -128, 34);
      path(x, hull);
      x.fillStyle = '#7c3f2c';
      x.fill();
      x.save();
      path(x, hull);
      x.clip();
      for (let row = 0; row < 6; row++) {
        const P = [];
        for (let i = 0; i <= 60; i++) {
          const u = -1 + i / 30;
          P.push([u * 290, deck(u) + row * 25]);
        }
        path(x, [...P, ...P.map(([a, b]) => [a, b + 25]).reverse()]);
        x.fillStyle = ['#c5703f', '#a85a37', '#d68a4c', '#94492f', '#b5633f', '#8a432c'][row];
        x.fill();
        path(x, P, false);
        x.strokeStyle = '#5a2b22';
        x.lineWidth = 3;
        x.stroke();
        x.fillStyle = row % 2 ? OCHRE : CREAM;
        for (let i = 3; i < 60; i += 6) {
          x.beginPath();
          x.arc(P[i][0] + (row % 2) * 14, P[i][1] + 13, 3.6, 0, TAU);
          x.fill();
        }
      }
      x.restore();
      path(x, up, false);
      x.strokeStyle = CREAM;
      x.lineWidth = 9;
      x.stroke();
      path(x, low, false);
      x.strokeStyle = '#4a221d';
      x.lineWidth = 5;
      x.stroke();
    },
    760,
    420,
    160,
    980,
  );
const DARK = [[0, '#131c3a'], [0.4, '#25365c'], [0.62, '#5a6b86'], [0.8, '#a99a94'], [1, '#a99a94']];
const clouds = (seed, tones) =>
  layerOf(
    (x) => {
      const r = rng(seed);
      for (let i = 0; i < 6; i++) {
        const cx = -200 + i * 290 + r() * 80,
          cy = 850 + (i % 2) * 60,
          s = 120 + r() * 40;
        for (const [k, c] of [
          [1, tones[0]],
          [0.72, tones[1]],
          [0.44, tones[2]],
          [0.2, tones[3]],
        ])
          for (const [dx, dy, m] of [
            [-1, 0.12, 0.72],
            [0, 0, 1],
            [1.05, 0.1, 0.78],
          ]) {
            x.beginPath();
            x.arc(cx + dx * s, cy + dy * s, s * m * k, Math.PI, TAU);
            x.closePath();
            x.fillStyle = c;
            x.fill();
          }
      }
      paintGrain(x, seed, [-300, 700, W + 600, 300], 5000);
    },
    W + 600,
    400,
    -300,
    640,
  );
const RAIN_R = rng(19),
  DROPS = Array.from({ length: 230 }, () => [RAIN_R(), RAIN_R(), 0.8 + RAIN_R() * 0.5, RAIN_R()]);
const LAYERS = {
  waves() {
    return {
      sky: wash(DARK, 1),
      clouds: clouds(3, ['#1c2a4c', '#2c3f66', '#40587e', '#5f7a98']),
      w0: wave(1420, 330, 760, 160, 0),
      w1: wave(1500, 260, 690, 900, 1),
      ship: ship(0.9),
      w2: wave(1600, 200, 640, 300, 2),
      w3: wave(1790, 170, 720, 760, 3),
    };
  },
  apart() {
    return {
      sky: wash(DARK, 2),
      clouds: clouds(5, ['#1c2a4c', '#2c3f66', '#40587e', '#5f7a98']),
      peak: peak(800, 860, 270, ['#a4553d', '#7c3b34', '#512a33'], 3),
      w0: wave(1500, 120, 620, 420, 0),
      ship: ship(0.42),
      w1: wave(1580, 120, 560, 200, 1),
      w2: wave(1690, 120, 600, 700, 2),
      w3: wave(1830, 110, 660, 320, 3),
    };
  },
  covered() {
    return {
      sky: wash([[0, '#0f1732'], [0.45, '#1f2e52'], [0.68, '#4a5c7a'], [1, '#6f7788']], 4),
      clouds: clouds(7, ['#17233f', '#243557', '#364c70', '#4f6988']),
      peak: peak(800, 860, 270, ['#7c4038', '#5d2f33', '#3e2330'], 3),
      w0: wave(1500, 470, 1500, 760, 0, 2.2),
      w1: wave(1560, 240, 760, 180, 1),
      w2: wave(1680, 190, 700, 640, 2),
      w3: wave(1830, 150, 760, 300, 3),
    };
  },
  swallow() {
    return {
      sky: wash([[0, '#1a3a5c'], [0.42, '#35688a'], [0.6, '#8fb2b2'], [0.76, '#efd6a6'], [1, '#efd6a6']], 6),
      clouds: clouds(9, ['#2c4a6c', '#4a6e8c', '#7597a6', '#a9c0bf']),
      p0: peak(250, 640, 250, ['#b9674a', '#8c463a', '#5e2f36'], 5),
      p1: peak(860, 760, 300, ['#c27a50', '#97503d', '#673538'], 8),
      w0: wave(1290, 60, 520, 200, 0),
      w1: wave(1390, 60, 560, 520, 1),
      w2: wave(1510, 56, 600, 300, 2),
      ground: layerOf((x) => band(x, surge(1760, 40, 900, 300), ['#a85f42', '#7c4338', '#5a3036'], EARTHEN[0], { seed: 4 })),
    };
  },
  judi() {
    return {
      sky: wash([[0, '#17405c'], [0.5, '#1f5670'], [0.68, '#a3c6b8'], [0.76, '#f6dfb0'], [1, '#f6dfb0']], 7),
      sun: layerOf((x) => {
        for (const [r, c] of [
          [150, '#f3c777'],
          [118, '#f7d998'],
          [80, '#fbeabc'],
        ]) {
          x.fillStyle = c;
          x.beginPath();
          x.arc(230, 1080, r, 0, TAU);
          x.fill();
        }
        x.fillStyle = '#f3c777';
        for (let i = 0; i < 24; i++) MOTIFS.dots(x, 230 + Math.cos((i / 24) * TAU) * 184, 1080 + Math.sin((i / 24) * TAU) * 184, 42);
      }),
      back: layerOf((x) => {
        band(x, surge(1500, 170, 820, 120, 1.3), ['#8fae94', '#6b9288', '#4d7478'], PLANS[0], { seed: 2 });
      }),
      judi: peak(560, 620, 420, ['#c27a50', '#97503d', '#673538'], 12),
      ship: ship(0.95),
      front: layerOf((x) => band(x, surge(1790, 60, 700, 900), ['#6f9a5e', '#47744e', '#2b5346'], [['line', 14, CREAM, 4], ['leaves', 58, OCHRE], ['dots', 34, CREAM], ['leaves', 64, '#a9c77c']], { seed: 9, foot: H + 60 })),
    };
  },
};
const rainfall = (pen, clock, wind, amount) => {
  if (amount <= 0) return;
  const ends = [];
  for (const [u, phase, speed, first] of DROPS) {
    if (first > amount) continue;
    const y = 880 + ((phase + clock * speed * 0.55) % 1) * 1040,
      a = u * 1300 - 60 - ((y - 880) / 1040) * (120 - wind * 700);
    ends.push(a, y, a - 7 + wind * 60, y + 56);
  }
  pen.streaks(ends, 3, [240, 236, 220], 0.5);
};
const roll = (pen, clock, wind, name, i, reach = 60, dy = 0) => pen.layer(name, 1, Math.sin(clock * (0.32 + i * 0.05) + i * 1.9) * reach + wind * (120 + i * 30), Math.sin(clock * (0.5 + i * 0.06) + i * 2.3) * 16 + dy);
const FRAMES = {
  waves(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('clouds', 1, Math.sin(clock * 0.12) * 30 + wind * 120);
    roll(pen, clock, wind, 'w0', 0, 70);
    roll(pen, clock, wind, 'w1', 1, 70);
    const bob = Math.sin(clock * 0.62);
    pen.within(SHIP[0], SHIP[1] + 60, 1, 1, Math.sin(clock * 0.62 + 1) * 0.06, () => pen.layer('ship', 1, -150 + grown * 13 + wind * 160, 165 + bob * 26));
    roll(pen, clock, wind, 'w2', 2, 70);
    roll(pen, clock, wind, 'w3', 3, 70);
    rainfall(pen, clock, wind, 0.9);
  },
  apart(pen, { clock, grown, length, wind }) {
    const rise = -90 * ease((grown - length * 0.35) / (length * 0.6));
    pen.layer('sky');
    pen.layer('clouds', 1, Math.sin(clock * 0.12) * 30 + wind * 120, 60);
    pen.layer('peak');
    roll(pen, clock, wind, 'w0', 0, 40, rise);
    pen.within(SHIP[0], SHIP[1], 1, 1, Math.sin(clock * 0.7 + 1) * 0.05, () => pen.layer('ship', 1, -320 + Math.sin(clock * 0.3) * 20 + wind * 120, 275 + rise + Math.sin(clock * 0.7) * 14));
    roll(pen, clock, wind, 'w1', 1, 50, rise);
    roll(pen, clock, wind, 'w2', 2, 60, rise * 0.7);
    roll(pen, clock, wind, 'w3', 3, 60, rise * 0.4);
    rainfall(pen, clock, wind, 0.9);
  },
  covered(pen, { clock, grown, wind }) {
    const up = ease((grown - 0.3) / 6);
    pen.layer('sky');
    pen.layer('clouds', 1, Math.sin(clock * 0.12) * 30 + wind * 120);
    pen.layer('peak');
    roll(pen, clock, wind, 'w0', 0, 24, 330 * (1 - up));
    roll(pen, clock, wind, 'w1', 1, 50, 40 * (1 - up));
    roll(pen, clock, wind, 'w2', 2, 60);
    roll(pen, clock, wind, 'w3', 3, 60);
    rainfall(pen, clock, wind, 0.9);
  },
  swallow(pen, { clock, grown, wind }) {
    const low = ease((grown - 2.4) / 9);
    pen.layer('sky');
    pen.layer('clouds', 1 - 0.75 * low, Math.sin(clock * 0.12) * 30 + low * 120 + wind * 120);
    pen.layer('p0');
    pen.layer('p1');
    pen.layer('ground', low);
    ['w0', 'w1', 'w2'].forEach((name, i) => roll(pen, clock, wind, name, i, 46 * (1 - low * 0.6), low * (520 - i * 90)));
    rainfall(pen, clock, wind, 0.9 * (1 - ease((grown - 2) / 3.5)));
  },
  judi(pen, { clock, wind }) {
    pen.layer('sky');
    pen.layer('sun', 1, 0, 50);
    pen.glow(230, 1130, 460, [[255, 230, 160], [250, 205, 130], [230, 180, 120]], [0.3 + 0.05 * Math.sin(clock * 0.8), 0.12, 0], [0, 0.45, 1]);
    pen.layer('back');
    pen.layer('ship', 1, 20, 30);
    pen.layer('judi');
    pen.layer('front', 1, 0, Math.sin(clock * 0.5) * 2 + wind * 10);
  },
};
const SCENES = live(LAYERS, FRAMES);
