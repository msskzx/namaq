const { STONE, WOOD, IRON, EARTH, CLOTH, plus, cross, unit, block, slab, rod, random, ground, land, tent } = hatch;
const { fbm, smooth } = manhwa;

const AMBER = ['#0c0a08', '#231b14', '#57401f', '#e39a1c', '#ffe08a'];
const STORM = ['#05090c', '#101e26', '#28414a', '#6f949a', '#d3e6e2'];
const FIRE = ['#0b0709', '#241318', '#57211f', '#e2521f', '#ffc685'];
const DAWN = ['#0b1016', '#1f2a35', '#4b5a66', '#c9a68c', '#f8e6cb'];
const FLAMES = ['#8f1f12', '#e2521f', '#ff9a3c', '#ffe9b0'];

const stormBands = hatch.bands(['#070c10', '#0e1a21', '#1b2f38', '#33505a', '#5b7d84'], [0.36, 0.5, 0.62, 0.74]);
const stormSky = (pale = 0, s = 5) => (x, y) => {
  const w = fbm(x / 520, y / 120, s, 3),
    c = fbm(x / 420 + w * 2.6 + y / 500, y / 50 + w * 1.8, s + 4, 5);
  return stormBands(c + pale + (y / 1300) * 0.12);
};
const dawnBands = hatch.bands(['#26323f', '#44535f', '#7b7f80', '#c79f84', '#efc79c', '#fbead0'], [0.16, 0.3, 0.45, 0.62, 0.84]);
const boulder = ([x, y], r, s) =>
  [0, 1, 2, 3].map((i) => {
    const pick = (n) => random(s * 3 + i, n, 3) - 0.5,
      u = unit([1, pick(1) * 2.4, pick(2) * 1.1]),
      v = unit(cross([pick(3) * 0.9, pick(4) * 0.9, 1], u));
    return slab([x + pick(5) * r * 0.7, y + pick(6) * r * 0.5, r * (0.28 + 0.1 * i)], [u, v, cross(u, v)], [r * (0.95 - 0.13 * i), r * (0.7 - 0.08 * i), r * 0.42], EARTH, 0.85 + 0.1 * i);
  });
const blown = (n, s, area, colours) => hatch.gusts(n, s, area, 420, 0.07, colours);
const patches = ([x, y, z = 0]) => (z > 0.02 ? 0.85 : 0.8 * smooth(0.4, 0.58, fbm(x / 7, y / 7, 33, 3)));

const lamp = (x) => {
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        block(-8, -0.8, 0, 1, 0, 6, STONE),
        block(0.9, 8, 0, 1, 0, 6, STONE),
        block(-0.8, 0.9, 0, 1, 0, 1.5, STONE),
        block(-0.8, 0.9, 0, 1, 2.9, 6, STONE),
        block(-0.8, 0.9, 0.7, 1, 1.5, 2.9, STONE, 0.8),
        block(-1, 1.1, -0.1, 0.5, 1.42, 1.52, WOOD),
        block(-3.4, 2.9, -3.2, -0.7, 0, 0.05, WOOD, 0.9),
      ],
      {
        eye: [-1.1, -3.9, 1.95],
        at: [0.05, 0, 2],
        fov: 46,
        roll: -0.03,
        light: [-0.36, -0.12, 1.98],
        reach: 1.5,
        palette: AMBER,
        stone: [0.62, 0.3, 0.018],
        seed: 23,
        shade: (p, n) => 0.22 + (n[1] < -0.5 ? 0.05 : 0),
      },
    ),
  );
  manhwa.lamp(500, 834, 2.1, ['#1c130c', '#8a5a1e']);
  hatch.flames(x, { at: [392, 758], wide: 40, high: 116, lean: 10, s: 4, colours: ['#b8650f', '#f0a52a', '#ffd877', '#fff6d6'] });
};

const TENTS = [
  [[-3.7, 1.6], 0.5, { s: 2, long: 2.7, high: 2.4 }],
  [[3.7, 4.4], -0.42, { s: 4, long: 2.6, high: 2.4 }],
  [[-2.2, 11], 0.15, { s: 6, long: 2.6, high: 2.5, ropes: false }],
  [[5.6, 14], -0.3, { s: 8, long: 2.8, high: 2.6, ropes: false }],
];
const camp = (x) => {
  hatch.onto(
    x,
    hatch.draw([ground(), ...TENTS.flatMap(([at, turn, o]) => tent(at, turn, o)), ...boulder([1.6, -1.2], 0.3, 3), ...boulder([-1.1, 1.2], 0.3, 8)], {
      eye: [0.6, -8.6, 1.5],
      at: [0.1, 6, 2.5],
      fov: 48,
      roll: 0.07,
      sun: true,
      light: unit([-0.7, -0.3, 0.62]),
      palette: STORM,
      seed: 31,
      rim: 0.55,
      line: 1.2,
      through: patches,
      shade: (p, n) => (n[2] > 0.9 ? 0.26 : 0.34),
      sky: land(stormSky(0.03), [
        { at: 730, high: 420, wide: 520, colour: '#101e26', scratch: '#28414a', s: 9 },
        { at: 700, high: 560, wide: 640, colour: '#1b2f38', scratch: '#0e1a21', s: 4 },
      ]),
    }),
  );
  blown(150, 5, [-300, 120, 1000, 1250], ['#6f949a', '#28414a', '#d3e6e2', '#05090c']);
};

