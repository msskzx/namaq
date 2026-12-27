const { STONE, WOOD, IRON, EARTH, CLOTH, WATER, plus, cross, unit, block, slab, rod, random, ground, land, boulder, tent, field, dwelling, scaled } = hatch;
const { fbm, smooth } = manhwa;

const EARLY = ['#090d14', '#1a2433', '#3f4d5e', '#b99a78', '#f6e2bd'];
const DUST = ['#120d08', '#33261a', '#6e5535', '#d0a25c', '#f7e2b0'];
const OLIVE = ['#0c0e08', '#232817', '#505a31', '#b3ad66', '#f1ebbd'];
const RUST = ['#100906', '#331b12', '#73402a', '#cf8a5c', '#f8dcb8'];
const NOON = ['#0a1112', '#1f3133', '#4c6a69', '#a9bfae', '#f3f3da'];
const EVENING = ['#0f0911', '#2d1828', '#66314a', '#d7775a', '#fcd09a'];
const VIOLET = ['#0a0a15', '#1d1d38', '#444270', '#9c8fbf', '#ece0f4'];
const AMBER = ['#0e0a07', '#2b1d12', '#614323', '#d89a42', '#fbe3a6'];
const NIGHT = ['#06080e', '#131a2a', '#2c3850', '#d9622c', '#ffc98a'];
const FLAMES = ['#8f1f12', '#e2521f', '#ff9a3c', '#ffe9b0'];

const sky = (colours, s, { wide = 440, tall = 46, tilt = 0.05, deep = 760 } = {}) => {
  const bands = hatch.bands(colours, colours.slice(1).map((_, i) => 0.16 + (i * 0.7) / (colours.length - 2)));
  return (x, y) => {
    const w = fbm(x / wide, y / (tall * 2.4), s, 3),
      c = fbm(x / (wide * 0.8) + w * 2.2, y / tall + w * 1.5, s + 4, 5);
    return bands((y + x * tilt) / deep + (c - 0.5) * 0.7);
  };
};
const stones = (n, s, [x0, x1, y0, y1], size) => Array.from({ length: n }, (_, i) => boulder([x0 + (x1 - x0) * random(i, 1, s), y0 + (y1 - y0) * random(i, 2, s)], size * (0.5 + random(i, 3, s)), s * 7 + i)).flat();
const worn = (scale, much = 0.8) => ([x, y, z = 0]) => (z > 0.02 ? 0.95 : 1 - much * smooth(0.42, 0.62, fbm(x / scale, y / scale, 33, 3)));

const acacia = ([x, y], high, s, wide = 2.2) => {
  const top = [x + (random(s, 1, 4) - 0.5) * 0.6, y, high * 0.56],
    arms = Array.from({ length: 6 }, (_, i) => {
      const turn = i * 1.05 + random(s, i, 5);
      return [top[0] + Math.cos(turn) * wide * 0.72, y + Math.sin(turn) * wide * 0.6, high * (0.86 + 0.1 * random(s, i, 6))];
    }),
    leaves = Array.from({ length: 34 }, (_, i) => {
      const turn = random(i, s, 7) * 6.3,
        far = Math.sqrt(random(i, s, 8)) * wide,
        u = unit([Math.cos(i), Math.sin(i), (random(i, s, 9) - 0.5) * 0.35]),
        v = unit(cross([0.1, 0.2, 1], u));
      return slab([top[0] + Math.cos(turn) * far, y + Math.sin(turn) * far * 0.8, high * (1 + 0.1 * random(i, s, 10) - 0.07 * (far / wide) ** 2)], [u, v, cross(u, v)], [0.5, 0.36, 0.09], EARTH, 0.8 + 0.35 * random(i, s, 11));
    });
  return [rod([x - 0.12, y, -0.1], [x + 0.06, y, high * 0.3], 0.13, WOOD), rod([x + 0.06, y, high * 0.28], top, 0.1, WOOD), ...arms.map((arm) => rod(top, arm, 0.045, WOOD)), ...leaves];
};
const spearLying = ([x, y], turn, long = 2.2, z = 0.05) => {
  const way = [Math.cos(turn), Math.sin(turn), 0],
    side = [-way[1], way[0], 0];
  return [rod([x, y, z], plus([x, y, z], way, long), 0.02, WOOD, 1.1), slab(plus([x, y, z], way, long + 0.1), [way, side, [0, 0, 1]], [0.13, 0.035, 0.012], IRON, 1.2)];
};
const folded = ([x, y], turn, s) => {
  const u = [Math.cos(turn), Math.sin(turn), 0],
    v = [-u[1], u[0], 0];
  return [0, 1, 2].map((i) => slab([x + (random(s, i, 3) - 0.5) * 0.08, y, 0.04 + i * 0.07], [u, v, [0, 0, 1]], [0.44 - i * 0.05, 0.3 - i * 0.03, 0.035], CLOTH, 0.85 + 0.15 * i));
};
const cairn = ([x, y], r, s) =>
  Array.from({ length: 16 }, (_, i) => {
    const level = i < 7 ? 0 : i < 12 ? 1 : i < 15 ? 2 : 3,
      turn = i * 2.4 + s,
      far = [0.72, 0.46, 0.2, 0][level] * r,
      u = unit([Math.cos(turn), Math.sin(turn), (random(i, s, 2) - 0.5) * 0.5]),
      v = unit(cross([(random(i, s, 3) - 0.5) * 0.6, 0, 1], u));
    return slab([x + Math.cos(turn) * far, y + Math.sin(turn) * far, r * (0.17 + level * 0.3)], [u, v, cross(u, v)], [r * (0.36 + 0.12 * random(i, s, 4)), r * 0.28, r * 0.18], EARTH, 0.85 + 0.3 * random(i, s, 5));
  });
