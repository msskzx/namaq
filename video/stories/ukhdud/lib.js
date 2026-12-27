const { STONE, WOOD, IRON, EARTH, CLOTH, WATER, plus, cross, unit, block, field, slab, rod, random, ground, land } = hatch;
const { fbm, smooth } = manhwa;

const WINE = ['#0b070a', '#22121b', '#47222c', '#b5543a', '#f4c08a'];
const DUSK = ['#0a0a14', '#1b1c33', '#3a3a5c', '#c98a4a', '#ffdf9c'];
const SAND = ['#120e0b', '#332820', '#6b5642', '#cfa878', '#f7e3bd'];
const NIGHT = ['#07080f', '#141a2c', '#2b3654', '#7f94c0', '#dfe8fa'];
const SEA = ['#04090a', '#0d2022', '#1f4243', '#6ba39a', '#dcf3e4'];
const DAWN = ['#0e0d16', '#26253a', '#565069', '#d79a80', '#fde2be'];
const FIRE = ['#0b0709', '#241318', '#57211f', '#e2521f', '#ffc685'];
const FLAMES = ['#8f1f12', '#e2521f', '#ff9a3c', '#ffe9b0'];
const LAMP = ['#b8650f', '#f0a52a', '#ffd877', '#fff6d6'];

const cloudy = (colours, at, [s, wide, tall, tilt = 0, from = 0, deep = 1e9]) => {
  const bands = hatch.bands(colours, at);
  return (x, y) => {
    const w = fbm(x / wide, y / (tall * 2.4), s, 3),
      c = fbm(x / (wide * 0.8) + w * 2.2, y / tall + w * 1.5, s + 4, 5);
    return bands((y + x * tilt - from) / deep + (c - 0.5) * (deep > 1e8 ? 1 : 0.7) + (deep > 1e8 ? 0.5 : 0));
  };
};
const duskSky = cloudy(['#14142a', '#2a2546', '#54395c', '#9a5a56', '#d98d58', '#f7c883'], [0.14, 0.3, 0.46, 0.64, 0.86], [5, 420, 46, 0.05, -30, 720]);
const nightSky = cloudy(['#07080f', '#0e1220', '#182038', '#2b3654'], [0.44, 0.56, 0.7], [11, 460, 60]);
const dawnSky = cloudy(['#26253a', '#4a4560', '#86708a', '#d79a80', '#f3bd90', '#fde2be'], [0.16, 0.3, 0.46, 0.64, 0.86], [21, 460, 42, 0.06, -20, 760]);
const seaSky = cloudy(['#071314', '#0d2022', '#17322f', '#2f5a55', '#6ba39a'], [0.42, 0.53, 0.64, 0.76], [17, 520, 54]);

const pillar = (x, y, high, r) => [
  block(x - r * 1.5, x + r * 1.5, y - r * 1.5, y + r * 1.5, 0, 0.35, STONE),
  rod([x, y, 0.35], [x, y, high - 0.5], r, STONE),
  block(x - r * 1.3, x + r * 1.3, y - r * 1.3, y + r * 1.3, high - 0.5, high - 0.25, STONE),
  block(x - r * 1.7, x + r * 1.7, y - r * 1.7, y + r * 1.7, high - 0.25, high, STONE),
];
const rows = [0, 1, 2, 3].flatMap((i) => [...pillar(-3, i * 3.4, 7, 0.5), ...pillar(3, i * 3.4, 7, 0.5)]);
const steps = [0, 1, 2, 3].map((i) => block(-2.6 + i * 0.35, 2.6 - i * 0.35, 13.2 + i * 0.45, 18, i * 0.3, i * 0.3 + 0.3, STONE));
const brazier = ([x, y], high) => [
  ...[0, 1, 2].map((i) => rod([x + Math.cos(i * 2.1) * 0.42, y + Math.sin(i * 2.1) * 0.42, 0], [x, y, high * 0.9], 0.035, IRON)),
  rod([x, y, high * 0.86], [x, y, high], 0.4, IRON),
];

const hall = (x) => {
  hatch.onto(
    x,
    hatch.draw([ground(), ...rows, ...steps, block(-9, -5.6, -8, 20, 0, 9, STONE, 0.8), block(5.6, 9, -8, 20, 0, 9, STONE, 0.8), block(-9, 9, 18, 19, 0, 9, STONE), block(-9, 9, -8, 19, 7, 8, WOOD, 0.7), ...brazier([0, 6.6], 1.3)], {
      eye: [0.7, -6.4, 1.25],
      at: [-0.1, 8, 3.1],
      fov: 58,
      roll: 0.03,
      light: [0, 6.5, 2.2],
      reach: 7,
      palette: WINE,
      stone: [0.9, 0.5, 0.022],
      seed: 13,
      rim: 0.2,
      line: 1.2,
      shade: (p, n) => 0.27 + (n[1] < -0.5 ? 0.05 : 0),
    }),
  );
  hatch.flames(x, { at: [521, 782], wide: 66, high: 170, lean: 10, s: 9, colours: FLAMES });
};

