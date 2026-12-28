const { STONE, WOOD, IRON, EARTH, plus, cross, unit, block, slab, rod, random, cloud, ground, land } = hatch;
const { fbm, smooth } = manhwa;

const DUSK = ['#0b0a12', '#201c30', '#443653', '#f0552a', '#ffc48a'];
const AMBER = ['#0c0a08', '#231b14', '#57401f', '#e39a1c', '#ffe08a'];
const MOON = ['#070a14', '#131b30', '#2c4166', '#9cc3ea', '#f1f8ff'];
const EMBER = ['#080604', '#1a110b', '#4a3217', '#e2951a', '#ffe08a'];
const DAWN = ['#0a0d12', '#1b2430', '#44525c', '#d8a878', '#fbe6c4'];

const battlement = (x0, x1, y0, y1, z, wide, high) => {
  const n = Math.max(2, Math.round((x1 - x0) / (wide * 1.75))),
    gap = (x1 - x0 - n * wide) / (n - 1);
  return Array.from({ length: n }, (_, i) => block(x0 + i * (wide + gap), x0 + i * (wide + gap) + wide, y0, y1, z, z + high, STONE));
};
const doorLeaf = (hinge, wide, high, angle, side, thick = 0.09) => {
  const along = [side * Math.cos(angle), -Math.sin(angle), 0],
    out = cross(along, [0, 0, 1]).map((v) => v * side),
    at = (share, z) => plus(plus([...hinge, 0], along, wide * share), [0, 0, 1], z);
  return [
    ...[0, 1, 2, 3, 4].map((i) => slab(at((i + 0.5) / 5, high / 2), [along, out, [0, 0, 1]], [wide / 10 - 0.006, thick / 2, high / 2], WOOD, 0.92 + 0.16 * random(i, 1, 3))),
    ...[0.16, 0.5, 0.84].map((z) => slab(plus(at(0.5, high * z), out, -thick * 0.75), [out, [0, 0, 1], along], [thick * 0.35, high * 0.028, wide / 2], WOOD, 0.8)),
  ];
};
const pierced = (left, right, near, deep, wide, high, top, tone) => [block(left, -wide, near, deep, 0, high, STONE, tone), block(wide, right, near, deep, 0, high, STONE, tone), block(left, right, near, deep, high, top, STONE, tone)];
const tower = (x0, x1, y0, y1, z, wide = 0.68) => [block(x0, x1, y0, y1, 0, z, STONE), block(x0 - 0.15, x1 + 0.15, y0 - 0.15, y1, z - 0.35, z, STONE), ...battlement(x0 - 0.15, x1 + 0.15, y0 - 0.15, y0 + 0.4, z, wide, 1)];

const duskBands = hatch.bands(['#0b0a12', '#2a1026', '#6a1424', '#b7261f', '#f0552a', '#ffab5e'], [0.12, 0.27, 0.43, 0.62, 0.86]);
const duskSky = (from, deep, tilt = 0.06) => (x, y) => {
  const w = fbm(x / 420, y / 170, 5, 3),
    c = fbm(x / 330 + w * 2.2, y / 62 + w * 1.4, 9, 5);
  return duskBands((y + x * tilt - from) / deep + (c - 0.5) * 0.75);
};
const moonBands = hatch.bands(['#2c4166', '#182644', '#0d1426', '#070a14'], [235, 390, 620]);
const moonSky = (mx, my, r = 96) => (x, y) => {
  const d = Math.hypot(x - mx, y - my),
    a = Math.atan2(y - my, x - mx);
  if (d < r + (cloud(a * 3 + 9, 1, 4) - 0.5) * 6) return hex(fbm(x / 38, y / 38, 6, 4) > 0.62 ? '#b9d3ee' : '#f6fbff');
  if (d < r + 9) return hex('#070a14');
  const w = fbm(x / 300, y / 110, 3, 3),
    c = fbm(x / 260 + w * 2, y / 46 + w, 15, 5);
  return moonBands(d + (fbm((a + 4) * 13, d / 260, 8, 3) - 0.5) * 230 + (c > 0.55 ? 70 : 0));
};
const castle = [
  block(-7, 7, 0, 5, -3, 5.2, STONE),
  ...battlement(-7, 7, 0, 0.6, 5.2, 0.6, 0.8),
  ...tower(-8.4, -5.6, -1, 3, 7.4),
  ...tower(5.8, 8.6, -1, 3, 6.8),
  ...tower(-1.2, 3.4, 5, 9, 11.4),
  block(-4.6, -1.8, 5, 8, 0, 8.2, STONE),
  ...battlement(-4.6, -1.8, 5, 5.5, 8.2, 0.5, 0.7),
];

