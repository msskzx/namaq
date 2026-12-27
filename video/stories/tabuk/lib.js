const { STONE, WOOD, IRON, EARTH, CLOTH, WATER, plus, cross, unit, block, slab, rod, random, ground, land, boulder, tent, dwelling, scaled, strata, stones, worn, folded, view } = hatch;
const { fbm, smooth, palm } = manhwa;

const HEAT = ['#110d09', '#33281c', '#75603f', '#cfae74', '#f8e8bf'];
const GREEN = ['#090d0a', '#1c2a1f', '#41553a', '#b3a86a', '#f3ecc2'];
const RESIN = ['#0f0a06', '#2e1d10', '#6b4420', '#d18f3a', '#f8dc9a'];
const DUSK = ['#0b0a14', '#201c36', '#4b3f66', '#b98a94', '#f5d3b6'];
const SAND = ['#0a0907', '#241d13', '#54452a', '#ad8a4c', '#ecd6a0'];
const MOON = ['#05080f', '#111b2e', '#27395a', '#7f9cc0', '#dfeaf6'];
const WINE = ['#0f0709', '#30131a', '#6d2a34', '#c98a72', '#f8e0c4'];
const TEAL = ['#061012', '#10292d', '#23585c', '#7db3a8', '#eaf5dd'];
const ROSE = ['#100a0e', '#33202b', '#735061', '#d79a86', '#fbe2c2'];
const RUST = ['#120907', '#371a12', '#7a3f28', '#cf8455', '#f9d9ae'];
const LAMPS = ['#080a14', '#171c33', '#333a5c', '#d08a3c', '#ffdf9c'];

const palms = (list, tones, way) => list.forEach(([a, y, h, lean], i) => palm(a, y, h, lean, 40 + i, tones, way));
const greens = { dark: '#121c14', mid: '#33472f', lit: '#a59c5c', line: '#090d0a' };

const road = view(() => [ground(), ...stones(26, 3, [-5, -1.3, -2.5, 16], 0.42), ...stones(24, 5, [1.6, 6, -2, 16], 0.46), ...boulder([-3.4, 2.4], 1.1, 7), ...boulder([4.4, 5], 1.5, 9), ...boulder([-6, 9], 1.9, 12)], {
  eye: [-0.2, -6.4, 1.7],
  at: [0.3, 6, 2],
  roll: 0.03,
  light: unit([0.5, 0.2, 0.7]),
  palette: HEAT,
  seed: 111,
  behind: (x) => hatch.massif(x, strata(['#a98f63', '#cfae74', '#e3c990', '#f8e8bf'], 5), [{ top: (a) => 610 - 120 * smooth(700, 1080, a) - 60 * smooth(300, 0, a), colours: ['#75603f', '#8d7650', '#a98f63', '#bda274', '#cfae74'], seed: 6 }, {
    top: (a) => 700 - 330 * smooth(380, 0, a) - 210 * smooth(800, 1080, a),
    colours: ['#110d09', '#33281c', '#54432c', '#75603f', '#a98f63'],
    seed: 9,
  }]),
});