const hut = (x, y) => [
  block(x, x + 2.6, y, y + 2.4, 0, 2.3, STONE),
  block(x - 0.16, x + 2.76, y - 0.2, y + 2.6, 2.3, 2.5, WOOD, 0.8),
  block(x + 0.35, x + 1.05, y - 0.06, y + 0.1, 0, 1.55, WOOD, 0.7),
  block(x + 1.6, x + 2.1, y - 0.03, y + 0.05, 1.05, 1.5, IRON, 0.1),
];
const path = (x) => {
  const bend = (b) => 0.2 + Math.sin(b * 0.24 + 0.4) * 1.5;
  hatch.onto(
    x,
    hatch.draw([ground(), ...hut(1.6, 5.4)], {
      eye: [-0.7, -7.6, 1.6],
      at: [0.6, 6, 2.25],
      fov: 52,
      roll: -0.03,
      sun: true,
      light: unit([-0.75, 0.3, 0.32]),
      palette: DUSK,
      stone: [0.5, 0.26, 0.02],
      seed: 17,
      rim: 0.6,
      line: 1.2,
      through: ([a, b, z]) => (z > 0.02 ? 1 : 0.18 + 0.82 * smooth(0.95, 0.7, Math.abs(a - bend(b)) + (fbm(a, b, 61, 3) - 0.5) * 0.7)),
      shade: (p, n) => (n[2] > 0.5 ? 0.36 : 0.3),
      sky: land(duskSky, [
        { at: 720, high: 260, wide: 360, colour: '#1b1c33', scratch: '#3a3a5c', s: 7 },
        { at: 690, high: 430, wide: 520, colour: '#3a3252', scratch: '#1b1c33', s: 15 },
      ]),
    }),
  );
};

const home = (x0, x1, y0, y1, high, s) => [
  block(x0, x1, y0, y1, 0, high, STONE, 0.85 + 0.2 * random(s, 1, 2)),
  block(x0 - 0.08, x1 + 0.08, y0 - 0.08, y1 + 0.08, high, high + 0.22, STONE),
  ...[0.3, 0.7].filter((_, i) => random(s, i + 3, 2) > 0.3).map((t) => block(x0 + (x1 - x0) * t - 0.25, x0 + (x1 - x0) * t + 0.25, y0 - 0.04, y0 + 0.1, high - 1.3, high - 0.65, WOOD, 0.25)),
];
const street = (x) => {
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        block(-8, -1.9, -6, 1.4, 0, 5, STONE),
        block(-8, -2.3, 1.4, 6, 0, 3.8, STONE),
        block(-8, -1.7, 6, 13, 0, 5.6, STONE),
        block(1.8, 8, -6, 0, 0, 4.4, STONE),
        block(2.3, 8, 0, 6.6, 0, 5.4, STONE),
        block(1.9, 8, 6.6, 13, 0, 4, STONE),
        block(-3, 4, 17, 20, 0, 5, STONE),
        block(-1.92, -1.8, -1.2, 0, 0, 2.1, WOOD),
        block(2.2, 2.32, 2.2, 3.2, 0, 2.1, WOOD),
        ...[0, 1, 2].map((i) => rod([-2.8, 1.8 + i * 1.6, 3.4], [-1.7, 1.8 + i * 1.6, 3.4], 0.07, WOOD)),
        slab([0.15, -2.6, 0.13], [unit([1, 0.4, 0.1]), unit([-0.4, 1, 0.2]), [0, 0, 1]], [0.21, 0.16, 0.14], EARTH, 1.2),
        slab([0.2, -2.62, 0.19], [unit([0.7, -0.6, 0.3]), unit([0.6, 0.7, 0]), [0, 0, 1]], [0.15, 0.14, 0.13], EARTH, 1.2),
      ],
      {
        eye: [-0.35, -6.2, 1.15],
        at: [0.2, 6, 2.1],
        fov: 56,
        roll: 0.05,
        sun: true,
        light: unit([-0.5, -0.32, 0.8]),
        palette: SAND,
        stone: [0.7, 0.34, 0.02],
        seed: 19,
        rim: 0.4,
        line: 1.2,
        shade: (p, n) => (n[2] > 0.5 ? 0.32 : 0.3),
        sky: cloudy(['#6b5642', '#9a7c5c', '#cfa878', '#f7e3bd'], [0.36, 0.52, 0.68], [9, 520, 60]),
      },
    ),
  );
};