const far = (x) => {
  hatch.onto(
    x,
    hatch.draw(castle, {
      eye: [-9, -42, -4.6],
      at: [1.2, 0, 2.6],
      fov: 34,
      roll: -0.03,
      light: unit([0.75, 0.62, 0.34]),
      sun: true,
      palette: DUSK,
      stone: [0.95, 0.5, 0.034],
      seed: 12,
      rim: 0.7,
      line: 1.1,
      shade: (p, n) => 0.32 + 0.1 * n[0] + (n[1] < -0.5 ? 0.06 : 0),
      sky: duskSky(-60, 900),
    }),
  );
  manhwa.field(
    0,
    manhwa.TALL,
    land(() => [0, 0, 0, 0], [
      { at: 1190, high: 200, wide: 260, colour: '#0b0a12', scratch: '#2c2440', s: 27 },
      { at: 1040, high: 210, wide: 340, colour: '#201c30', scratch: '#0b0a12', s: 21 },
      { at: 880, high: 200, wide: 420, colour: '#362b48', scratch: '#150f22', s: 14 },
    ]),
  );
};

const gate = (x) => {
  const [wide, high] = [1.7, 4.6];
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        ...pierced(-9, 9, 0, 1.6, wide, high, 8.2),
        ...battlement(-9, 9, 0, 0.6, 8.2, 0.75, 0.95),
        block(-wide - 0.5, wide + 0.5, -0.14, 0.4, high - 0.05, high + 0.5, WOOD),
        ...tower(-6.05, -2.55, -2.6, 2, 9.4),
        ...tower(2.55, 6.05, -2.6, 2, 10.6),
        block(-11, 11, 14, 15, 0, 9, STONE),
        block(-2.2, 3.4, 9, 14, 0, 15.5, STONE),
        ...battlement(-2.2, 3.4, 9, 9.6, 15.5, 0.7, 1),
        ...doorLeaf([-wide, 0.9], wide, high, -1.25, 1),
        ...doorLeaf([wide, 0.9], wide, high, -0.62, -1),
      ],
      {
        eye: [-2.4, -11.5, 0.8],
        at: [0.25, 0, 4.7],
        fov: 62,
        roll: -0.06,
        light: [0.7, 7.4, 3.3],
        reach: 15,
        palette: DUSK,
        stone: [0.95, 0.5, 0.034],
        seed: 11,
        rim: 0.6,
        line: 1.2,
        dense: 1.1,
        black: 0.02,
        shade: ([, , z], n) => (z < 0.01 ? 0.26 : 0.3 + 0.1 * n[0] + (n[1] < -0.5 ? 0.12 : 0) + cl(z / 16) * 0.28 - cl(-n[0]) * 0.18),
        sky: duskSky(-40, 760),
      },
    ),
  );
  hatch.sparks(60, 4, [150, 420, 930, 1180], 24, ['#f0552a', '#ffc48a']);
};