const trench = (x) => {
  const heaps = Array.from({ length: 16 }, (_, i) => boulder([-3.3 - random(i, 5, 2) * 0.7, -3.4 + i * 1.7], 0.5 + 0.4 * random(i, 7, 2), i + 20)).flat();
  hatch.onto(
    x,
    hatch.draw([block(-90, -2.4, -90, 160, -9, 0, EARTH), block(2.1, 90, -90, 160, -9, 0, EARTH), block(-3, 3, -90, 160, -9, -3.6, EARTH), ...heaps], {
      eye: [-0.9, -7.4, 1.9],
      at: [0.7, 6, 0.5],
      fov: 58,
      roll: -0.07,
      sun: true,
      light: unit([-0.62, -0.5, 0.5]),
      palette: STORM,
      seed: 37,
      rim: 0.4,
      line: 1.3,
      through: patches,
      shade: ([, , z], n) => (z < -0.05 ? cl(0.3 + z * 0.09) : 0.32),
      sky: land(stormSky(0.04), [{ at: 470, high: 150, wide: 380, colour: '#101e26', scratch: '#05090c', s: 12 }]),
    }),
  );
  blown(130, 8, [-300, 80, 1000, 1250], ['#6f949a', '#28414a', '#d3e6e2', '#05090c']);
  [[640, 532, 9], [712, 528, 13], [770, 524, 9], [846, 519, 15], [930, 513, 10], [1010, 508, 14]].forEach(([a, y, k], i) => {
    manhwa.glow(a, y - k, k * 7, '226,82,31', 0.3);
    hatch.flames(x, { at: [a, y], wide: k, high: k * 2.6, lean: k * 0.8, s: i + 3, colours: FLAMES });
  });
};

const ropes = (x) => {
  const peg = (a, b, lean) => [rod([a, b, -0.2], [a - lean, b - 0.05, 0.3], 0.021, WOOD), rod([a - lean, b - 0.05, 0.3], [a - lean * 1.08, b - 0.054, 0.32], 0.029, WOOD), rod([a - lean * 0.72, b - 0.036, 0.16], [a - lean * 0.84, b - 0.042, 0.21], 0.032, IRON)];
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        ...tent([4.1, 3.4], -0.5, { s: 3, long: 3.2, high: 2.3, ropes: false }),
        ...peg(-0.7, -0.5, 0.2),
        ...peg(0.85, 0.2, 0.18),
        rod([-0.85, -0.54, 0.19], [0.59, 3.65, 1.22], 0.015, IRON),
        rod([0.71, 0.16, 0.19], [2.42, 2.66, 1.22], 0.015, IRON),
        ...boulder([-1.5, 1.2], 0.3, 4),
        ...boulder([0.7, -0.2], 0.16, 6),
        ...boulder([-1.9, -0.3], 0.2, 9),
      ],
      {
        eye: [-0.95, -2.3, 0.5],
        at: [0.15, 1.4, 0.85],
        fov: 54,
        roll: 0.08,
        sun: true,
        light: unit([-0.5, -0.65, 0.55]),
        palette: STORM,
        seed: 43,
        rim: 0.5,
        line: 1.3,
        through: ([a, b, z]) => (z > 0.02 ? 1 : patches([a * 3, b * 3])),
        shade: (p, n) => (n[2] > 0.9 ? 0.26 : 0.32),
        sky: stormSky(0.05, 14),
      },
    ),
  );
  blown(120, 12, [-300, 60, 1000, 1250], ['#6f949a', '#28414a', '#d3e6e2', '#05090c']);
};