const chest = ([x, y], w, s) => [block(x, x + w, y, y + 0.55, 0, 0.45, WOOD), block(x - 0.03, x + w + 0.03, y - 0.03, y + 0.58, 0.45, 0.58, WOOD, 1.1), ...[0.2, 0.8].map((t) => block(x + w * t - 0.03, x + w * t + 0.03, y - 0.045, y + 0.6, 0, 0.6, IRON)), ...(s ? [block(x + 0.1, x + w - 0.1, y + 0.05, y + 0.5, 0.58, 0.72, CLOTH, 1.2)] : [])];
const pot = ([x, y], r) => [0.12, 0.34, 0.6, 0.86, 1.08, 1.24].map((z, i) => rod([x, y, (z - 0.12) * r * 1.6], [x, y, (z + 0.12) * r * 1.6], r * [0.62, 0.9, 1, 0.84, 0.5, 0.6][i], WOOD, 1));
const house = (x) => {
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        block(-6, -0.85, 0, 3, 0, 4.6, STONE),
        block(0.75, 6, 0, 3, 0, 4.6, STONE),
        block(-0.85, 0.75, 0, 3, 2.35, 4.6, STONE),
        block(-1.05, 0.95, -0.08, 0.3, 2.3, 2.52, WOOD),
        ...[0, 1, 2, 3].map((i) => slab([0.75 - 0.18 + 0.04 - i * 0.16, 0.5 + i * 0.36, 1.15], [unit([-0.4, 0.92, 0]), unit([0.92, 0.4, 0]), [0, 0, 1]], [0.19, 0.04, 1.15], WOOD, 0.9)),
        block(-1.2, 1.1, -0.5, 0, 0, 0.14, STONE),
        ...chest([1.05, -1.2], 1, 1),
        ...chest([1.5, -2.2], 0.8, 0),
        ...pot([-1.45, -0.7], 0.3),
        ...pot([-2.05, -1.1], 0.36),
        ...pot([-1.35, -1.5], 0.22),
        slab([0.1, -1.75, 0.03], [unit([1, -0.12, 0]), unit([0.12, 1, 0]), [0, 0, 1]], [0.7, 0.42, 0.03], CLOTH),
        slab([0.12, -1.72, 0.1], [unit([1, -0.12, 0]), unit([0.12, 1, 0]), [0, 0, 1]], [0.4, 0.26, 0.05], CLOTH, 1.2),
      ],
      {
        eye: [-0.9, -6, 1.6],
        at: [0, 0, 1.55],
        fov: 46,
        roll: -0.03,
        sun: true,
        light: unit([-0.62, -0.6, 0.55]),
        palette: SAND,
        stone: [0.62, 0.32, 0.018],
        seed: 27,
        rim: 0.4,
        line: 1.2,
        shade: ([, b], n) => (b > 0.4 ? 0.1 : n[2] > 0.5 ? 0.32 : 0.3),
        sky: () => hex('#120e0b'),
      },
    ),
  );
};

const throne = (x) => {
  hatch.onto(
    x,
    hatch.draw([ground(), ...rows, ...steps, block(-9, -5.6, -8, 20, 0, 9, STONE, 0.8), block(5.6, 9, -8, 20, 0, 9, STONE, 0.8), block(-9, 9, 18, 19, 0, 9, STONE), ...brazier([-1.9, 12], 1.5), ...brazier([1.9, 12], 1.5), block(-0.6, 0.6, 15.6, 16.6, 1.2, 1.8, WOOD), block(-0.6, 0.6, 16.4, 16.7, 1.2, 3.6, WOOD)], {
      eye: [-0.9, 4.2, 0.55],
      at: [0.15, 15, 3.4],
      fov: 58,
      roll: -0.07,
      light: [0.4, 11.2, 2.7],
      reach: 5.4,
      palette: WINE,
      stone: [0.9, 0.5, 0.022],
      seed: 29,
      rim: 0.2,
      line: 1.3,
      shade: () => 0.24,
      sky: () => hex('#0b070a'),
    }),
  );
  hatch.flames(x, { at: [350, 812], wide: 62, high: 190, lean: 14, s: 10, colours: FLAMES });
  hatch.flames(x, { at: [842, 784], wide: 62, high: 180, lean: 14, s: 15, colours: FLAMES });
};