const garden = view(
  () => [
    ground(),
    block(-9, -0.55, 2, 2.5, 0, 2.1, STONE),
    block(0.75, 9, 2, 2.5, 0, 2.1, STONE),
    block(-0.75, 0.95, 1.95, 2.5, 1.95, 2.2, WOOD),
    slab([-0.95, 1.5, 0.95], [unit([-0.75, -0.66, 0]), unit([0.66, -0.75, 0]), [0, 0, 1]], [0.5, 0.04, 0.95], WOOD),
    ...stones(7, 14, [-0.7, 1.1, 5, 16], 0.3),
    ...stones(9, 13, [-3.5, 3.5, -1.5, 1.6], 0.2),
  ],
  {
    eye: [0.3, -5.6, 1.7],
    at: [0.1, 3, 2.35],
    fov: 52,
    stone: [0.55, 0.2, 0.016],
    light: unit([-0.55, -0.5, 0.62]),
    palette: GREEN,
    seed: 113,
    sky: strata(['#41553a', '#77814e', '#b3a86a', '#ddd29a', '#f3ecc2'], 15, { deep: 900 }),
    after: (x) => {
      x.save();
      x.beginPath();
      x.rect(0, 0, W, 692);
      x.clip();
      palms([[330, 760, 380, 30], [760, 770, 430, -26], [560, 760, 310, 14]], { dark: '#33472f', mid: '#5a6a42', lit: '#c3b878', line: '#1c2a1f' }, -1);
      palms([[120, 800, 560, 44], [930, 820, 640, -40]], greens, -1);
      x.restore();
      x.save();
      x.beginPath();
      x.rect(442, 712, 196, 250);
      x.clip();
      palms([[500, 850, 330, 6], [600, 880, 420, -8]], greens, -1);
      x.restore();
    },
  },
);

const fruit = (a, b, turn, colour, shines) => {
  manhwa.oval(a, b, 9.5, 14, '#0f0a06', turn);
  manhwa.oval(a - 1, b - 1, 7.4, 11.6, colour, turn);
  if (shines) manhwa.pen(a - 3.5 + turn * 5, b - 6, a - 3.8 - turn * 3, b + 2, 2.6, '#f8dc9a');
};
const dates = (x) => {
  const back = strata(['#6b4420', '#a56c2c', '#d18f3a', '#eec06a', '#f8dc9a'], 21, { deep: 1300, tall: 80 }),
    random = rng(83),
    between = (a, b) => a + random() * (b - a),
    page = x.createImageData(W, hatch.TALL);
  for (let y = 0, i = 0; y < hatch.TALL; y++) for (let a = 0; a < W; a++, i += 4) page.data.set([...back(a, y).slice(0, 3), 255], i);
  const own = cv(W, hatch.TALL);
  own.putImageData(page, 0, 0);
  hatch.onto(x, own.c);
  palms([[900, 1500, 900, 40], [180, 1480, 760, -30]], { dark: '#6b4420', mid: '#8a5a28', lit: '#d9a652', line: '#4a2e16' }, -1);
  palm(520, 1760, 1330, 30, 64, { dark: '#120c07', mid: '#33220f', lit: '#c98a38', line: '#0a0604' }, -1);
  [[-215, 250, 60], [-105, 330, 50], [60, 350, 46], [175, 290, 55], [262, 210, 66]].forEach(([dx, down, rise], n) => {
    const from = [550, 440],
      to = [550 + dx, 440 + down * 0.62];
    for (let i = 0; i < 26; i++) {
      const end = [to[0] + between(-62, 62), to[1] + between(60, 210)],
        bend = [from[0] + dx * 0.75, from[1] - rise];
      const at = (t) => [0, 1].map((k) => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * bend[k] + t * t * to[k]);
      if (!i) for (let k = 0; k < 14; k++) manhwa.pen(...at(k / 14), ...at((k + 1.2) / 14), 13, k % 3 ? '#a5642a' : '#6b4420');
      manhwa.pen(...to, ...end, 2.6, '#6b4420', dx * 0.04);
      for (let k = 2; k < 9; k++) {
        const t = k / 8,
          [a, b] = [to[0] + (end[0] - to[0]) * t + between(-7, 7), to[1] + (end[1] - to[1]) * t];
        fruit(a, b, between(-0.3, 0.3), ['#7a3a17', '#a5521c', '#c8782a'][Math.floor(random() * 3)], random() < 0.6);
      }
    }
  });
};