const bow = ([x, y, z], r, lean) => {
  const at = (t) => [x - (Math.cos(t) - 0.4) * r * 0.75 + lean * Math.sin(t) * r, y + 0.12 * Math.sin(t) * r, z + (Math.sin(t) + 0.913) * r],
    ends = [-1.15, 1.15];
  return [...Array.from({ length: 12 }, (_, i) => rod(at(-1.15 + i * 0.192), at(-1.15 + (i + 1) * 0.192), 0.03, WOOD, 1.1)), rod(at(ends[0]), at(ends[1]), 0.008, IRON)];
};
const quiver = (from, to) => {
  const way = unit(plus(to, from, -1));
  return [rod(from, to, 0.11, CLOTH), rod(plus(to, way, -0.03), plus(to, way, 0.04), 0.125, IRON), ...[0, 1, 2, 3, 4].map((i) => rod(to, plus(plus(to, way, 0.34 + 0.05 * (i % 3)), [(i - 2) * 0.035, 0.02 * (i % 2), 0]), 0.012, WOOD, 1.2))];
};

const view = (objects, o) => (x) => {
  hatch.onto(x, hatch.draw(objects(), { fov: 50, sun: true, seed: 5, rim: 0.5, line: 1.1, through: worn(5), shade: (p, n) => (n[2] > 0.8 ? 0.36 : 0.32), ...o }));
  o.after?.(x);
};

const pasture = view(
  () => [
    block(-90, 90, -90, 90, -1, 0, EARTH),
    rod([0.4, 0.2, 0], [0.4, 0.2, 0.42], 0.86, WOOD, 0.9),
    rod([0.4, 0.2, 0.16], [0.4, 0.2, 0.22], 0.89, IRON),
    rod([0.4, 0.2, 0.4], [0.4, 0.2, 0.435], 0.74, WATER, 1.3),
    ...boulder([-1.6, 0.4], 0.35, 3),
    ...boulder([2.1, -0.8], 0.28, 6),
    ...acacia([-2.9, 6.5], 3.4, 2, 2.1),
    ...acacia([4.6, 11], 3.6, 5, 2.3),
  ],
  { eye: [-0.4, -5.8, 1.6], at: [0.4, 5, 2.1], roll: 0.03, light: unit([0.72, 0.34, 0.36]), palette: EARLY, seed: 71, sky: land(sky(['#1a2433', '#33445a', '#5e6b7c', '#a48f86', '#e4bd90', '#f9e7c6'], 7), [{ at: 700, high: 250, wide: 420, colour: '#3f4d5e', scratch: '#1a2433', s: 6 }]) },
);