const key = (top, angle, lean, long, teeth) => {
  const down = unit([Math.sin(angle), -lean, -Math.cos(angle)]),
    side = unit(cross(down, [0, 1, 0])),
    out = cross(side, down),
    r = 0.017,
    centre = plus(top, down, r),
    ring = (a) => plus(plus(centre, down, Math.cos(a) * r), side, Math.sin(a) * r),
    neck = plus(centre, down, r),
    end = plus(neck, down, long),
    arm = plus(end, side, 0.052);
  return [
    ...Array.from({ length: 14 }, (_, i) => rod(ring((i * TAU) / 14), ring(((i + 1.15) * TAU) / 14), 0.0048, IRON, 0.42)),
    rod(neck, end, 0.0062, IRON, 0.42),
    rod(plus(neck, down, 0.004), plus(neck, down, 0.018), 0.0092, IRON, 0.42),
    rod(plus(neck, down, long * 0.62), plus(neck, down, long * 0.62 + 0.008), 0.0086, IRON, 0.42),
    slab(plus(plus(end, plus(arm, end, -1), 0.5), down, -0.004), [side, out, down], [0.032, 0.0055, 0.0075], IRON, 0.42),
    ...Array.from({ length: teeth }, (_, i) => slab(plus(plus(end, side, 0.02 + (0.036 * i) / (teeth - 1)), down, -0.02), [side, out, down], [0.0042, 0.0045, 0.014], IRON, 0.42)),
  ];
};
const keys = (x) => {
  const tip = [0.004, -0.125, 0.034],
    on = (t) => [0.002 + Math.sin(t) * 0.06, -0.062 + 0.012 * Math.sin(t), -0.04 + Math.cos(t) * 0.06];
  hatch.onto(
    x,
    hatch.draw(
      [
        block(-2, 2, 0, 0.3, -2, 2, STONE),
        rod([0, 0.02, 0], tip, 0.0155, WOOD),
        rod([0.0036, -0.11, 0.0306], [0.0042, -0.132, 0.0358], 0.0195, WOOD),
        ...Array.from({ length: 30 }, (_, i) => rod(on((i * TAU) / 30), on(((i + 1.1) * TAU) / 30), 0.005, IRON, 0.42)),
        ...key(plus(on(3.75), [0, 0, 0.006]), -0.3, 0.03, 0.15, 3),
        ...key(plus(on(3.14), [0, -0.012, 0.006]), 0.03, 0.1, 0.185, 4),
        ...key(plus(on(2.5), [0, 0.004, 0.006]), 0.33, 0.02, 0.135, 3),
      ],
      {
        eye: [0.1, -0.6, -0.15],
        at: [0, 0, -0.118],
        fov: 41,
        roll: 0.1,
        light: [-0.4, -0.34, -0.33],
        reach: 0.95,
        palette: AMBER,
        stone: [0.36, 0.17, 0.0035],
        seed: 23,
        line: 1.5,
        dense: 1.35,
        scratches: 0.035,
        black: 0.12,
        feather: 13,
        shade: (p, n) => (n[1] < -0.7 ? 0.3 - 0.5 * cl(Math.hypot(...p) - 0.15) : 0.42),
      },
    ),
  );
  hatch.sparks(40, 9, [0, 200, 900, 1100], 18, ['#e39a1c', '#ffe08a']);
};