const cell = (x) => {
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        block(-4, -3.6, -5, 4, 0, 4.4, STONE),
        block(3.2, 3.6, -5, 4, 0, 4.4, STONE),
        block(-4, -0.5, 4, 4.5, 0, 4.4, STONE),
        block(0.5, 3.6, 4, 4.5, 0, 4.4, STONE),
        block(-0.5, 0.5, 4, 4.5, 0, 2.05, STONE),
        block(-0.5, 0.5, 4, 4.5, 3.1, 4.4, STONE),
        rod([0, 4.2, 2], [0, 4.2, 3.2], 0.03, IRON),
        rod([-0.24, 4.2, 2], [-0.24, 4.2, 3.2], 0.03, IRON),
        rod([0.24, 4.2, 2], [0.24, 4.2, 3.2], 0.03, IRON),
        block(-3.2, -1.9, 0.9, 3.7, 0, 0.09, WOOD),
        block(-4, 3.6, -5, 4.5, 4.4, 4.7, STONE), block(1.6, 2.7, 2.5, 3.5, 0, 0.62, WOOD),
        block(1.85, 2.35, 2.75, 3.15, 0.62, 0.72, CLOTH, 1.1),
        rod([2.55, 2.8, 0.62], [2.55, 2.8, 0.7], 0.11, IRON),
      ],
      {
        eye: [0.7, -3.4, 1.7],
        at: [-0.2, 3.6, 1.55],
        fov: 62,
        roll: 0.03,
        sun: true,
        light: unit([0.18, 0.78, 0.55]),
        palette: NIGHT,
        stone: [0.72, 0.36, 0.018],
        seed: 33,
        rim: 0.2,
        line: 1.2,
        shade: (p, n) => 0.26 + (n[1] < -0.5 ? 0.05 : 0) + (n[2] > 0.5 ? 0.03 : 0),
        sky: () => hex('#dfe8fa'),
      },
    ),
  );
};

const peak = (x) => {
  const low = (a) => 980 + Math.sin(a / 190 + 1) * 90 - a * 0.12;
  hatch.massif(
    x,
    (a, y) => (Math.hypot(a - 236, y - 250) < 74 ? hex(fbm(a / 34, y / 34, 6, 4) > 0.62 ? '#b7c6e6' : '#f4f8ff') : nightSky(a, y)),
    [{ top: (a) => 210 + Math.abs(a - 600) * (a < 600 ? 0.92 : 1.25) + Math.sin(a / 70) * 16, colours: ['#07080f', '#141a2c', '#2b3654', '#7f94c0', '#dfe8fa'], seed: 41, sun: -1 }],
  );
  hatch.painted(x, (a, y) => {
    const mist = fbm(a / 420 + 3, (y + (fbm(a / 160, 1, 53, 4) - 0.5) * 150) / 46, 52, 4) - Math.abs(y - 820) / 520;
    return mist > 0.36 ? hex(mist > 0.46 ? '#2b3654' : '#1c2540') : null;
  });
  hatch.massif(x, null, [{ top: low, colours: ['#07080f', '#0e1220', '#141a2c', '#2b3654', '#7f94c0'], seed: 47, sun: -1 }]);
};