const empty = view(
  () => [
    ground(),
    ...Array.from({ length: 24 }, (_, i) => {
      const at = (k, z) => [0.4 + Math.cos(0.9 + k * 0.2) * 3.8, 4.4 + Math.sin(0.9 + k * 0.2) * 3.2, z + (random(k, z * 9, 6) - 0.5) * 0.12],
        broken = i > 17 && i < 21;
      return broken ? [] : [rod(at(i, -0.1), plus(at(i, 1.1 + random(i, 2, 6) * 0.3), [(random(i, 1, 6) - 0.5) * 0.3, 0, 0]), 0.06, WOOD), ...(i === 17 ? [] : [rod(at(i, 0.45), at(i + 1, 0.4), 0.035, WOOD), rod(at(i, 0.85), at(i + 1, 0.85), 0.035, WOOD)])];
    }).flat(),
    rod([-1.3, -1.7, 0.05], [0.4, -1.1, 0.06], 0.035, WOOD, 1.1),
    ...boulder([2, -0.9], 0.3, 4),
  ],
  {
    eye: [-0.2, -6.2, 2],
    at: [0.5, 5, 1.9],
    roll: -0.05,
    light: unit([0.66, 0.2, 0.44]),
    palette: DUST,
    seed: 73,
    sky: (x, y) => {
      const swell = fbm(x / 170, y / 120, 14, 5),
        torn = fbm(x / 26 + y / 60, y / 17, 18, 4) - 0.5,
        plume = smooth(430, 40, Math.hypot((x - 680) * (x < 680 ? 0.62 : 1.05), (y - 725) * 2)) + (swell - 0.5) * 0.95 + torn * 0.5;
      if (y < 740 && plume > 0.4) return hex(plume > 0.86 ? '#6e5535' : plume > 0.62 ? '#8a6a3c' : '#a98453');
      return land(sky(['#4a3a28', '#6e5535', '#a98453', '#d9b374', '#f7e2b0'], 9), [{ at: 690, high: 130, wide: 380, colour: '#33261a', scratch: '#6e5535', s: 8 }])(x, y);
    },
  },
);

const ROCKS = [[-2.5, 0.5, 0.62], [-1.75, 0.1, 0.36], [-3.3, 1.6, 0.7], [2.5, 0.3, 0.55], [3.2, 1.5, 0.75], [1.75, -0.7, 0.3], [-0.5, -1.6, 0.24]];
const crag = (x, y) => {
  const [dx, dy] = [0.5 * (fbm(x * 1.9, y * 1.9, 41, 3) - 0.5), 0.5 * (fbm(x * 1.9, y * 1.9, 42, 3) - 0.5)],
    rock = Math.max(...ROCKS.map(([a, b, r]) => r * 1.25 * Math.sqrt(Math.max(0, 1 - ((x + dx - a) ** 2 + ((y + dy - b) * 1.25) ** 2) / (r * r)))));
  return -5 * smooth(1.6, 8, y + 2 * (fbm(x * 0.5, 2, 43, 2) - 0.5)) + rock * (0.55 + 1.5 * Math.abs(fbm(x * 2.6 + y, y * 2.6, 44, 4) - 0.5) * 2) + 0.3 * (fbm(x * 0.9, y * 0.9, 45, 4) - 0.5) + 0.1 * (fbm(x * 5, y * 5, 46, 2) - 0.5);
};
const hill = view(
  () => [
    field([-9, 9], [-5, 9], [-5.6, 1.4], crag, EARTH),
    block(-90, 90, 9, 160, -6, -5, EARTH),
    ...Array.from({ length: 12 }, (_, i) => {
      const [row, side] = [Math.floor(i / 4), i % 2 ? 1 : -1];
      return scaled(dwelling(0, 3.4 + random(i, 1, 9) * 1.4, 0, 3.2 + random(i, 2, 9), 2.7 + random(i, 3, 9) * 0.9, i + 7, side, true), 0.6, [-4.3 + (i % 4) * 3.1 + row * 0.9 + random(i, 4, 9) * 0.4, 17.5 + row * 3.4 + random(i, 5, 9) * 0.6, -5]);
    }).flat(),
  ],
  { eye: [-0.6, -5.2, 2], at: [0.6, 12, -0.4], roll: 0.05, stone: [0.3, 0.15, 0.012], light: unit([0.78, -0.4, 0.4]), palette: DUST, seed: 77, sky: land(sky(['#2d3440', '#5b5a5c', '#9b7f63', '#dba763', '#f5d48c', '#fff1c9'], 15), [{ at: 520, high: 190, wide: 460, colour: '#6e5535', scratch: '#33261a', s: 17 }]) },
);