const FLAME = [1.9, -1.1];
const HIDER = (() => {
  const x = cv(1300, 1200),
    P = (a, z) => [500 + a * 200, 1100 - z * 200],
    go = (...n) => x.bezierCurveTo(...P(n[0], n[1]), ...P(n[2], n[3]), ...P(n[4], n[5]));
  x.fillStyle = '#fff';
  x.beginPath();
  x.moveTo(...P(1.55, -0.6));
  go(1.42, 0.3, 1.2, 0.9, 0.9, 1.4);
  go(0.62, 1.85, 0.2, 2.2, -0.02, 2.62);
  go(-0.12, 2.9, 0.12, 3.1, 0.42, 3.24);
  go(0.5, 3.3, 0.46, 3.4, 0.38, 3.5);
  go(0.22, 3.8, 0.34, 4.3, 0.72, 4.3);
  go(1.1, 4.3, 1.22, 3.92, 1.1, 3.6);
  go(1.06, 3.46, 1.1, 3.36, 1.24, 3.3);
  go(1.66, 3.2, 1.96, 2.9, 2.08, 2.55);
  go(2.34, 2.1, 2.5, 1.7, 2.62, 1.2);
  go(2.72, 0.8, 2.8, 0.4, 2.86, 0.1);
  x.lineTo(...P(2.95, -0.6));
  x.closePath();
  x.fill();
  const { data } = x.getImageData(0, 0, 1300, 1200);
  return (a, z) => {
    const [u, v] = P(a, z).map(Math.round);
    return u >= 0 && v >= 0 && u < 1300 && v < 1200 && data[(v * 1300 + u) * 4 + 3] > 127;
  };
})();
const hider = ([px, , pz]) => {
  const dx = px - FLAME[0],
    dz = pz - FLAME[1],
    r = Math.hypot(dx, dz),
    a = Math.atan2(dz, dx),
    n = fbm(a * 30, r * 0.35, 71, 3),
    m = fbm(a * 95, r * 0.6, 73, 2),
    out = (0.55 * Math.pow(cl((n - 0.45) * 2.6), 1.5) + 0.16 * cl((m - 0.45) * 2.5)) * (pz > 2.6 && px < 1.05 ? 0.35 : 0.5);
  for (let i = 0; i <= 4; i++) {
    const q = 1 - (out * i) / 4 / r;
    if (HIDER((FLAME[0] + dx * q - 0.02) / 0.8, (FLAME[1] + dz * q) / 0.82)) return 0;
  }
  return 1;
};
const firelit = ([px, , pz]) => {
  const dx = px - FLAME[0],
    dz = pz - FLAME[1],
    a = Math.atan2(dz, dx);
  return smooth(6.1, 3.9, Math.hypot(dx * 1.25, dz) + (fbm(a * 26, 1, 77, 3) - 0.5) * 2.6);
};
const hiding = (x) => {
  const light = [4.2, -5.6, 0.4],
    peg = [-0.42, 0, 1.95],
    on = (t) => [peg[0] + Math.sin(t) * 0.13, -0.13, peg[2] - 0.13 + Math.cos(t) * 0.13];
  const hung = (a, lean, long) => {
    const top = on(a),
      end = plus(top, [Math.sin(lean) * long, 0, -Math.cos(lean) * long]);
    return [
      rod(top, end, 0.016, IRON, 0.7),
      slab(
        plus(end, [0.05, 0, 0.02]),
        [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        [0.055, 0.012, 0.04],
        IRON,
        0.7,
      ),
    ];
  };
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        ...pierced(-9, 9, 0, 1.2, 0, 0, 7)
          .slice(2)
          .map((b) => block(-9, 9, 0, 1.2, 3.7, 7, STONE)),
        block(-0.95, 9, 0, 1.2, 0, 3.7, STONE),
        block(-9, -3.6, 0, 1.2, 0, 3.7, STONE),
        block(-3.9, -0.7, -0.1, 0.3, 3.45, 3.9, WOOD),
        ...doorLeaf([-3.6, 0.35], 1.3, 3.5, 0, 1),
        ...doorLeaf([-0.95, 0.35], 1.3, 3.5, 0, -1),
        slab(
          [-2.25, 0.05, 1.55],
          [
            [0, 0, 1],
            [0, 1, 0],
            [1, 0, 0],
          ],
          [0.11, 0.09, 1.5],
          WOOD,
        ),
        rod([peg[0], 0.05, peg[2]], [peg[0] + 0.02, -0.24, peg[2] + 0.05], 0.035, WOOD),
        ...Array.from({ length: 20 }, (_, i) => rod(on((i * TAU) / 20), on(((i + 1.1) * TAU) / 20), 0.012, IRON, 0.7)),
        ...hung(3.5, -0.2, 0.36),
        ...hung(3.1, 0.04, 0.44),
        ...hung(2.7, 0.26, 0.34),
      ],
      {
        eye: [-0.9, -6.9, 0.75],
        at: [-0.12, 0, 2.05],
        fov: 45,
        roll: -0.1,
        light,
        reach: 7.5,
        palette: EMBER,
        stone: [0.8, 0.4, 0.022],
        seed: 15,
        line: 1.2,
        dense: 0.9,
        black: 0.12,
        through: (p) => hider(p) * (0.1 + 1.05 * firelit(p)),
        shade: (p, n) => (hider(p) ? 0.08 + (n[2] > 0.5 ? 0.05 : 0) : -0.1),
      },
    ),
  );
};

const upper = (x) => {
  const window = (a) => [...[-0.2, 0, 0.2].map((d) => block(a + d - 0.025, a + d + 0.025, -0.02, 0.05, 5.1, 6.7, WOOD, 0.3)), ...[5.5, 5.9, 6.3].map((z) => block(a - 0.42, a + 0.42, -0.02, 0.05, z - 0.025, z + 0.025, WOOD, 0.3))];
  const holes = [-2.4, 0, 2.4],
    walls = [-6, ...holes.flatMap((a) => [a - 0.42, a + 0.42]), 4.6];
  hatch.onto(
    x,
    hatch.draw(
      [
        block(-6, 4.6, 0, 6, 0, 5.1, STONE),
        block(-6, 4.6, 0, 6, 6.7, 8.2, STONE),
        ...[0, 2, 4, 6].map((i) => block(walls[i], walls[i + 1], 0, 0.6, 5.1, 6.7, STONE)),
        ...holes.flatMap(window),
        block(-6, 4.6, 2.2, 2.4, 5.1, 6.7, STONE),
        ...[-3.2, -1.6, 0.8, 1.6, 3.2].map((a) => rod([a, -0.5, 4.75], [a, 0.1, 4.75], 0.09, WOOD)),
        ...battlement(-6, 4.6, 0, 0.5, 8.2, 0.55, 0.75),
        ...tower(4.6, 7.4, -1.4, 5, 10.2),
        block(-14, -6, 3, 6, 0, 6, STONE),
        ...battlement(-14, -6, 3, 3.5, 6, 0.6, 0.7),
      ],
      {
        eye: [-3.4, -8.4, 1.9],
        at: [0.1, 0, 6.1],
        fov: 54,
        roll: -0.07,
        light: [0, 1.2, 6.2],
        reach: 6,
        palette: ['#090b13', '#161c2c', '#2e3a52', '#e39a1c', '#ffe08a'],
        stone: [0.8, 0.38, 0.02],
        seed: 71,
        line: 1.1,
        dense: 1.2,
        shade: ([px, py, z], n) => 0.24 + (n[1] < -0.5 ? 0.1 : 0) + (n[2] < -0.5 ? 0.3 : 0) + (py < 0.7 ? holes.reduce((sum, a) => sum + 0.55 * smooth(1.15, 0.45, Math.hypot(px - a, (z - 5.9) * 0.75)), 0) : 0),
        sky: moonSky(-400, 200),
      },
    ),
  );
};