const camp = view(() => [ground(), ...tent([-2.9, 4.4], 0.55, { s: 21, long: 2, high: 2.2 }), ...tent([3.6, 7.4], -0.5, { s: 23, long: 2, high: 2.2 }), ...tent([-4.6, 11], 0.2, { s: 25, long: 2.6, high: 2.2, ropes: false }), ...tent([1, 14], -0.1, { s: 27, long: 2.6, high: 2.2, ropes: false }), ...tent([7.5, 15], -0.3, { s: 29, long: 2.6, high: 2.2, ropes: false }), ...boulder([1.3, -1.4], 0.26, 17)], {
  eye: [0.4, -7.4, 1.9],
  at: [0.2, 6, 2.5],
  roll: -0.03,
  light: unit([-0.8, 0.12, 0.34]),
  palette: DUSK,
  seed: 117,
  sky: land(strata(['#201c36', '#3a3156', '#6b5478', '#a87a8c', '#dba794', '#f5d3b6'], 31, { tall: 30 }), [
    { at: 690, high: 200, wide: 460, colour: '#4b3f66', scratch: '#6b5478', s: 32 },
    { at: 720, high: 120, wide: 380, colour: '#201c36', scratch: '#4b3f66', s: 35 },
  ]),
});

const twisted = (path, n, r) =>
  [0, Math.PI].flatMap((half) => {
    const points = Array.from({ length: n + 1 }, (_, i) => {
      const at = path(i / n),
        along = unit(plus(path((i + 0.5) / n), path((i - 0.5) / n), -1)),
        side = unit(cross(along, [0, 0, 1])),
        turn = i * 0.62 + half;
      return plus(plus(at, side, Math.cos(turn) * r * 0.6), cross(side, along), Math.sin(turn) * r * 0.6);
    });
    return points.slice(1).map((p, i) => rod(points[i], plus(p, plus(p, points[i], -1), 0.15), r * 0.66, WOOD, 1.05));
  });
const rope = view(
  () => {
    const coil = (t) => {
      const round = 0.4 + t * 19.4,
        wide = 0.44 - 0.03 * Math.sin(t * 9);
      return [0.86 + Math.cos(round) * wide, 0.12 + Math.sin(round) * wide * 0.9, 0.05 + 0.2 * t];
    };
    const wound = (t) => [-0.05 + Math.cos(t * 25) * 0.135, 0.46 + Math.sin(t * 25) * 0.135, 0.22 + t * 0.26];
    const slack = (t) => [-0.12 - t * 3.6, 0.42 + Math.sin(t * 5) * 0.22 + t * 1.3, 0.24 * (1 - t) ** 3 + 0.05];
    return [
      ground(),
      rod([0.02, 0.5, -0.4], [-0.1, 0.42, 0.92], 0.1, WOOD, 1.1),
      rod([-0.1, 0.42, 0.9], [-0.104, 0.417, 0.96], 0.13, WOOD, 1.2),
      ...twisted(wound, 90, 0.034),
      ...twisted(slack, 80, 0.036),
      ...twisted(coil, 170, 0.036),
      ...stones(12, 41, [-2.4, 2.6, -0.6, 4], 0.15),
      ...tent([3.4, 7.4], -0.4, { s: 43, long: 2.6, high: 2.1 }),
    ];
  },
  {
    eye: [-0.35, -2.7, 1.25],
    at: [0.25, 1, 0.62],
    roll: 0.05,
    light: unit([-0.72, -0.2, 0.45]),
    palette: DUSK,
    seed: 119,
    through: () => 1,
    sky: land(strata(['#201c36', '#33294c', '#5a4870', '#8a6680', '#c08d92'], 45, { tall: 30, deep: 560 }), [{ at: 330, high: 110, wide: 400, colour: '#201c36', scratch: '#4b3f66', s: 46 }]),
  },
);