const valley = (x) => {
  const rocks = [[-4.6, 1, 1.5], [-6.4, 5, 2.2], [4.6, 2.4, 1.3], [6.6, 7, 2.4], [-5, 11, 1.7], [5, 14, 1.5], [-1.9, -2.6, 0.35], [1.9, -1.4, 0.3], [2.8, 6, 0.4], [-2.4, 7, 0.45]].flatMap(([a, b, r], i) => boulder([a, b], r, i + 41));
  hatch.onto(
    x,
    hatch.draw([ground(), ...rocks], {
      eye: [0, -8, 1.6],
      at: [0.2, 6, 2.1],
      fov: 52,
      roll: -0.03,
      light: [0.8, 26, 2.6],
      reach: 26,
      palette: ['#07090d', '#131a24', '#2a3140', '#b8431f', '#ffb36b'],
      seed: 47,
      rim: 0.6,
      line: 1.2,
      shade: (p, n) => (n[2] > 0.9 ? 0.24 : 0.32),
      sky: land(
        (a, y) => {
          const near = Math.hypot((a - 560) / 520, (y - 610) / 270) + (fbm(a / 300, y / 60, 7, 5) - 0.5) * 0.9;
          return near < 0.22 ? hex('#b8431f') : near < 0.42 ? hex('#6b2a22') : near < 0.62 ? hex('#33202a') : stormSky(-0.06, 9)(a, y);
        },
        [{ at: 640, high: 150, wide: 300, colour: '#0b0e14', scratch: '#33202a', s: 17 }],
      ),
    }),
  );
  [[560, 738, 19], [462, 736, 9], [680, 738, 11]].forEach(([a, y, k], i) => hatch.flames(x, { at: [a, y], wide: k, high: k * 2.6, lean: k, s: i + 13, colours: FLAMES }));
  blown(90, 15, [-300, 60, 1000, 1250], ['#2a3140', '#131a24', '#6b2a22', '#07090d']);
};

const fire = (x) => {
  const logs = [[0.2, 1.25], [1.1, 1.1], [2.1, 1.3], [2.8, 1]].map(([a, l], i) => rod([Math.cos(a) * l, Math.sin(a) * l * 0.8, 0.08 + i * 0.03], [-Math.cos(a) * l * 0.7, -Math.sin(a) * l * 0.6, 0.2 + i * 0.05], 0.1, WOOD)),
    ring = Array.from({ length: 11 }, (_, i) => boulder([Math.cos(i * 0.571) * 1.65, Math.sin(i * 0.571) * 1.35], 0.24 + 0.1 * random(i, 4, 9), i + 61)).flat();
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        ...logs,
        ...ring,
        ...tent([-5.4, 7], 0.5, { s: 5, long: 3 }),
        ...tent([5.8, 8.6], -0.42, { s: 9, long: 3 }),
        rod([2.5, -1.2, 0.34], [3.15, -0.75, 0.42], 0.36, IRON),
        rod([2.44, -1.24, 0.33], [2.52, -1.19, 0.34], 0.42, IRON),
      ],
      {
        eye: [-0.4, -7.2, 1.7],
        at: [0.15, 0, 1.75],
        fov: 46,
        roll: 0.05,
        light: [0.1, -0.1, 1.5],
        reach: 7,
        palette: FIRE,
        seed: 53,
        rim: 0.3,
        line: 1.2,
        shade: (p, n) => (n[2] > 0.9 ? 0.2 : 0.3),
        sky: (a, y) => hex(['#0b0709', '#170d12', '#241318', '#3a181a'][Math.min(3, Math.floor(cl(fbm(a / 420 + y / 700, y / 90, 3, 5) * 1.3 - 0.28 + y / 5200) * 5))]),
      },
    ),
  );
  hatch.flames(x, { at: [520, 925], wide: 250, high: 640, lean: 210, s: 6, colours: FLAMES });
  hatch.sparks(110, 9, [420, 120, 1040, 860], 34, ['#e2521f', '#ffc685']);
  hatch.gusts(60, 6, [500, 120, 1080, 900], 260, -0.16, ['#e2521f', '#57211f', '#ff9a3c']);
};