const tree = view(
  () => [ground(), ...acacia([0.7, 1.6], 4.3, 3, 2.9), ...bow([0.36, 1.25, 0.02], 0.86, 0.22), ...quiver([-1.35, 0.2, 0.12], [-0.62, 0.62, 0.16]), ...boulder([1.7, 0.9], 0.4, 7), ...boulder([-2.4, 3.4], 0.5, 9), ...acacia([-4.6, 12], 3.4, 8, 2)],
  { eye: [-0.8, -5, 1.25], at: [0.2, 3, 1.95], roll: -0.04, light: unit([-0.6, -0.42, 0.62]), palette: OLIVE, seed: 79, sky: land(sky(['#505a31', '#868550', '#b3ad66', '#dcd494', '#f1ebbd'], 19), [{ at: 700, high: 210, wide: 400, colour: '#232817', scratch: '#505a31', s: 12 }]) },
);

const wall = (way, s) =>
  Array.from({ length: 30 }, (_, i) => {
    const row = i % 5,
      deep = Math.floor(i / 5),
      u = unit([1, (random(i, 1, s) - 0.5) * 0.9, (random(i, 2, s) - 0.5) * 0.5]),
      v = unit(cross([(random(i, 3, s) - 0.5) * 0.5, 0.1, 1], u));
    return slab([way * (2.5 + row * 0.42 + random(i, 4, s) * 0.6 - deep * 0.12), -1.5 + deep * 2.5 + random(i, 5, s), 0.6 + row * 1.6], [u, v, cross(u, v)], [1.25, 1.5, 1.05], EARTH, 0.8 + 0.35 * random(i, 6, s));
  });
const gorge = view(() => [ground(), ...wall(-1, 21), ...wall(1, 22), ...stones(15, 23, [-1.1, 1.3, -1.8, 7], 0.36)], {
  eye: [0.15, -6.4, 1.1],
  at: [-0.1, 6, 3.3],
  fov: 56,
  roll: 0.07,
  light: unit([-0.55, 0.1, 0.72]),
  palette: RUST,
  seed: 83,
  shade: (p, n) => (n[2] > 0.8 ? 0.3 : 0.27),
  sky: sky(['#cf8a5c', '#e2ab7a', '#f1c795', '#f8dcb8'], 25),
});

const cairns = view(
  () => [ground(), ...cairn([-0.9, -0.6], 0.62, 2), ...cairn([1.9, 3], 0.6, 5), ...cairn([-1.6, 7], 0.6, 8), ...cairn([2.6, 12.5], 0.62, 11), ...folded([0.75, -1.5], 0.3, 1), ...folded([1.35, 0.3], -0.4, 4), ...folded([-0.3, 2.6], 0.6, 6), ...spearLying([-0.6, -2], 0.42, 2), ...spearLying([0.1, 0.8], 0.2, 2.2), ...spearLying([-2.4, 3.2], -0.25, 2.2), ...spearLying([0.4, 5.6], 0.5, 2.2)],
  { eye: [-0.3, -5.8, 2.2], at: [0.3, 4, 1.35], roll: -0.05, light: unit([-0.7, 0.1, 0.5]), palette: DUST, seed: 87, sky: land(sky(['#6e5535', '#a98453', '#d0a25c', '#ecc98a', '#f7e2b0'], 27), [{ at: 620, high: 260, wide: 420, colour: '#6e5535', scratch: '#33261a', s: 16 }]) },
);