const hull = ([x, y], long, wide, high) => {
  const n = 14,
    at = (i, way, k) => {
      const t = i / n - 0.5,
        full = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t) * 2, 2.6)));
      return [x + t * long * (0.86 + 0.14 * k), y + way * wide * 0.5 * full * (0.6 + 0.4 * k), 0.05 + high * k + Math.pow(Math.abs(t) * 2, 3) * high * 0.75 * k];
    };
  const planks = [-1, 1].flatMap((way) =>
    [0, 0.25, 0.5, 0.75].flatMap((k) =>
      Array.from({ length: n }, (_, i) => {
        const [a, b, c] = [at(i, way, k), at(i + 1, way, k), at(i, way, k + 0.25)],
          along = unit(plus(b, a, -1)),
          up = plus(plus(c, a, -1), along, -hatch.dot(plus(c, a, -1), along));
        return slab(plus(plus(a, plus(b, a, -1), 0.5), up, 0.5), [along, unit(up), cross(along, unit(up))], [Math.hypot(...plus(b, a, -1)) / 2 + 0.02, Math.hypot(...up) / 2 + 0.01, 0.035], WOOD, 0.8 + 0.35 * random(k * 4, way, 8));
      }),
    ),
  );
  const rail = [-1, 1].flatMap((way) => Array.from({ length: n }, (_, i) => rod(at(i, way, 1), at(i + 1, way, 1), 0.05, WOOD, 1.1)));
  return [...planks, ...rail, ...[-0.22, 0.05, 0.3].map((t) => block(x + t * long - 0.12, x + t * long + 0.12, y - wide * 0.42, y + wide * 0.42, high * 0.72, high * 0.78, WOOD))];
};
const boat = (x) => {
  hatch.onto(
    x,
    hatch.draw(
      [
        block(-90, 90, -90, 220, -2, 0, WATER),
        ...hull([0.3, 1.2], 4.6, 1.7, 0.8),
        rod([0.55, 1.2, 0.1], [0.62, 1.2, 4.6], 0.06, WOOD),
        rod([-1.3, 1.05, 1.9], [2.1, 1.25, 4.9], 0.05, WOOD),
        ...Array.from({ length: 9 }, (_, i) => rod([-1.2 + i * 0.35, 1.05 + i * 0.022, 1.93 + i * 0.309], [-0.85 + i * 0.35, 1.05 + i * 0.022, 2.24 + i * 0.309], 0.11 + 0.03 * (i % 2), CLOTH)),
        rod([0.61, 1.2, 4.5], [2.5, 1.2, 1.1], 0.012, IRON),
        rod([0.61, 1.2, 4.5], [-1.9, 1.2, 1.1], 0.012, IRON),
      ],
      {
        eye: [-2.6, -6.6, 1.7],
        at: [0.3, 2, 2],
        fov: 50,
        roll: 0.04,
        sun: true,
        light: unit([0.55, 0.62, 0.36]),
        palette: SEA,
        seed: 39,
        rim: 0.6,
        line: 1.1,
        dense: 0.9,
        shade: (p, n) => (n[2] > 0.9 ? 0.3 : 0.34),
        sky: seaSky,
      },
    ),
  );
};

const plain = (x) => {
  const arrow = (a, b, turn) => {
    const way = [Math.cos(turn), Math.sin(turn), 0],
      side = [-way[1], way[0], 0];
    return [rod([a, b, 0.05], plus([a, b, 0.05], way, 0.85), 0.012, WOOD, 1.2), ...[-1, 1].map((k) => slab(plus(plus([a, b, 0.055], way, 0.09), side, k * 0.022), [way, side, [0, 0, 1]], [0.09, 0.016, 0.003], CLOTH, 1.2)), slab(plus([a, b, 0.05], way, 0.88), [way, side, [0, 0, 1]], [0.04, 0.02, 0.006], IRON)];
  };
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        ...Array.from({ length: 17 }, (_, i) => rod([1.1 + Math.sin(i * 0.12) * 0.12, 3.4, i * 0.3], [1.1 + Math.sin(i * 0.12 + 0.12) * 0.12, 3.4, i * 0.3 + 0.3], 0.2 + 0.035 * (i % 2) - i * 0.003, WOOD, 0.85 + 0.2 * (i % 2))),
        rod([-1.5, -1, 0.13], [-0.75, -0.5, 0.15], 0.115, CLOTH),
        rod([-0.77, -0.52, 0.15], [-0.71, -0.48, 0.15], 0.13, IRON),
        ...[0, 1, 2, 3].map((i) => rod([-0.75, -0.5, 0.11 + i * 0.025], [-0.35 + i * 0.03, -0.26 + i * 0.03, 0.12 + i * 0.03], 0.01, WOOD, 1.2)),
        ...arrow(0.15, -1.1, 0.5),
        ...arrow(-0.6, -1.7, 0.15),
      ],
      {
        eye: [-0.5, -5.6, 1.25],
        at: [0.35, 3, 1.85],
        fov: 50,
        roll: -0.03,
        sun: true,
        light: unit([-0.7, 0.42, 0.34]),
        palette: DAWN,
        seed: 43,
        rim: 0.6,
        line: 1.1,
        shade: (p, n) => (n[2] > 0.9 ? 0.4 : 0.32),
        sky: land(dawnSky, [{ at: 700, high: 90, wide: 420, colour: '#565069', scratch: '#26253a', s: 23 }]),
      },
    ),
  );
};