const storm = (x) => {
  const wall = hatch.bands(['#0a0907', '#1a150d', '#31281a', '#54452a', '#86693a', '#ad8a4c'], [0.32, 0.42, 0.51, 0.6, 0.69]);
  hatch.onto(
    x,
    hatch.draw([ground(), ...tent([-1.9, 3.4], 0.5, { s: 51, long: 1.9, high: 2.1 }), ...tent([4.2, 8.4], -0.5, { s: 53, long: 2, high: 2.1 }), ...stones(9, 54, [-3, 3, -2.4, 1], 0.22)], {
      eye: [0.7, -6.8, 1.3],
      at: [0.1, 5, 2.7],
      fov: 52,
      roll: 0.12,
      sun: true,
      light: unit([0.72, -0.3, 0.5]),
      palette: SAND,
      seed: 121,
      rim: 0.6,
      line: 1.3,
      through: worn(4, 0.9),
      shade: () => 0.33,
      sky: (a, y) => {
        const w = fbm(a / 240, y / 200, 55, 4),
          front = 640 - a * 0.42 + (fbm(a / 150, y / 110, 58, 4) - 0.5) * 260,
          roll = fbm(a / 190 + w * 3.4, y / 120 - w * 3, 56, 5);
        return wall(y > front ? roll + 0.1 : roll * 0.5 + 0.12);
      },
    }),
  );
  hatch.gusts(210, 57, [-320, 60, 1000, 1280], 520, 0.13, ['#ad8a4c', '#54452a', '#ecd6a0', '#0a0907']);
};

const mountains = (x) => {
  const night = (a, y) => {
    const c = fbm(a / 330 + y / 500, y / 54, 63, 5),
      halo = Math.hypot(a - 300, y - 230);
    if (halo < 58) return hex(fbm(a / 26, y / 26, 64, 3) > 0.58 ? '#b9cbe0' : '#eef4fb');
    return hex(c > 0.6 ? (halo < 260 ? '#5d7a9f' : '#27395a') : c > 0.5 || halo < 130 ? '#1a2842' : random(a / 5, y / 5, 66) > 0.997 ? '#dfeaf6' : '#0c1424');
  };
  const twin = [{ top: (a) => 640 - 300 * smooth(300, 0, Math.abs(a - 790)) - 170 * smooth(270, 0, Math.abs(a - 330)) - 40 * smooth(90, 0, Math.abs(a - 700)), colours: ['#05080f', '#111b2e', '#27395a', '#5d7a9f', '#b9cbe0'], seed: 67, sun: -1 }];
  hatch.massif(x, night, twin);
  hatch.onto(
    x,
    hatch.draw([ground(), ...stones(34, 68, [-6, 6, -2.4, 12], 0.5), ...boulder([-3, 0.6], 1, 69), ...boulder([3.3, 2.6], 1.2, 70)], { eye: [0, -6, 1.5], at: [0.2, 6, 1.9], fov: 50, roll: -0.05, sun: true, light: unit([-0.6, 0.15, 0.62]), palette: MOON, seed: 123, rim: 0.6, line: 1.2, through: worn(4), shade: () => 0.3, sky: () => null }),
  );
  hatch.gusts(60, 71, [-300, 260, 1000, 1240], 360, 0.05, ['#27395a', '#7f9cc0', '#05080f']);
};