const horn = (x) =>
  hatch.massif(x, sky(['#4c6a69', '#7d9891', '#a9bfae', '#d5dcc4', '#f3f3da'], 31), [
    { top: (a) => 560 + Math.sin(a / 150 + 2) * 60 - a * 0.05, colours: ['#1f3133', '#2d4547', '#4c6a69', '#7d9891', '#a9bfae'], seed: 33 },
    { top: (a) => 300 + Math.abs(a - 620) ** 1.12 * 0.85 + Math.sin(a / 46) * 14, colours: ['#0a1112', '#1f3133', '#4c6a69', '#a9bfae', '#f3f3da'], seed: 35 },
    { top: (a) => 1010 - 150 * smooth(420, 0, a) - 170 * smooth(620, 1080, a) + Math.sin(a / 60) * 12, colours: ['#070c0d', '#0a1112', '#1f3133', '#4c6a69', '#a9bfae'], seed: 38 },
  ]);

const grove = view(() => [ground(), ...[[-2.4, 1, 3.6], [2.7, 2.6, 3.9], [-1.1, 6.5, 3.6], [3.9, 9, 3.7], [0.9, 11, 3.5], [-4.2, 10, 3.8], [-2.4, 16, 3.6]].flatMap(([a, b, h], i) => acacia([a, b], h, i + 12, 1.9)), ...stones(7, 41, [-2.4, 2.6, -1.8, 5], 0.24)], {
  eye: [0.1, -5.8, 1.4],
  at: [0.3, 6, 2],
  roll: 0.04,
  light: unit([0.62, 0.36, 0.5]),
  palette: OLIVE,
  seed: 91,
  sky: (x, y) => {
    const dust = fbm(x / 260, y / 110, 43, 5) + smooth(420, 760, y) * 0.34 - 0.2;
    return hex(['#868550', '#b3ad66', '#dcd494', '#f1ebbd'][dust < 0.32 ? 0 : dust < 0.45 ? 1 : dust < 0.6 ? 2 : 3]);
  },
});

const shield = (at, way, r) => {
  const u = unit(cross(way, [0, 0, 1])),
    v = cross(way, u),
    disc = (off, back, front, radius, material, tone) => rod(plus(off, way, back), plus(off, way, front), radius, material, tone);
  return [
    disc(at, -0.05, 0, r, CLOTH, 0.7),
    disc(at, 0, 0.03, r * 0.9, CLOTH, 1.05),
    disc(at, 0.03, 0.1, r * 0.24, IRON, 1.1),
    disc(at, 0.1, 0.15, r * 0.13, IRON, 1.2),
    ...Array.from({ length: 11 }, (_, i) => disc(plus(plus(at, u, Math.cos(i * 0.571) * r * 0.76), v, Math.sin(i * 0.571) * r * 0.76), 0.03, 0.06, r * 0.05, IRON, 1.2)),
  ];
};
const spear = view(
  () => [ground(), rod([0.55, 0.2, -0.2], [0.95, 0.5, 3.15], 0.028, WOOD, 1.1), slab([0.976, 0.52, 3.36], [unit([0.12, 0.09, 1]), unit([1, 0, -0.12]), unit(cross([0.12, 0.09, 1], [1, 0, -0.12]))], [0.2, 0.06, 0.016], IRON, 1.2), slab([1.005, 0.542, 3.6], [unit([0.12, 0.09, 1]), unit([1, 0, -0.12]), unit(cross([0.12, 0.09, 1], [1, 0, -0.12]))], [0.12, 0.026, 0.012], IRON, 1.2), ...shield([-0.95, 0.35, 0.57], unit([-0.66, -0.62, 0.42]), 0.62), ...boulder([-0.62, 0.8], 0.55, 8), ...stones(5, 47, [-2.6, 2.7, 0.8, 6], 0.3)],
  { eye: [-0.5, -5.4, 1.1], at: [0.25, 3, 2], roll: -0.05, light: unit([-0.7, 0.36, 0.42]), palette: RUST, seed: 93, sky: land(sky(['#331b12', '#73402a', '#a9623f', '#cf8a5c', '#edbb8a', '#f8dcb8'], 45), [{ at: 700, high: 170, wide: 400, colour: '#331b12', scratch: '#73402a', s: 22 }]) },
);