const door = (angle, view, extra = []) => {
  const [wide, high] = [0.62, 2.15];
  return hatch.draw(
    [
      ground(),
      ...pierced(-6, 6, 0, 0.45, wide, high, 6),
      block(-wide - 0.22, wide + 0.22, -0.04, 0.2, high, high + 0.2, WOOD),
      block(-6, 6, 5, 5.4, 0, 6, STONE),
      ...doorLeaf([wide, -0.05], wide * 2 - (angle ? 0 : 0.02), high, angle, -1, 0.07),
      ...extra,
    ],
    { light: [0.75, 3, 2.05], reach: 13, palette: ['#0c0a08', '#211a15', '#6a4d22', '#e39a1c', '#ffe08a'], stone: [0.62, 0.3, 0.012], dense: 1.5, line: 1.1, black: 0.04, shade: (p, n) => (n[2] > 0.5 ? 0.18 : 0.3 + (p[1] < 0 ? 0.08 : 0)), ...view },
  );
};
const bar = [slab([-0.12, -0.24, 1.17], [[0, 0, 1], [0, 1, 0], [1, 0, 0]], [0.055, 0.045, 0.8], WOOD), ...[-0.78, 0.45].flatMap((a) => [block(a - 0.07, a + 0.07, -0.34, 0, 1.03, 1.1, WOOD), block(a - 0.07, a + 0.07, -0.345, -0.29, 1.03, 1.3, WOOD)])];
const doors = (x) => {
  const panels = [
    [[30, 100, 520, 450], door(0.98, { eye: [-0.5, -3.4, 1.9], at: [-0.35, 0, 0.95], fov: 102, roll: -0.09, seed: 31 })],
    [[545, 475, 850, 920], door(0.36, { eye: [-1.35, -2.7, 1.5], at: [-0.3, 0, 0.95], fov: 100, roll: 0.1, seed: 42 })],
    [[945, 875, 1290, 1250], door(0, { eye: [-1.05, -1, 1.42], at: [-0.25, 0, 1.16], fov: 98, roll: -0.1, seed: 53, shade: (p, n) => 0.24 + (n[2] > 0.5 ? 0.4 : 0) + (n[0] < -0.5 ? 0.3 : 0) + (p[1] < -0.19 ? 0.36 : 0) }, bar)],
  ];
  x.fillStyle = '#0c0a08';
  x.fillRect(0, 0, W, manhwa.TALL);
  x.imageSmoothingQuality = 'high';
  for (const [[a, b, c, d], picture] of panels) {
    x.save();
    manhwa.path([[34, a], [1046, b], [1046, d], [34, c]]);
    x.clip();
    x.drawImage(picture, 0, (Math.min(a, b) + Math.max(c, d)) / 2 - manhwa.TALL / 2, W, manhwa.TALL);
    x.restore();
  }
};

const room = (x) =>
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        ...pierced(-9, 9, 0, 0.45, 0.62, 2.15, 6, 0.42),
        block(-0.84, 0.84, -0.05, 0.2, 2.15, 2.35, WOOD),
        ...doorLeaf([-0.62, 0.4], 1.24, 2.15, -1.32, 1, 0.07),
      ],
      {
        eye: [0.9, -4.6, 1.5],
        at: [0.05, 0, 1.42],
        fov: 46,
        roll: 0.05,
        light: [2.4, -3.4, 3.2],
        reach: 4.5,
        through: ([px, py]) => (py > 0.5 ? 0 : smooth(2.6, 1.4, Math.abs(px - 1.6))),
        palette: ['#07080b', '#12161c', '#28323a', '#7f94a0', '#cfdde2'],
        stone: [0.62, 0.3, 0.012],
        seed: 63,
        line: 1.1,
        dense: 1.3,
        shade: (p) => (p[1] > 0.5 ? 0 : 0.3),
      },
    ),
  );