const burd = view(
  () => {
    const n = 44,
      hung = (i) => [-1.32 + i * 0.0615, 0.9 + 0.13 * Math.sin(i * 0.62) + 0.04 * Math.sin(i * 1.7)],
      strips = Array.from({ length: n }, (_, i) => {
        const [a, b] = hung(i),
          [c, d] = hung(i + 1),
          along = unit([c - a, d - b, 0]),
          tone = i % 11 === 3 || i % 11 === 8 ? 0.22 : i % 11 > 4 && i % 11 < 7 ? 1.4 : 0.72,
          low = 0.72 + 0.05 * Math.sin(i * 0.31) + 0.02 * random(i, 1, 4);
        return [0, 1, 2].map((k) => {
          const [top, bottom] = [2.62 - (k * (2.62 - low)) / 3, 2.62 - ((k + 1) * (2.62 - low)) / 3],
            out = [0.72, 0.9, 1.05][k];
          return slab([(a + c) / 2, 0.9 + ((b + d) / 2 - 0.9) * out, (top + bottom) / 2], [along, [0, 0, 1], cross(along, [0, 0, 1])], [Math.hypot(c - a, d - b) / 2 + 0.004, (top - bottom) / 2 + 0.004, 0.012], IRON, tone);
        });
      }).flat(),
      fringe = Array.from({ length: n }, (_, i) => rod([hung(i)[0] + 0.03, hung(i)[1], 0.74], [hung(i)[0] + 0.02, hung(i)[1] - 0.01, 0.58], 0.008, CLOTH, 1.3));
    return [ground(), rod([-2.6, 0.9, 2.64], [2.6, 0.9, 2.7], 0.05, WOOD), rod([-1.95, 0.95, -0.2], [-1.85, 0.95, 2.95], 0.08, WOOD), rod([1.95, 0.95, -0.2], [1.88, 0.95, 3], 0.08, WOOD), ...strips, ...fringe, block(-7, 7, 3.4, 3.8, 0, 6, STONE)];
  },
  { eye: [-0.9, -3.5, 1.6], at: [0.05, 1, 1.85], fov: 52, roll: -0.04, stone: [0.6, 0.24, 0.016], light: unit([-0.62, -0.42, 0.6]), palette: WINE, seed: 127, through: ([a, b, z]) => (b > 3 ? (a - z * 0.8 > -2.6 && a - z * 0.8 < 0.9 ? 0.75 : 0.1) : 1), shade: () => 0.3 },
);

const hull = ([x, y], turn, long, s) => {
  const u = [Math.cos(turn), Math.sin(turn), 0],
    v = [-u[1], u[0], 0],
    at = (a, b, z) => plus(plus([x, y, z], u, a * long), v, b);
  const planks = Array.from({ length: 10 }, (_, i) => {
    const a = -0.9 + i * 0.2,
      wide = (t) => 0.5 * Math.sqrt(Math.max(0.02, 1 - t * t)),
      high = (t) => 0.34 + 0.34 * t ** 4;
    return [-1, 1].map((way) => {
      const [p, q] = [at(a - 0.1, way * wide(a - 0.1), high(a - 0.1)), at(a + 0.1, way * wide(a + 0.1), high(a + 0.1))],
        along = unit(plus(q, p, -1)),
        out = unit(cross(along, [0, 0, 1]));
      return slab(plus(plus(p, plus(q, p, -1), 0.5), [0, 0, -0.18]), [along, out, cross(along, out)], [Math.hypot(...plus(q, p, -1)) / 2 + 0.02, 0.04, 0.3], WOOD, 0.9 + 0.2 * random(i, way, s));
    });
  }).flat();
  return [...planks, rod(at(0.1, 0, 0), at(0.18, 0, 2.5), 0.045, WOOD), rod(at(-0.62, 0.05, 1.15), at(0.86, 0.05, 2.95), 0.03, WOOD), rod(at(-0.56, 0.06, 1.16), at(0.74, 0.06, 2.74), 0.085, CLOTH)];
};
const sea = view(
  () => [block(-90, 90, -90, 90, -1, 0, WATER, 1.15), slab([-3.4, -2.2, -0.1], [unit([1, 0.5, 0]), unit([-0.5, 1, 0]), [0, 0, 1]], [3, 1.5, 0.24], EARTH), ...hull([0.9, 3.4], 0.35, 1.9, 3), ...hull([-2.5, 8.6], -0.3, 1.8, 5), ...hull([4.4, 13], 0.2, 1.9, 7), ...stones(16, 75, [-3.6, -0.6, -3, -1], 0.34)],
  {
    eye: [-0.3, -5.6, 2.2],
    at: [0.3, 6, 1.9],
    roll: 0.03,
    light: unit([0.55, 0.3, 0.55]),
    palette: TEAL,
    seed: 131,
    through: () => 1,
    behind: (x) => hatch.massif(x, strata(['#23585c', '#4a8784', '#7db3a8', '#b9d8c0', '#eaf5dd'], 77, { deep: 700 }), [{ top: (a) => 560 - 170 * smooth(620, 1000, a) - 70 * smooth(420, 80, a), colours: ['#10292d', '#1a4145', '#23585c', '#4a8784', '#7db3a8'], seed: 78 }]),
  },
);