const bow = (x) => {
  const curve = (t) => {
    const a = t * 1.2,
      tip = Math.max(0, Math.abs(t) - 0.82) / 0.18;
    return [Math.sin(a) * 0.8, -0.5 + Math.cos(a) * 0.9 + tip * tip * 0.09, 0.325];
  };
  const limb = Array.from({ length: 32 }, (_, i) => [curve(-1 + i / 16), curve(-1 + (i + 1) / 16), i]).map(([a, b, i]) => rod(a, plus(b, plus(b, a, -1), 0.12), 0.03 - 0.013 * Math.abs(i / 16 - 1), WOOD)),
    grip = rod(curve(-0.11), curve(0.11), 0.043, CLOTH),
    string = rod(curve(-1), curve(1), 0.006, CLOTH, 1.3),
    shaft = rod([0.02, -0.13, 0.33], [0.06, 0.94, 0.37], 0.014, WOOD, 1.2),
    head = [0, 1, 2, 3].map((i) => slab([0.061, 0.95 + i * 0.03, 0.371], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0.034 - i * 0.008, 0.016, 0.006], IRON, 1.2)),
    feathers = [-1, 1].map((way) => slab([0.024 + way * 0.026, 0.02, 0.34], [unit([1, way * 0.12, 0]), unit([-way * 0.12, 1, 0]), [0, 0, 1]], [0.018, 0.12, 0.003], CLOTH, 1.1));
  hatch.onto(
    x,
    hatch.draw([ground(), block(-1.9, 1.7, -1.3, 1.25, -0.4, 0.3, EARTH, 0.85), ...boulder([1.5, 1.7], 0.5, 71), ...boulder([-1.9, 1.5], 0.6, 73), ...limb, grip, string, shaft, ...head, ...feathers], {
      eye: [-0.45, -1.35, 2.45],
      at: [0.03, 0.22, 0.3],
      fov: 46,
      roll: 0.22,
      light: [2.6, 2.2, 1.5],
      reach: 4.4,
      palette: FIRE,
      seed: 59,
      rim: 0.3,
      line: 1.1,
      dense: 0.9,
      shade: () => 0.26,
    }),
  );
  hatch.sparks(40, 21, [560, 60, 1040, 560], 22, ['#e2521f', '#ffc685']);
};

const tents = (x) => {
  hatch.onto(
    x,
    hatch.draw([ground(), ...tent([-0.7, 2.6], 0.36, { s: 12, long: 2.5, high: 2.5 }), ...tent([5.4, 8.5], -0.3, { s: 14, long: 2.6, high: 2.5 }), ...boulder([1.9, -1.6], 0.28, 91), ...boulder([-2.9, -1.2], 0.22, 93)], {
      eye: [0.9, -5, 1.35],
      at: [0, 3, 1.95],
      fov: 58,
      roll: 0.03,
      sun: true,
      light: unit([0.62, -0.6, 0.55]),
      palette: STORM,
      seed: 67,
      rim: 0.6,
      line: 1.2,
      through: patches,
      shade: () => 0.32,
      sky: land(stormSky(0.12, 21), [{ at: 690, high: 420, wide: 600, colour: '#16272f', scratch: '#28414a', s: 4 }]),
    }),
  );
  blown(70, 18, [-300, 120, 1000, 1250], ['#6f949a', '#28414a', '#d3e6e2', '#05090c']);
};

const shelter = (x) => {
  hatch.onto(
    x,
    hatch.draw([ground(), ...tent([0, 0], Math.PI, { s: 18, long: 3.1, deep: 2.3, high: 2.5 }), block(-1.5, 1.3, -0.4, 1.3, 0, 0.07, CLOTH, 0.9), ...boulder([-1.6, 6.4], 0.5, 81), ...boulder([2.6, 8], 0.7, 83)], {
      eye: [0.5, -1.55, 1.05],
      at: [-0.1, 3, 1.25],
      fov: 74,
      roll: -0.04,
      sun: true,
      light: unit([0.35, 0.72, 0.5]),
      palette: STORM,
      seed: 71,
      rim: 0.5,
      line: 1.2,
      shade: (p, n) => (n[2] > 0.9 ? 0.3 : 0.36),
      sky: land(stormSky(0.12, 27), [{ at: 700, high: 230, wide: 420, colour: '#101e26', scratch: '#28414a', s: 31 }]),
    }),
  );
};

const dawn = (x) => {
  hatch.onto(
    x,
    hatch.draw([ground(), ...TENTS.flatMap(([at, turn, o]) => tent(at, turn, o)), ...boulder([1.6, -1.2], 0.3, 3), ...boulder([-1.1, 1.2], 0.3, 8)], {
      eye: [0.6, -8.6, 1.5],
      at: [0.1, 6, 2.5],
      fov: 48,
      sun: true,
      light: unit([0.86, 0.3, 0.3]),
      palette: DAWN,
      seed: 73,
      rim: 0.6,
      line: 1.1,
      shade: (p, n) => (n[2] > 0.9 ? 0.36 : 0.32),
      sky: land((a, y) => dawnBands(y / 860 + a / 5200 + (fbm(a / 420, y / 40, 27, 5) - 0.5) * 0.46), [
        { at: 730, high: 420, wide: 520, colour: '#2f3d49', scratch: '#1f2a35', s: 9 },
        { at: 700, high: 560, wide: 640, colour: '#6d6f72', scratch: '#4b5a66', s: 4 },
      ]),
    }),
  );
};