const COLD = ['#05070a', '#0d1319', '#2f4350', '#86a3b4', '#e2eff5'];
const CRIMSON = ['#060304', '#16070a', '#3d0d14', '#c4202a', '#ffb08a'];

const dark = (x) =>
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        ...pierced(-8, 8, 0, 0.45, 0.62, 2.15, 6),
        block(-0.84, 0.84, -0.06, 0.2, 2.15, 2.35, WOOD),
        ...doorLeaf([-0.6, 0.1], 1.2, 2.06, 0, 1, 0.07).map((part) => ({ ...part, centre: plus(part.centre, [0, 0, 0.075]) })),
        block(-8, 8, 5, 5.3, 0, 6, STONE),
      ],
      {
        eye: [1.5, -4.3, 0.62],
        at: [0.12, 0, 1.12],
        fov: 44,
        roll: 0.07,
        light: [0.15, 2.4, 0.1],
        reach: 6,
        palette: EMBER,
        stone: [0.62, 0.3, 0.012],
        seed: 33,
        line: 1.2,
        dense: 0.7,
        black: 0,
        through: ([px, py]) => (py > 0 ? 1 : smooth(0.62, 0.3, -py + (fbm(px * 6, py * 2, 7, 3) - 0.5) * 0.5)),
        shade: ([px, py, z], n) => (py > 0.3 ? 0.1 : n[2] > 0.5 ? 0.4 * smooth(2.4, 0.2, Math.hypot(px, py)) : 0.36 * smooth(1.5, 0.1, Math.hypot(px * 0.8, z))),
      },
    ),
  );

const corridor = (x) => {
  const slits = [2.9, 7, 11.4],
    wide = 0.95,
    edges = [-3, ...slits.flatMap((a) => [a, a + wide]), 17];
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        ...[0, 2, 4, 6].map((i) => block(-1.7, -1.15, edges[i], edges[i + 1], 0, 3.1, STONE)),
        ...slits.flatMap((a) => [block(-1.7, -1.15, a, a + wide, 0, 1.05, STONE), block(-1.7, -1.15, a, a + wide, 2.6, 3.1, STONE)]),
        block(1.15, 1.7, -3, 17, 0, 3.1, STONE),
        block(-2, 2, -3, 17, 3.1, 3.4, WOOD, 0.7),
        ...[0.5, 2.6, 4.7, 6.8, 8.9, 11, 13.1].map((a) => block(-1.2, 1.2, a, a + 0.28, 2.82, 3.12, WOOD)),
        ...pierced(-2, 2, 16, 16.4, 0.55, 2.05, 3.2),
        ...doorLeaf([-0.55, 15.95], 1.1, 2.05, -0.75, 1, 0.07),
        block(-2, 2, 18, 18.3, 0, 3, STONE, 0.1),
      ],
      {
        eye: [-0.5, 0.2, 0.75],
        at: [0.1, 9, 1.45],
        fov: 47,
        roll: -0.09,
        sun: true,
        light: unit([-1, 0.1, 0.8]),
        palette: COLD,
        stone: [0.7, 0.34, 0.016],
        seed: 44,
        line: 1.1,
        dense: 0.9,
        black: 0.05,
        through: ([, py]) => (py > 16.5 || py < 0 ? 0 : 1),
        shade: ([, py]) => (py > 16.35 ? 0 : py > 13.4 ? 0.95 : 0.08 + 0.3 * smooth(2.6, 0.3, Math.min(...slits.map((a) => Math.abs(py - a - 0.5))))),
      },
    ),
  );
};

const ajar = (x) =>
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        ...pierced(-9, 9, 0, 0.45, 0.62, 2.15, 7),
        block(-0.84, 0.84, -0.05, 0.2, 2.15, 2.35, WOOD),
        ...doorLeaf([-0.62, 0.02], 1.2, 2.13, 0.62, 1, 0.07),
        block(-9, 9, 6, 6.3, 0, 6, STONE),
      ],
      {
        eye: [-1.3, -5.6, 0.34],
        at: [0.55, 0, 1.45],
        fov: 46,
        roll: 0.13,
        light: [-0.5, 3.4, 1.9],
        reach: 9,
        palette: CRIMSON,
        stone: [0.62, 0.3, 0.012],
        seed: 58,
        line: 1.2,
        dense: 0.5,
        black: 0,
        shade: ([px, py, z], n) => (py > 0.3 ? 0.35 : 0.4 * smooth(1.7, 0.3, Math.hypot(px - 0.4, (z - 1) * 0.7)) * (n[2] > 0.5 ? 0.6 : 1)),
      },
    ),
  );