const city = (x) => {
  const homes = Array.from({ length: 22 }, (_, i) => {
    const row = Math.floor(i / 5.5),
      a = -9 + (i % 5.5) * 3.5 + random(i, 2, 5) * 0.8 + row * 0.7,
      b = 2 + row * 4.4;
    return home(a, a + 2.5 + random(i, 3, 5), b, b + 3, 1.9 + row * 1.35 + random(i, 4, 5) * 1.3, i);
  }).flat();
  hatch.onto(
    x,
    hatch.draw([ground(), ...homes], {
      eye: [-1.6, -7.6, 4.1],
      at: [0.4, 8, 3.7],
      fov: 52,
      roll: 0.03,
      sun: true,
      light: unit([0.78, -0.42, 0.42]),
      palette: DAWN,
      stone: [0.6, 0.3, 0.022],
      seed: 51,
      rim: 0.6,
      line: 1.1,
      shade: (p, n) => (n[2] > 0.5 ? 0.4 : 0.32),
      sky: land(dawnSky, [{ at: 520, high: 170, wide: 420, colour: '#6d5f7a', scratch: '#4a4560', s: 31 }]),
    }),
  );
};

const redSky = (a, y) => hex(['#0b0709', '#170d12', '#241318', '#3a181a'][Math.min(3, Math.floor(cl(fbm(a / 420 + y / 700, y / 90, 3, 5) * 1.3 - 0.28 + y / 3200) * 5))]);
const clods = (n, s, spot, size) =>
  Array.from({ length: n }, (_, i) => {
    const pick = (k) => random(i, k, s) - 0.5,
      u = unit([1, pick(1) * 2, pick(2)]),
      v = unit(cross([pick(3), pick(4), 1], u)),
      r = size * (0.4 + Math.pow(random(i, 5, s), 2));
    return slab(spot(random(i, 6, s), random(i, 7, s), r * 0.2), [u, v, cross(u, v)], [r, r * 0.8, r * 0.6], EARTH);
  });