const water = view(
  () => [ground(-0.4), slab([0.4, 1.6, 0.05], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [1.5, 2.5, 0.01], WATER, 1.5), slab([-0.2, 0.2, 0.07], [unit([1, 0.4, 0]), unit([-0.4, 1, 0]), [0, 0, 1]], [1.4, 1, 0.01], WATER, 1.5), ...stones(24, 51, [-2.8, -1.2, -1.5, 6], 0.4), ...stones(20, 53, [2.1, 3.6, -1, 6], 0.42), ...wall(-1.5, 26).slice(5), ...wall(1.55, 27).slice(5)],
  { eye: [-0.2, -5.6, 1.7], at: [0.3, 6, 1.9], fov: 54, roll: 0.05, light: unit([0.5, -0.45, 0.6]), palette: EVENING, shade: (p, n) => (n[2] > 0.8 ? 0.4 : 0.36), seed: 97, sky: land(sky(['#66314a', '#a04c54', '#d7775a', '#f0a570', '#fcd09a'], 49), [{ at: 620, high: 150, wide: 330, colour: '#2d1828', scratch: '#66314a', s: 25 }]) },
);

const pass = (x) => {
  const above = sky(['#0e0e1e', '#1d1d38', '#33325a', '#5b5688', '#9c8fbf'], 55, { deep: 900 });
  hatch.massif(x, (a, y) => (Math.hypot(a - 560, y - 210) < 40 && Math.hypot(a - 580, y - 200) > 36 ? hex('#f6eefb') : above(a, y)), [
    { top: (a) => 330 + Math.abs(a - 470) * 0.62 + Math.sin(a / 70) * 18, colours: ['#141428', '#1d1d38', '#33325a', '#444270', '#6f689c'], seed: 57, sun: -1 },
    { top: (a) => 250 + a * 1.15 + Math.sin(a / 40) * 20, colours: ['#0a0a15', '#1d1d38', '#444270', '#9c8fbf', '#ece0f4'], seed: 59, sun: -1 },
    { top: (a) => 1220 - a * 0.86 + Math.sin(a / 50) * 18, colours: ['#07070f', '#0a0a15', '#1d1d38', '#444270', '#9c8fbf'], seed: 61, sun: -1 },
  ]);
};

const skin = ([x, y, z], wide, long, s) => {
  const bend = (k) => [x + wide * 0.14 * Math.sin(k * 2.6 + s), y, z - k * long],
    girth = (k) => wide * (k < 0.16 ? 0.17 + 0.5 * k : 0.25 + 0.75 * Math.sin(smooth(0.16, 0.74, k) * 1.57)) * Math.sqrt(Math.max(0.02, 1 - smooth(0.74, 1, k) ** 2.4)) * (1 + 0.05 * Math.sin(k * 11 + s));
  return [
    ...Array.from({ length: 60 }, (_, i) => rod(bend(i / 60), bend((i + 1.05) / 60), girth((i + 0.5) / 60), CLOTH)),
    ...[0.1, 0.125, 0.15].map((k) => rod(bend(k), bend(k + 0.018), girth(k) + 0.022, WOOD, 0.8)),
    rod(bend(0.02), [x - 0.05, y, z + 0.34], 0.018, WOOD, 0.8),
    rod(bend(0.02), [x + 0.05, y, z + 0.34], 0.018, WOOD, 0.8),
  ];
};
const post = ([x, y], high, s) => [rod([x - 0.08, y + 0.05, -0.1], [x, y, high], 0.05, WOOD), rod([x, y, high - 0.06], [x - 0.13, y, high + 0.2], 0.035, WOOD), rod([x, y, high - 0.06], [x + 0.12, y, high + 0.2], 0.035, WOOD), ...stones(5, s, [x - 0.25, x + 0.25, y - 0.2, y + 0.2], 0.13)];
const skins = view(() => [ground(), ...post([-1.55, 1.1], 2.15, 3), ...post([1.6, 1.3], 2.02, 6), rod([-1.8, 1.1, 2.24], [1.85, 1.3, 2.1], 0.045, WOOD, 1.1), ...skin([-0.6, 1.14, 1.86], 0.44, 1.25, 1), ...skin([0.72, 1.23, 1.82], 0.33, 0.95, 4), rod([0.35, -0.6, 0.02], [0.35, -0.6, 0.2], 0.26, WOOD), rod([0.35, -0.6, 0.19], [0.35, -0.6, 0.205], 0.21, WATER, 1.3), ...stones(9, 58, [-2.6, 2.8, 1.9, 4], 0.26)], {
  eye: [0.1, -4.3, 1.7],
  at: [0.15, 1, 0.95],
  roll: -0.04,
  light: unit([-0.75, 0.05, 0.42]),
  palette: AMBER,
  seed: 101,
  sky: land(sky(['#2b1d12', '#614323', '#9c6b31', '#d89a42', '#f0c271'], 63), [{ at: 460, high: 150, wide: 400, colour: '#2b1d12', scratch: '#614323', s: 28 }]),
});