const basket = ([x, y], r, high) => [
  rod([x, y, 0], [x, y, high], r, CLOTH),
  rod([x, y, high - 0.07], [x, y, high], r + 0.03, WOOD),
];
const heap = ([a, b], wide, s) => {
  const deep = wide * 0.27,
    high = wide * 0.42,
    random = rng(s),
    between = (from, to) => from + random() * (to - from);
  for (let row = 0; row <= 16; row++) {
    const t = -1 + row / 8,
      half = wide * Math.sqrt(1 - t * t);
    for (let d = -half; d <= half; d += 13) {
      const near = (d / wide) ** 2 + t * t,
        light = -d / wide + between(-0.7, 0.7);
      fruit(a + d + between(-6, 6), b + t * deep - high * (1 - near) + between(-5, 5), between(-1.5, 1.5), light > 0.45 ? '#c8782a' : light > -0.2 ? '#a5521c' : '#5f2c12', light > 0.1 && random() < 0.55);
    }
  }
};
const harvest = view(
  () => [ground(), block(-2.9, 3, -1.3, 2.4, 0, 0.04, CLOTH, 0.75), ...basket([-0.95, 0], 0.56, 0.62), ...basket([0.62, 0.35], 0.62, 0.7), ...basket([-0.25, 1.5], 0.54, 0.6), ...basket([1.95, 1.4], 0.55, 0.62), ...basket([-1.95, 1.5], 0.52, 0.58), block(-9, 9, 3.6, 4.1, 0, 2.3, STONE)],
  {
    eye: [-0.3, -4, 2.2],
    at: [0.2, 1.5, 1.05],
    stone: [0.55, 0.2, 0.016],
    light: unit([-0.7, -0.3, 0.5]),
    palette: RESIN,
    seed: 137,
    through: ([a, b, z]) => (b > 3.5 ? 1 - 0.7 * smooth(0.5, 0.58, fbm(a / 3.4, z / 0.16 + a * 0.3, 81, 4)) : 1),
    sky: strata(['#a56c2c', '#d18f3a', '#eec06a', '#f8dc9a'], 83, { deep: 420 }),
    after: () => {
      heap([45, 745], 92, 3);
      heap([425, 757], 126, 5);
      heap([965, 745], 126, 7);
      heap([700, 840], 176, 9);
      heap([198, 925], 184, 11);
    },
  },
);

const town = view(
  () => [ground(), ...Array.from({ length: 26 }, (_, i) => scaled(dwelling(0, 3.2 + random(i, 3, 9) * 1.3, 0, 3 + random(i, 6, 9), 2.4 + random(i, 4, 9) * 0.8, i, i % 2 ? 1 : -1, true), 1, [-15 + (i % 6) * 5.2 + random(i, 1, 9) * 2, 13 + Math.floor(i / 6) * 6.5 + random(i, 2, 9) * 2.4, 0])).flat(), ...boulder([-4.6, -1], 1.5, 85), ...boulder([4.6, 0.2], 1.7, 87), ...stones(12, 88, [-4, 4, -2, 5], 0.5)],
  {
    eye: [0, -9, 9],
    at: [0, 20, 2],
    fov: 46,
    stone: [0.7, 0.3, 0.02],
    light: unit([0.75, -0.2, 0.42]),
    palette: ROSE,
    seed: 139,
    through: worn(9, 0.6),
    behind: (x) => hatch.massif(x, strata(['#735061', '#a87078', '#d79a86', '#efc4a2', '#fbe2c2'], 89, { deep: 560 }), [{ top: (a) => 400 - 70 * smooth(300, 900, a) - 30 * Math.sin(a / 140), colours: ['#33202b', '#4f3542', '#735061', '#94656c', '#b98078'], seed: 90 }]),
    after: () => palms([[610, 660, 120, 6], [285, 760, 180, 10], [645, 780, 200, -12], [945, 800, 190, -10], [215, 905, 270, 16], [1030, 905, 290, -18]], { dark: '#1f151c', mid: '#4a3540', lit: '#d79a86', line: '#100a0e' }, 1),
  },
);