const stairs = (x) => {
  const n = 15,
    [rise, run] = [0.25, 0.4];
  hatch.onto(
    x,
    hatch.draw(
      [
        ...Array.from({ length: n }, (_, i) => block(-1.15, 1.2, i * run, n * run + 1.6, i * rise, (i + 1) * rise, STONE, 1.05)),
        ground(),
        block(1.2, 5, -1.2, 9, 0, 8.6, STONE, 0.66),
        ...battlement(1.2, 5, -1.2, -0.7, 8.6, 0.6, 0.7),
        block(-7, -2.15, 0.4, 2.6, 0, 5, STONE),
        ...battlement(-7, -2.15, 0.4, 0.9, 5, 0.5, 0.55),
        block(-14, 1.3, 9.5, 10.2, 0, 3.4, STONE, 1, false),
      ],
      {
        eye: [-0.75, -3.3, 5.5],
        at: [0.12, 1.6, 3.35],
        fov: 68,
        roll: 0.05,
        sun: true,
        light: unit([-0.62, 1, 1]),
        palette: MOON,
        stone: [0.8, 0.38, 0.013],
        seed: 37,
        line: 1.2,
        dense: 1.4,
        rim: 0.55,
        scratches: 0.035,
        black: 0.03,
        through: ([, py]) => (py > 10.3 ? 0 : 1),
        shade: (p, m) => (m[2] > 0.5 ? 0.34 : m[1] < -0.5 ? 0.12 : 0.26),
        sky: moonSky(290, 210),
      },
    ),
  );
};

const inside = (x) =>
  hatch.onto(
    x,
    hatch.draw(
      [
        ground(),
        ...pierced(-12, 12, 0, 1.6, 1.7, 4.2, 6.6, 0.62),
        block(-2.2, 2.2, -0.14, 0.3, 4.1, 4.6, WOOD),
        ...battlement(-12, 12, 1, 1.6, 6.6, 0.75, 0.95),
        ...doorLeaf([-1.7, 0.7], 1.7, 4.2, 0, 1),
        ...doorLeaf([1.7, 0.7], 1.7, 4.2, 1.15, -1),
        block(3, 5.2, -1.3, 0, 0, 0.9, STONE),
        block(-8.6, -4.6, -2.4, 2, 0, 8.8, STONE, 0.62),
        ...battlement(-8.6, -4.6, -2.5, -1.9, 8.8, 0.65, 0.95),
      ],
      {
        eye: [3.4, -9.6, 1.5],
        at: [-0.2, 0, 3.7],
        fov: 56,
        roll: 0.04,
        sun: true,
        light: unit([0.75, -0.62, 0.9]),
        palette: MOON,
        stone: [0.95, 0.5, 0.03],
        seed: 83,
        line: 1.2,
        dense: 1.2,
        rim: 0.5,
        through: ([px, , z]) => smooth(0, 0.6, z + 0.55 * px - 1.2 + (px > 6 ? -9 : 0)) || (z < 0.01 ? 0.6 : 0),
        shade: (p, m) => 0.26 + (m[1] < -0.5 ? 0.06 : 0),
        sky: moonSky(800, 205, 70),
      },
    ),
  );

const dawnBands = hatch.bands(['#1b2430', '#33414e', '#5d6a70', '#a98f7c', '#e0b78c', '#f6dfb8'], [0.14, 0.28, 0.44, 0.62, 0.86]);