const night = (x) => {
  hatch.onto(
    x,
    hatch.draw([ground(), ...stones(8, 65, [-0.4, 0.8, 0.9, 1.5], 0.2), ...[0, 1, 2, 3].map((i) => rod([0.2 + Math.cos(i * 1.6) * 0.5, 1.3 + Math.sin(i * 1.6) * 0.4, 0.05], [0.2 - Math.cos(i * 1.6) * 0.1, 1.3, 0.4], 0.06, WOOD)), ...tent([-3.6, 5.4], 0.5, { s: 3, long: 2.3, high: 2.1 }), ...folded([1.75, 0.6], 0.2, 2), ...folded([2.2, 1.3], -0.3, 4), ...[0, 1, 2, 3, 4].map((i) => rod([2.5 + i * 0.14, 2.6 + i * 0.05, 0], [2.2 + i * 0.2, 2.9, 2.5 + 0.06 * i], 0.022, WOOD)), ...[0, 1, 2, 3, 4].map((i) => slab([2.18 + i * 0.205, 2.92, 2.64 + 0.06 * i], [unit([-0.1, 0.1, 1]), [1, 0, 0], [0, 1, 0]], [0.15, 0.045, 0.012], IRON, 1.1)), ...acacia([4, 7.5], 3.7, 6, 2.2)], {
      eye: [-0.5, -5.6, 1.45],
      at: [0.2, 4, 1.95],
      fov: 50,
      roll: 0.04,
      light: [0.2, 1.1, 0.95],
      reach: 4.6,
      palette: NIGHT,
      seed: 103,
      rim: 0.3,
      line: 1.2,
      shade: () => 0.27,
      sky: land(
        (a, y) => {
          const c = fbm(a / 380, y / 60, 67, 5);
          return hex(y < 560 && random(a / 5, y / 5, 71) > 0.9962 ? '#dfe6f2' : c > 0.6 ? '#1c2740' : c > 0.5 ? '#131a2a' : '#0a0e18');
        },
        [{ at: 700, high: 230, wide: 420, colour: '#06080e', scratch: '#131a2a', s: 31 }],
      ),
    }),
  );
  hatch.flames(x, { at: [548, 965], wide: 104, high: 330, lean: 22, s: 21, colours: FLAMES });
  hatch.sparks(36, 73, [470, 460, 760, 860], 16, ['#e2521f', '#ffc685']);
};

const morning = view(
  () => [ground(), ...[-0.35, 0, 0.4].map((d, i) => rod([1.5 + d, 1.4 + i * 0.3, -0.2], [1.65 + d * 1.3, 1.6 + i * 0.3, 2.9 + 0.12 * i], 0.024, WOOD, 1.1)), ...[-0.35, 0, 0.4].map((d, i) => slab([1.66 + d * 1.33, 1.62 + i * 0.3, 3.08 + 0.12 * i], [unit([0.06, 0.06, 1]), [1, 0, 0], [0, 1, 0]], [0.18, 0.05, 0.014], IRON, 1.2)), ...folded([-0.7, -0.5], 0.3, 3), ...folded([-1.1, 0.6], -0.2, 5), ...stones(7, 75, [-2.8, 2.8, 1, 7], 0.26), ...acacia([-3.4, 8], 3.6, 4, 2.2)],
  { eye: [-0.2, -5.8, 1.5], at: [0.3, 5, 2.1], roll: -0.03, light: unit([0.74, 0.36, 0.38]), palette: EARLY, seed: 107, sky: land(sky(['#5e6b7c', '#a48f86', '#d9ab86', '#efcb9c', '#fbeccf'], 77), [{ at: 700, high: 280, wide: 460, colour: '#5e6b7c', scratch: '#3f4d5e', s: 34 }]) },
);