const uhud = view(() => [ground(), ...stones(9, 121, [-5, 5, 0.4, 10], 0.36), ...boulder([-3.3, 1.6], 0.8, 96)], {
  eye: [0, -6, 1.6],
  at: [0, 6, 2.5],
  light: unit([0.72, -0.2, 0.44]),
  palette: RUST,
  seed: 141,
  spots: 1,
  behind: (x) => hatch.massif(x, strata(['#7a3f28', '#b36a45', '#dfa074', '#f3c795', '#f9e6c4'], 95, { deep: 640 }), [{
    top: (a) => 640 - 250 * smooth(30, 300, a) * smooth(1130, 780, a) - 46 * Math.sin(a / 105) - 24 * Math.sin(a / 47 + 1),
    colours: ['#120907', '#371a12', '#7a3f28', '#b2643f', '#eab07c'],
    seed: 97,
  }]),
  after: () => {
    palms([[300, 800, 150, 10], [420, 795, 130, -8], [880, 800, 160, -10], [760, 792, 125, 8]], { dark: '#1d0f0b', mid: '#4d2718', lit: '#cf8455', line: '#120907' }, 1);
    palms([[150, 900, 330, 26], [985, 930, 380, -30]], { dark: '#120907', mid: '#371a12', lit: '#cf8455', line: '#080403' }, 1);
  },
});

const homes = (x) => {
  const wall = (way, i) => {
    const y = -2 + i * 3.4,
      a = way * (1.75 + 0.25 * random(i, way, 5)),
      h = 2.9 + 1.1 * random(i, way, 6),
      w = way * 6;
    return [block(Math.min(a, w), Math.max(a, w), y, y + 3.3, 0, h, STONE, 0.9), block(Math.min(a - way * 0.02, a + way * 0.1), Math.max(a - way * 0.02, a + way * 0.1), y + 0.5, y + 1.4, 0, 1.75, WOOD, 0.5), ...[0, 1, 2].map((k) => rod([a - way * 0.28, y + 0.5 + k * 1.1, h - 0.35], [a + way * 0.2, y + 0.5 + k * 1.1, h - 0.35], 0.06, WOOD))];
  };
  hatch.onto(
    x,
    hatch.draw([ground(), ...[-1, 1].flatMap((way) => [0, 1, 2, 3, 4].flatMap((i) => wall(way, i))), ...stones(6, 98, [-1.2, 1.2, 0, 8], 0.12)], {
      eye: [0.15, -5.4, 1.6],
      at: [-0.05, 6, 2.35],
      fov: 54,
      roll: 0.02,
      light: [0.7, 4.6, 2.2],
      reach: 6.5,
      palette: LAMPS,
      stone: [0.6, 0.24, 0.016],
      seed: 143,
      rim: 0.5,
      line: 1.1,
      shade: () => 0.33,
      sky: (a, y) => (random(a / 5, y / 5, 99) > 0.9968 ? hex('#dfe6f6') : strata(['#0c0f1e', '#171c33', '#262c4a', '#414567', '#6d5f78'], 101, { deep: 900, tall: 60 })(a, y)),
    }),
  );
};