const caller = (x) => {
  const eye = [-8, -11, 1.1],
    at = [-0.7, 0, 9.9],
    fov = 36,
    roll = -0.09;
  const seen = (sky) =>
    hatch.draw([ground(), block(-30, 40, 0, 3, 0, 9, STONE), ...battlement(-30, 40, 0, 0.7, 9, 1, 1.25), ...tower(3.6, 8.6, -3, 3, 11.4, 0.85)], {
      eye,
      at,
      fov,
      roll,
      sky,
      sun: true,
      light: unit([1, -0.32, 0.42]),
      palette: DAWN,
      stone: [1.1, 0.55, 0.034],
      seed: 91,
      line: 1.2,
      dense: 0.9,
      rim: 0.65,
      black: 0.06,
      shade: ([, , z], n) => 0.2 + 0.1 * (n[1] < -0.5 ? 1 : 0) + cl(z / 14) * 0.12,
    });
  const dawn = (a, y) => {
    const w = fbm(a / 380, y / 150, 5, 3),
      c = fbm(a / 300 + w * 2, y / 56 + w, 19, 5);
    return dawnBands((y + a * 0.05 + 60) / 760 + (c - 0.5) * 0.6);
  };
  hatch.onto(x, seen(dawn));
  const ahead = unit(plus(at, eye, -1)),
    side = unit(cross(ahead, [0, 0, 1])),
    over = cross(side, ahead),
    [c, n] = [Math.cos(roll), Math.sin(roll)],
    right = side.map((v, i) => v * c + over[i] * n),
    up = over.map((v, i) => v * c - side[i] * n),
    k = (Math.tan((fov * Math.PI) / 360) * 2) / manhwa.TALL,
    d3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const page = (p) => {
    const q = plus(p, eye, -1),
      z = d3(q, ahead);
    return [d3(q, right) / z / k + W / 2, manhwa.TALL / 2 - d3(q, up) / z / k];
  };
  const [px, py] = page([-1.19, 0.12, 10.25]),
    [hx, hy] = page([-1.19, 0.12, 12.35]),
    s = Math.hypot(hx - px, hy - py) / 104;
  const canvas = x;
  x = cv(W, manhwa.TALL);
  x.save();
  x.translate(px, py);
  x.rotate(Math.atan2(hx - px, py - hy));
  x.scale(s, s);
  x.fillStyle = '#07090c';
  manhwa.seed(5);
  const pts = [
    [-17, 6],
    [-15, -30],
    [-20, -34],
    [-23, -46],
    [-19, -66],
    [-13, -78],
    [-4, -82],
    [-4, -85],
    [-8, -88],
    [-8, -95],
    [-3, -99],
    [5, -99],
    [9, -95],
    [9, -88],
    [5, -85],
    [5, -82],
    [14, -78],
    [20, -66],
    [25, -46],
    [23, -34],
    [18, -30],
    [21, 6],
  ];
  x.beginPath();
  pts.forEach(([a, b], i) => {
    const [e, f] = pts[(i + 1) % pts.length];
    for (let j = 0; j < 5; j++) x.lineTo(a + ((e - a) * j) / 5 + manhwa.rr(-0.8, 0.8), b + ((f - b) * j) / 5 + manhwa.rr(-0.8, 0.8));
  });
  x.closePath();
  x.fill();
  x.restore();
  x.globalCompositeOperation = 'destination-out';
  x.drawImage(
    seen(() => null),
    0,
    0,
    W,
    manhwa.TALL,
  );
  canvas.drawImage(x.c, 0, 0);
};

const road = (x) => {
  const bend = (py) => -0.4 + Math.sin(py * 0.11) * 2.6;
  hatch.onto(
    x,
    hatch.draw(
      [block(-200, 200, -20, 160, -1, 0, EARTH)],
      {
        eye: [-0.6, -9, 2.3],
        at: [0.5, 8, 1.75],
        fov: 50,
        roll: 0.02,
        sun: true,
        light: unit([0.5, 0.55, 0.5]),
        palette: DAWN,
        stone: [0.42, 0.21, 0.014],
        seed: 57,
        line: 1.1,
        dense: 1.1,
        rim: 0.6,
        scratches: 0.02,
        through: ([a, b, z]) => (z > 0.01 ? 1 : smooth(1.5, 1.2, Math.abs(a - bend(b)) + (fbm(a, b, 61, 3) - 0.5) * 0.9) * 0.55 + 0.3),
        shade: (p, n) => (n[2] > 0.5 ? 0.42 : 0.3),
        sky: land((a, y) => dawnBands(0.24 + y / 620 + (fbm(a / 320, y / 46, 27, 5) - 0.5) * 0.6), [
          { at: 640, high: 200, wide: 300, colour: '#44525c', scratch: '#1b2430', s: 8 },
          { at: 600, high: 290, wide: 420, colour: '#7d7a74', scratch: '#5d6a70', s: 5 },
        ]),
      },
    ),
  );
  const leaves = { dark: '#0f161c', mid: '#2c3a38', lit: '#d8a878', line: '#0a0d12' };
  for (const [a, y, high, lean, s] of [[120, 640, 90, 6, 3], [160, 646, 120, -8, 4], [212, 640, 84, 5, 6], [905, 690, 330, 24, 7], [1010, 730, 440, -26, 8]]) manhwa.palm(a, y, high, lean, s, leaves, 1);
};