const dug = ({ bend, half, deep, heap }) => {
  const lip = (side, a) => bend(a) + side * half * (0.75 + 0.85 * (fbm(a * 0.7, side, 81, 2) - 0.2) + 0.5 * (fbm(a * 3.1, side, 82, 3) - 0.5));
  const height = (a, b) => {
    const side = b < bend(a) ? -1 : 1,
      out = (b - lip(side, a)) * side,
      loose = smooth(2.6, 0.9, out) * smooth(-0.1, 0.35, out),
      pile = heap * (0.35 + 1.3 * smooth(0.3, 0.7, fbm(a * 0.55, side * 3, 83, 2))),
      wall = out + 0.45 * (fbm(a * 2.4, b * 2.4, 84, 3) - 0.5);
    return (
      -deep * smooth(0.02, -0.5, wall) +
      pile * smooth(0, 0.8, out) * smooth(2.1, 0.8, out) +
      loose * (0.5 * (fbm(a * 2.2, b * 2.2, 85, 3) - 0.5) + 0.22 * (fbm(a * 7, b * 7, 86, 2) - 0.5)) +
      0.05 * (fbm(a * 3, b * 3, 87, 2) - 0.5) * smooth(3.4, 2.6, out)
    );
  };
  return { lip, height };
};
const dwelling = (x0, x1, y0, y1, high, s, side, entered) => {
  const wall = side < 0 ? x0 : x1,
    own = (k) => random(s, k, 91),
    onWall = (a, b, z0, z1, thick, material, tone) => block(wall - thick, wall + thick, a, b, z0, z1, material, tone),
    onFront = (a, b, z0, z1, thick, material, tone) => block(a, b, y0 - thick, y0 + thick, z0, z1, material, tone),
    door = (put, at) => [
      put(at - 0.5, at + 0.5, 0, 1.95, 0.03, WOOD, 0.2),
      put(at - 0.62, at - 0.5, 0, 1.95, 0.09, WOOD, 0.8),
      put(at + 0.5, at + 0.62, 0, 1.95, 0.09, WOOD, 0.8),
      put(at - 0.8, at + 0.8, 1.95, 2.17, 0.14, WOOD),
    ],
    window = (put, at, z) => [put(at - 0.24, at + 0.24, z, z + 0.55, 0.03, WOOD, 0.2), put(at - 0.38, at + 0.38, z + 0.55, z + 0.68, 0.1, WOOD), put(at - 0.32, at + 0.32, z - 0.08, z, 0.08, STONE)],
    rim = (from, to, put, k) =>
      Array.from({ length: 4 }, (_, i) => {
        const long = (to - from) / 4;
        return put(from + i * long, from + (i + 1) * long, high, high + 0.18 + 0.32 * own(k + i), 0.12, STONE);
      }),
    beams = (from, to, rodAt) => Array.from({ length: Math.floor((to - from) / 0.8) }, (_, i) => rodAt(from + 0.5 + i * 0.8, high - 0.32 - 0.05 * own(i + 30))),
    upper = own(1) > 0.5 ? [block(x0 + (side < 0 ? 1.5 : 0.2), x1 - (side < 0 ? 0.2 : 1.5), y0 + 1, y1 - 0.3, high, high + 1.9, STONE), block(x0 + (side < 0 ? 1.4 : 0.1), x1 - (side < 0 ? 0.1 : 1.4), y0 + 0.9, y1 - 0.2, high + 1.9, high + 2.05, WOOD)] : [];
  return [
    block(x0, x1, y0, y1, 0, high, STONE, 0.88 + 0.2 * own(2)),
    ...rim(y0, y1, onWall, 10),
    ...rim(x0, x1, onFront, 20),
    ...beams(y0, y1, (at, z) => rod([wall - side * 0.1, at, z], [wall + side * 0.38, at, z], 0.075, WOOD)),
    ...door(onWall, y0 + (y1 - y0) * 0.36),
    ...window(onWall, y0 + (y1 - y0) * 0.8, 1.7),
    ...window(onFront, wall - side * (x1 - x0) * (entered ? 0.13 : 0.3), entered ? 1.5 : high - 1.5),
    ...(entered ? door(onFront, wall - side * (x1 - x0) * 0.47) : []),
    ...upper,
  ];
};
const trench = (x, burning) => {
  const bend = (y) => 0.4 * Math.sin(y * 0.55 + 0.8) + 0.16 * Math.sin(y * 1.7),
    { lip, height } = dug({ bend, half: 1.5, deep: 2.2, heap: 0.75 }),
    beside = (side) => (a, b, up) => {
      const y = -2 + 15 * Math.pow(b, 1.3),
        across = lip(side, y) + side * (0.1 + 2.1 * a);
      return [across, y, height(y, across) + up];
    };
  const homes = [[-1, 3.2], [7.6, 11.6], [16.4, 21], [26, 31], [36, 42]].flatMap(([a, b], i) => [
    ...dwelling(4.2 + random(i, 2, 5) * 0.4, 8.4, a, b, 3.1 + random(i, 5, 9) * 0.9, i + 3, -1, true),
    ...[1, 2].map((k) => block(4.4 + k * 4.3, 8.4 + k * 4.3, a + k * 0.6, b, 0, 3 + random(i, 5 + k, 9) * 1.4, STONE)),
  ]);
  const front = [field([-6, 0.5], [-6, 90], [-2.4, 1.6], (a, b) => (a < lip(-1, b) ? height(b, a) : -9), EARTH), block(-90, -6, -90, 160, -9, 0, EARTH), ...clods(60, 27, beside(-1), 0.13)],
    behind = [field([-3, 6], [-6, 90], [-2.4, 1.6], (a, b) => (a < bend(b) ? -2.2 : height(b, a)), EARTH), block(6, 90, -90, 160, -9, 0, EARTH), block(-6, 6, 90, 160, -9, 0, EARTH), ...clods(30, 23, beside(1), 0.13), ...homes],
    view = {
      eye: [-3.4, -5.2, 3.6],
      at: [0.5, 8, 1],
      fov: 60,
      roll: 0.05,
      stone: [0.56, 0.27, 0.018],
      seed: 61,
      line: 1.2,
      ...(burning
        ? { light: [0, 4, 1.4], reach: 7, palette: FIRE, rim: 0.2, shade: () => 0.28, sky: redSky }
        : { sun: true, light: unit([0.72, -0.42, 1.25]), palette: DAWN, rim: 0.5, shade: (p, n) => (n[2] > 0.5 ? 0.4 : 0.3), sky: land(dawnSky, [{ at: 500, high: 90, wide: 420, colour: '#6d5f7a', scratch: '#4a4560', s: 31 }]) }),
    };
  hatch.onto(x, hatch.draw([...front, ...behind], view));
  if (!burning) return;
  const walls = [0.24, 0.4, 0.56, 0.72, 0.88, 1.06].map((t) => {
    const [a, b, slope] = [340 - 36 * t, 525 + 31 * t, 1 / (1.287 - 0.754 * t)],
      base = (q) => b + (q - a) * slope;
    return { from: Math.round(a), base, high: (q) => 34 + (base(q) - b) * 0.42 };
  });
  hatch.blaze(x, walls, { s: 88, curls: 0.3, colours: FLAMES });
  hatch.onto(x, hatch.draw(front, { ...view, sky: () => null }));
  hatch.sparks(120, 31, [200, 80, 960, 800], 30, ['#e2521f', '#ffc685']);
};
const ditch = (x) => trench(x, false);
const blazing = (x) => trench(x, true);
const mouth = (x) => {
  const side = (sign, i) => {
    const near = 4.4 + i * 4.2,
      [a, b] = [sign * (3.3 + random(i, sign + 2, 5) * 0.7), sign * 9];
    return dwelling(Math.min(a, b), Math.max(a, b), near, near + 4, 3.1 + random(i, sign + 5, 9) * 1.1, i * 2 + sign + 20, -sign);
  };
  const { lip, height } = dug({ bend: (a) => 2.6 + 0.16 * Math.sin(a * 0.9 + 1), half: 1.2, deep: 2.4, heap: 0.4 }),
    beside = (a, b, up) => {
      const at = a * 11 - 5.5,
        near = lip(-1, at) - 0.1 - 1.6 * b;
      return [at, near, height(at, near) + up];
    };
  const front = [field([-9, 9], [-3, 2.8], [-2.6, 1.2], (a, b) => (b < lip(-1, a) ? height(a, b) : -9), EARTH), block(-90, 90, -90, -3, -4, 0, EARTH), ...clods(45, 21, beside, 0.12)],
    behind = [field([-9, 9], [1, 7], [-2.6, 1.2], (a, b) => (b < 2.6 ? -2.4 : height(a, b)), EARTH), block(-90, 90, 7, 160, -4, 0, EARTH), block(-90, -9, -3, 7, -4, 0, EARTH), block(9, 90, -3, 7, -4, 0, EARTH), ...[0, 1, 2, 3, 4, 5].flatMap((i) => [...side(-1, i), ...side(1, i)])],
    view = {
      eye: [-0.5, -6.6, 4.2],
      at: [0.1, 8, 1.1],
      fov: 56,
      roll: 0.045,
      light: [0, 3, 1.4],
      reach: 5.2,
      palette: FIRE,
      stone: [0.56, 0.27, 0.018],
      seed: 61,
      rim: 0.2,
      line: 1.2,
      shade: () => 0.28,
      sky: redSky,
    };
  hatch.onto(x, hatch.draw([...front, ...behind], view));
  const walls = [0, 0.33, 0.66, 1].map((t) => {
    const [from, to] = [Math.round(196 - 62 * t), Math.round(880 + 82 * t)];
    return { from, to, base: (q) => 905 + 105 * t + (q - 540) * 0.03, high: (q) => 60 + 140 * smooth(from - 60, from + 260, q) * smooth(to + 60, to - 260, q) };
  });
  hatch.blaze(x, walls, { s: 57, curls: 0.3, colours: FLAMES });
  hatch.onto(x, hatch.draw(front, { ...view, sky: () => null }));
  hatch.sparks(120, 31, [200, 80, 960, 800], 30, ['#e2521f', '#ffc685']);
};
const glow = (x) => {
  hatch.onto(
    x,
    hatch.draw([block(-90, 90, -90, 5.9, -3, 0, EARTH), block(-90, 90, 7, 160, -3, 0, EARTH), ...Array.from({ length: 12 }, (_, i) => home(-13 + i * 2.3, -11.2 + i * 2.3 + random(i, 3, 9), 9 + (i % 3) * 1.8, 13 + (i % 3), 1.7 + random(i, 5, 9) * 1.9, i + 40)).flat()], {
      eye: [0, -9, 2.4],
      at: [0, 8, 3.6],
      fov: 52,
      light: [0.4, 6.6, 0.8],
      reach: 7,
      palette: FIRE,
      stone: [0.6, 0.3, 0.022],
      seed: 67,
      rim: 0.3,
      line: 1.1,
      shade: () => 0.24,
      sky: (a, y) => {
        const star = random(a / 5, y / 5, 77) > 0.9965 && y < 520;
        const low = y / 900 + (fbm(a / 420, y / 70, 13, 5) - 0.5) * 0.5;
        return hex(star ? '#ffe9b0' : ['#080a14', '#0e1020', '#1b1424', '#331820', '#57211f'][low < 0.34 ? 0 : low < 0.5 ? 1 : low < 0.64 ? 2 : low < 0.78 ? 3 : 4]);
      },
    }),
  );
  hatch.blaze(x, [{ base: () => 942, high: () => 150 }, { base: () => 950, high: () => 80 }], { s: 5, colours: FLAMES });
  hatch.sparks(60, 37, [240, 260, 860, 760], 18, ['#e2521f', '#ffc685']);
};
