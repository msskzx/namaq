const {
  seed,
  R,
  rr,
  L,
  smooth,
  fbm,
  ramp,
  field,
  stepped,
  pen,
  poly,
  oval,
  ink,
  inside,
  hatch,
  dabs,
  glow,
  courses,
  curve,
  palm,
  ridge: hills,
  stones: rocks,
  lamp: clay,
  flame,
  panel,
  piece,
  tornEdges,
  TALL,
} = manhwa;

function palmtop(x) {
  const K = '#0d100a',
    NX = 640,
    NY = 430;
  const earth = ramp([
    [0, '#2b2412'],
    [0.3, '#6d5a26'],
    [0.55, '#b89a48'],
    [0.8, '#e2c878'],
    [1, '#f8ebb4'],
  ]);
  field(0, TALL, (a, y) => {
    const n = fbm(a / 110, y / 70, 5, 5) - 0.5,
      f = fbm(a / 14, y / 14, 8, 2) - 0.5,
      d = Math.hypot(a - NX, y - NY) / 1100;
    return earth(stepped(cl(0.86 - d * 0.35 + n * 0.62 + f * 0.1), 6));
  });
  seed(4);
  const chan = (p, w) => {
    const c = curve(p, 14);
    for (let i = 1; i < c.length; i++) {
      const s = (q, o) => [c[i - 1 + q][0], c[i - 1 + q][1] + o];
      poly([s(0, -w), s(1, -w), s(1, w), s(0, w)], K);
    }
    for (let i = 1; i < c.length; i++) {
      const s = (q, o) => [c[i - 1 + q][0], c[i - 1 + q][1] + o];
      poly([s(0, -w * 0.1), s(1, -w * 0.1), s(1, w * 0.72), s(0, w * 0.72)], '#3f7f78');
    }
  };
  const curve = manhwa.curve;
  chan(
    [
      [-40, 300],
      [300, 318],
      [520, 300],
      [1120, 322],
    ],
    13,
  );
  chan(
    [
      [-40, 722],
      [260, 706],
      [640, 728],
      [1120, 700],
    ],
    19,
  );
  for (const [y0, w] of [
    [308, 13],
    [715, 19],
  ]) {
    for (let i = 0; i < 70; i++) {
      const a = rr(-20, W);
      pen(a, y0 + rr(-w * 0.2, w * 0.7), a + rr(20, 90), y0 + rr(-w * 0.2, w * 0.7), rr(1, 3), R() < 0.3 ? '#a9d3c0' : '#1d4644');
    }
    for (let i = 0; i < 150; i++) {
      const a = rr(-20, W),
        sd = R() < 0.5 ? -1 : 1;
      pen(a, y0 + sd * w * rr(0.9, 1.3), a + rr(14, 60), y0 + sd * w * rr(1, 1.9), rr(2, 6), R() < 0.6 ? '#6d5a26' : '#0d100a');
    }
  }
  const star = (cx, cy, r, s, dark, mid, lit, shadow) => {
    seed(s);
    const n = 17;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rr(-0.12, 0.12),
        l = r * rr(0.8, 1.1),
        bend = rr(-0.35, 0.35);
      let px = cx,
        py = cy;
      const m = 22;
      for (let k = 1; k <= m; k++) {
        const t = k / m,
          b = a + bend * t * t,
          qx = cx + Math.cos(b) * l * t,
          qy = cy + Math.sin(b) * l * t,
          leaf = r * 0.27 * Math.sin(Math.PI * (0.14 + t * 0.8));
        const sun = Math.cos(a + 2.4) > 0;
        for (const sd of [-1, 1]) {
          const u = b + sd * rr(0.6, 0.85);
          pen(qx, qy, qx + Math.cos(u) * leaf, qy + Math.sin(u) * leaf, r * 0.017, shadow ? dark : sd < 0 ? (sun ? lit : mid) : dark, sd * leaf * 0.08);
        }
        pen(px, py, qx, qy, r * 0.013, shadow ? dark : sun ? lit : dark);
        px = qx;
        py = qy;
      }
    }
  };
  const trees = [
    [330, 180, 120],
    [900, 170, 130],
    [1010, 520, 150],
    [250, 540, 150],
    [840, 850, 190],
    [590, 120, 95],
  ];
  for (const [i, [a, y, r]] of trees.entries()) {
    for (const q of [0, 1]) star(a + r * 0.75, y + r * 0.55, r * 1.12, 20 + i + q * 31, K, '', '', true);
    dabs(
      Array.from({ length: 12 }, (_, k) => [a + r * 0.75 + r * 0.55 * Math.cos((k / 12) * TAU), y + r * 0.55 + r * 0.5 * Math.sin((k / 12) * TAU)]),
      50,
      [K],
      r * 0.5,
      1,
      0.5,
    );
    x.globalAlpha = 1;
  }
  for (const [i, [a, y, r]] of trees.entries()) {
    const tx = NX + (a - NX) * 1.12,
      ty = NY + (y - NY) * 1.12;
    oval(a, y, r * 0.22, r * 0.2, '#4a3c1a');
    pen(a, y, tx, ty, r * 0.1, K);
    star(tx, ty, r, 40 + i, K, '#33502a', '#a3ad4c');
    star(tx, ty, r * 0.55, 60 + i, K, '#4e7038', '#dcd676');
  }
  const CX = 430,
    CY = 1460;
  const at = (t) => [L(NX, CX, t), L(NY, CY, t * t * 0.55 + t * 0.45)],
    half = (t) => 9 + 165 * Math.pow(t, 1.45);
  for (const q of [9, 19]) star(NX + 110, NY + 66, 140, q, K, '', '', true);
  oval(NX, NY, 46, 38, '#4a3c1a');
  ink(
    Array.from({ length: 14 }, (_, i) => [NX + 46 * Math.cos((i / 13) * TAU), NY + 38 * Math.sin((i / 13) * TAU)]),
    4,
    K,
  );
  const ts = [];
  for (let t = 0.0; t < 1; t += 0.012 + t * 0.052) ts.push(t);
  ts.push(1.02);
  seed(17);
  for (let i = 0; i < ts.length - 1; i++) {
    const [a, y] = at(ts[i]),
      [b, z] = at(ts[i + 1]),
      h = half(ts[i]),
      g = half(ts[i + 1]),
      dip = (z - y) * 0.75;
    const p = [
      [a - h * 1.12, y - dip * 0.25],
      [a - h * 0.4, y + dip * 0.35],
      [a, y + dip * 0.5],
      [a + h * 0.4, y + dip * 0.35],
      [a + h * 1.12, y - dip * 0.25],
      [b + g * 0.94, z],
      [b, z + dip * 0.5],
      [b - g * 0.94, z],
    ];
    poly(p, '#2e2412');
    poly([p[0], p[1], p[2], [b - g * 0.02, z + dip * 0.4], [b - g * 0.94, z]], '#8d6d33');
    poly([p[0], p[1], [b - g * 0.5, z + dip * 0.2], [b - g * 0.94, z]], '#efd08a');
    inside(p, () => {
      const n = 4 + h * 0.32;
      for (let k = 0; k < n; k++) {
        const u = rr(-1, 1);
        pen(a + u * h, y + rr(-0.1, 0.4) * dip, b + u * g * rr(0.96, 1.04), z + rr(-0.1, 0.3) * dip, 1 + h * 0.016, u > 0.1 ? K : '#4a3518');
      }
    });
    for (let m = 0; m < 2; m++) ink([p[0], p[1], p[2], p[3], p[4]], 1.5 + h * 0.032, K);
    pen(...p[0], ...p[7], 1.5 + h * 0.03, K);
    pen(...p[4], ...p[5], 1.5 + h * 0.04, K);
    if (h > 30)
      for (const [s, q] of [
        [-1, p[0]],
        [1, p[4]],
      ])
        poly(
          [
            [q[0] - s * h * 0.1, q[1] + dip * 0.1],
            [q[0] + s * h * 0.17, q[1] - dip * 0.38],
            [q[0] + s * h * 0.04, q[1] + dip * 0.4],
          ],
          s < 0 ? '#8d6d33' : K,
        );
  }
  const frond = (pts, wide, s) => {
    seed(s);
    const c = curve(pts, 26),
      n = c.length;
    for (const pass of [0, 1])
      for (let k = 2; k < n; k++) {
        const t = k / n,
          [a, y] = c[k],
          al = Math.atan2(y - c[k - 1][1], a - c[k - 1][0]),
          leaf = wide * Math.sin(Math.PI * (0.16 + t * 0.8));
        for (const sd of [-1, 1]) {
          const u = al + sd * rr(0.5, 0.75),
            e = leaf * rr(0.85, 1.12),
            ex = a + Math.cos(u) * e,
            ey = y + Math.sin(u) * e + e * 0.1;
          if (!pass) pen(a, y, ex, ey, wide * 0.05, K, sd * e * 0.09);
          else if (sd * Math.sign(Math.cos(al) || 1) < 0 && R() < 0.62)
            pen(L(a, ex, 0.12), L(y, ey, 0.12), L(a, ex, 0.86), L(y, ey, 0.86), wide * 0.017, R() < 0.35 ? '#eee08a' : '#7f9440', sd * e * 0.09);
          else if (R() < 0.4) pen(L(a, ex, 0.2), L(y, ey, 0.2), L(a, ex, 0.7), L(y, ey, 0.7), wide * 0.012, '#2f4a26', sd * e * 0.09);
        }
      }
    for (let k = 1; k < n; k++) {
      pen(...c[k - 1], ...c[k], wide * 0.055 * (1.3 - k / n), K);
      pen(c[k - 1][0] - 2, c[k - 1][1] - 4, c[k][0] - 2, c[k][1] - 4, wide * 0.018 * (1.3 - k / n), '#dcc878');
    }
  };
  frond(
    [
      [430, 1420],
      [250, 1130],
      [90, 800],
      [-90, 520],
    ],
    230,
    71,
  );
  frond(
    [
      [430, 1420],
      [760, 1180],
      [980, 900],
      [1150, 560],
    ],
    235,
    72,
  );
  frond(
    [
      [430, 1440],
      [190, 1290],
      [-20, 1160],
      [-200, 1090],
    ],
    200,
    73,
  );
  frond(
    [
      [430, 1440],
      [720, 1330],
      [960, 1230],
      [1240, 1180],
    ],
    210,
    74,
  );
}
const BEAM = { x: 610, y: 330, left: [270, 452], right: [890, 232] };
const WALL = ramp([
  [0, '#07090d'],
  [0.3, '#141b26'],
  [0.55, '#28384a'],
  [0.8, '#54707f'],
  [1, '#a9c2c4'],
]);
const GOLD = ramp([
  [0, '#2a1206'],
  [0.25, '#6e3508'],
  [0.5, '#d98a12'],
  [0.75, '#ffc931'],
  [1, '#fff6c2'],
]);

function counter() {
  const K = '#07090d';
  field(0, TALL, (a, y) => {
    const n = fbm(a / 140, y / 90, 5, 5) - 0.5,
      u = a - (960 - (y + 150) * 0.75);
    return WALL(stepped(cl(0.3 + n * 0.4 - Math.hypot(a - 500, y - 700) / 3400 + (u > -150 && u < 150 + y * 0.1 ? 0.34 : 0)), 6));
  });
  seed(6);
  courses(-20, W + 20, 30, 1010, 82, 176, () => K, 0.25);
  const table = [
    [-10, 1010],
    [W + 10, 930],
    [W + 10, TALL],
    [-10, TALL],
  ];
  inside(table, () =>
    field(920, TALL, (a, y) => WALL(stepped(cl(0.86 - (Math.hypot(a - 330, (y - 1090) * 2.1) / 760) * 0.75 + (fbm(a / 190, y / 16, 12, 5) - 0.5) * 0.5), 6))),
  );
  seed(9);
  ink(
    [
      [-10, 1010],
      [W + 10, 930],
    ],
    9,
    K,
  );
  for (let i = 0; i < 5; i++)
    ink(
      [
        [-10, 1060 + i * 62],
        [W + 10, 985 + i * 66],
      ],
      3.5,
      K,
    );
  oval(330, 1150, 370, 74, K);
  oval(890, 1000, 190, 30, K);
  ink(
    [
      [BEAM.x, -20],
      [BEAM.x, BEAM.y - 15],
    ],
    13,
    K,
  );
  for (let y = 0; y < BEAM.y - 20; y += 17) pen(BEAM.x - 7, y + 9, BEAM.x + 7, y, 3.4, '#7f9ba3');
  seed(50);
  for (let i = 0; i < 46; i++) {
    const y = rr(60, 1000);
    oval(960 - (y + 150) * 0.75 + rr(-130, 170), y, rr(1.5, 4), rr(1.5, 4), '#cfe0dc');
  }
}

function beam() {
  const K = '#07090d',
    { x, y, left: l, right: r } = BEAM;
  const bar = [
    [l[0] - 14, l[1] - 6],
    [x - 6, y - 34],
    [r[0] + 10, r[1] - 6],
    [r[0] + 12, r[1] + 8],
    [x + 6, y + 30],
    [l[0] - 10, l[1] + 18],
  ];
  poly(bar, '#1b2530');
  poly([bar[0], bar[1], bar[2], [x, y - 14]], '#7f9ba3');
  ink([...bar, bar[0]], 7, K);
  oval(x, y, 34, 34, K);
  oval(x, y, 24, 24, '#54707f');
  oval(x - 6, y - 7, 10, 9, '#d5e4e0');
}

function chain(x, a, b, w) {
  const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (w * 2.5)),
    turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    for (const [thick, colour, from] of [
      [w * (i % 2 ? 0.9 : 0.55), '#07090d', 0],
      [w * 0.3, '#8fabb0', Math.PI],
    ]) {
      x.lineWidth = thick;
      x.strokeStyle = colour;
      x.beginPath();
      x.ellipse(L(a[0], b[0], t), L(a[1], b[1], t), w * 1.65, w * (i % 2 ? 0.3 : 0.85), turn, from, TAU);
      x.stroke();
    }
  }
}

function pan(x, cx, cy, rx, ry, hang, w, load) {
  const K = '#07090d';
  chain(x, hang, [cx + rx * 0.15, cy - ry * 0.92], w * 0.8);
  const bowl = Array.from({ length: 25 }, (_, i) => [cx + rx * Math.cos((Math.PI * i) / 24), cy + ry * 2.15 * Math.sin((Math.PI * i) / 24)]);
  poly(bowl, '#141c25');
  inside(bowl, () => {
    poly(
      [
        [cx - rx, cy],
        [cx - rx * 0.45, cy],
        [cx - rx * 0.1, cy + ry * 3],
        [cx - rx, cy + ry * 3],
      ],
      '#54707f',
    );
    poly(
      [
        [cx - rx * 0.8, cy],
        [cx - rx * 0.66, cy],
        [cx - rx * 0.35, cy + ry * 3],
        [cx - rx * 0.6, cy + ry * 3],
      ],
      '#cfe0dc',
    );
    hatch(bowl, 0.5, 13, rx * 0.16, 2.2, K, 0.8, 0.5);
  });
  ink(bowl, w * 0.62, K);
  oval(cx, cy, rx + w * 0.5, ry + w * 0.5, K);
  oval(cx, cy, rx, ry, '#8fabb0');
  oval(cx, cy + ry * 0.07, rx * 0.95, ry * 0.88, '#1d2833');
  inside(round(cx, cy + ry * 0.07, rx * 0.95, ry * 0.88, 30), () => oval(cx + rx * 0.3, cy + ry * 0.35, rx * 0.8, ry * 0.6, '#3b5160'));
  load(K);
  chain(x, hang, [cx - rx * 0.93, cy - ry * 0.05], w);
  chain(x, hang, [cx + rx * 0.95, cy + ry * 0.05], w);
}

function weights(x) {
  seed(21);
  pan(x, 875, 680, 165, 38, BEAM.right, 8, (K) => {
    for (const [a, y, w, h, s] of [
      [830, 682, 46, 58, 3],
      [923, 688, 44, 50, 4],
      [877, 704, 42, 46, 5],
    ]) {
      seed(s);
      const p = [
        [a - w, y],
        [a - w * 0.9, y - h],
        [a + w * 0.55, y - h * 1.08],
        [a + w, y - h * 0.8],
        [a + w, y + h * 0.1],
      ];
      poly(p, '#1b2530');
      poly(
        [
          [a - w, y],
          [a - w * 0.9, y - h],
          [a + w * 0.2, y - h * 0.95],
          [a + w * 0.2, y + h * 0.02],
        ],
        '#a9c2c4',
      );
      hatch(p, 1.2, 9, 20, 1.5, K, 0.8, 0.4);
      ink([...p, p[0]], 4.5, K);
    }
  });
}

function gold(x) {
  seed(22);
  pan(x, 290, 1010, 300, 74, BEAM.left, 13, (K) => {
    oval(326, 1030, 150, 30, K);
    seed(33);
    const lump = Array.from({ length: 26 }, (_, i) => {
      const t = (i / 26) * TAU,
        k = rr(0.93, 1.07);
      return [292 + 142 * k * Math.cos(t) * (1 - 0.1 * Math.cos(t)), 926 + 104 * k * Math.sin(t)];
    });
    const high = (a, y) => fbm(a / 95, y / 80, 14, 2) * 105 + Math.abs(fbm(a / 120, y / 95, 24, 1) - 0.5) * 110;
    inside(lump, () =>
      field(
        770,
        1050,
        (a, y) => {
          const u = (a - 292) / 147,
            v = (y - 926) / 108,
            z = Math.sqrt(Math.max(0.02, 1 - u * u - v * v)),
            nx = u - ((high(a + 4, y) - high(a - 4, y)) / 8) * 0.75,
            ny = v - ((high(a, y + 4) - high(a, y - 4)) / 8) * 0.75;
          return GOLD(stepped(cl(0.34 + ((nx * 0.5 - ny * 0.72 + z * 0.48) / Math.hypot(nx, ny, z)) * 0.68), 5, 0.95));
        },
        100,
        480,
      ),
    );
    seed(35);
    inside(lump, () => {
      for (let i = 0; i < 34; i++) {
        const t = rr(1.6, 3.9),
          q = rr(0.55, 0.98),
          a = 292 + 142 * q * Math.cos(t),
          y = 926 + 104 * q * Math.sin(t);
        pen(a, y, a + rr(14, 46), y + rr(-16, 16), rr(2, 5), '#2a1206');
      }
    });
    for (const w of [9, 6]) ink([...lump, lump[0]], w, K);
    seed(41);
    for (let i = 0; i < 9; i++) pen(rr(180, 430), rr(1030, 1062), rr(200, 470), rr(1034, 1064), 3, '#d98a12');
  });
}

const round = (cx, cy, rx, ry, n = 28) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((i / n) * TAU), cy + ry * Math.sin((i / n) * TAU)]);

function crown(cx, cy, r, s, [dark, mid, lit]) {
  seed(s);
  const fronds = 17;
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * TAU + rr(-0.12, 0.12),
      long = r * rr(0.8, 1.1),
      bend = rr(-0.35, 0.35),
      sun = Math.cos(a + 2.4) > 0;
    let last = [cx, cy];
    for (let k = 1; k <= 22; k++) {
      const t = k / 22,
        b = a + bend * t * t,
        at = [cx + Math.cos(b) * long * t, cy + Math.sin(b) * long * t],
        leaf = r * 0.27 * Math.sin(Math.PI * (0.14 + t * 0.8));
      for (const side of [-1, 1]) {
        const u = b + side * rr(0.6, 0.85);
        pen(...at, at[0] + Math.cos(u) * leaf, at[1] + Math.sin(u) * leaf, r * 0.017, side < 0 ? (sun ? lit : mid) : dark, side * leaf * 0.08);
      }
      pen(...last, ...at, r * 0.013, sun ? lit : dark);
      last = at;
    }
  }
}

function bark(at, half, steps, { base, mid, lit, line, fibre }, s) {
  seed(s);
  for (let i = 0; i < steps.length - 1; i++) {
    const [a, y] = at(steps[i]),
      [b, z] = at(steps[i + 1]),
      h = half(steps[i]),
      g = half(steps[i + 1]),
      dip = (z - y) * 0.75;
    const p = [
      [a - h * 1.12, y - dip * 0.25],
      [a - h * 0.4, y + dip * 0.35],
      [a, y + dip * 0.5],
      [a + h * 0.4, y + dip * 0.35],
      [a + h * 1.12, y - dip * 0.25],
      [b + g * 0.94, z],
      [b, z + dip * 0.5],
      [b - g * 0.94, z],
    ];
    poly(p, base);
    poly([p[0], p[1], p[2], [b - g * 0.02, z + dip * 0.4], [b - g * 0.94, z]], mid);
    poly([p[0], p[1], [b - g * 0.5, z + dip * 0.2], [b - g * 0.94, z]], lit);
    inside(p, () => {
      for (let k = 0; k < 4 + h * 0.32; k++) {
        const u = rr(-1, 1);
        pen(a + u * h, y + rr(-0.1, 0.4) * dip, b + u * g * rr(0.96, 1.04), z + rr(-0.1, 0.3) * dip, 1 + h * 0.016, u > 0.1 ? line : fibre);
      }
    });
    for (let m = 0; m < 2; m++) ink(p.slice(0, 5), 1.5 + h * 0.032, line);
    pen(...p[0], ...p[7], 1.5 + h * 0.03, line);
    pen(...p[4], ...p[5], 1.5 + h * 0.04, line);
    if (h > 30)
      for (const [side, q] of [
        [-1, p[0]],
        [1, p[4]],
      ])
        poly(
          [
            [q[0] - side * h * 0.1, q[1] + dip * 0.1],
            [q[0] + side * h * 0.17, q[1] - dip * 0.38],
            [q[0] + side * h * 0.04, q[1] + dip * 0.4],
          ],
          side < 0 ? mid : line,
        );
  }
}

function grove(x) {
  const K = '#0b0f12',
    VX = 560,
    VY = 330;
  const sky = ramp([
    [0, '#27343a'],
    [0.35, '#5d6a68'],
    [0.6, '#a39f8c'],
    [0.82, '#dccfae'],
    [1, '#f6ecd0'],
  ]);
  field(0, TALL, (a, y) => {
    const w = fbm(a / 260, y / 200, 3, 3),
      c = fbm(a / 230 + w * 2, y / 90 + w, 9, 5),
      d = Math.hypot((a - VX) * 0.9, y - VY) / 900 + (fbm(a / 120, y / 60, 14, 4) - 0.5) * 0.5;
    return sky(stepped(cl(0.98 - d * 0.95 + (smooth(0.46, 0.56, c) - 0.45) * 0.36), 6));
  });
  const trees = [
    [-260, 1360, 0.5, 150],
    [1330, 1300, 0.52, 165],
    [60, 1560, 0.6, 205],
    [1120, 1640, 0.62, 215],
    [-420, 760, 0.42, 130],
    [1500, 640, 0.44, 140],
  ];
  const tones = { base: '#1c2426', mid: '#5b5a4c', lit: '#cdbf9b', line: K, fibre: '#33352f' };
  trees.forEach(([bx, by, reach, r], i) => {
    const at = (t) => [L(L(VX, bx, 1 - reach), bx, t), L(L(VY, by, 1 - reach), by, t)],
      wide = 46 + i * 2;
    const steps = [];
    for (let t = 0; t < 1.02; t += 0.028 + t * 0.03) steps.push(t);
    const [cx, cy] = at(0);
    crown(cx, cy, r * 1.25, 80 + i, [K, '#1f2b2a', '#56665a']);
    bark(at, (t) => 12 + wide * 2.1 * Math.pow(t, 1.3), steps, tones, 30 + i);
    crown(cx, cy, r * 0.75, 90 + i, [K, '#16201f', '#7c8468']);
  });
  seed(3);
  const top = [];
  for (let a = -10; a <= W + 20; a += 26) top.push([a, 1120 - 34 * fbm(a / 160, 2, 4, 3) + rr(-5, 5)]);
  const mud = [...top, [W + 20, TALL], [-10, TALL]];
  poly(mud, '#161c1d');
  inside(mud, () => {
    courses(-20, W + 20, 1120, TALL, 40, 104, () => '#4a4b42', 0.35);
    dabs(mud, 60, ['#2b3130', '#0b0f12'], 90, 0.8, 0.05);
  });
  ink(top, 6, K);
  for (let i = 1; i < top.length; i++) pen(top[i - 1][0], top[i - 1][1] + 7, top[i][0], top[i][1] + 7, 3, '#dccfae');
}

function foot(x) {
  const K = '#0d100a',
    earth = ramp([
      [0, K],
      [0.3, '#4e4019'],
      [0.55, '#a98a3e'],
      [0.8, '#e2c878'],
      [1, '#f8ebb4'],
    ]);
  field(0, TALL, (a, y) => {
    const k = Math.max(0, (y - 260) / 1040),
      n = fbm(a / (70 + k * 190), y / (18 + k * 60), 5, 5) - 0.5;
    return y < 260 ? earth(stepped(cl(0.28 + n * 0.5), 5)) : earth(stepped(cl(0.8 + n * 0.55 - k * 0.12), 6));
  });
  courses(-20, W + 20, 40, 250, 52, 150, () => K, 0.2);
  ink(
    [
      [-10, 262],
      [W + 10, 250],
    ],
    9,
    K,
  );
  seed(12);
  for (const [cx, cy, r, s] of [[900, 620, 400, 5]]) {
    x.save();
    x.translate(cx, cy);
    x.scale(1, 0.46);
    x.translate(-cx, -cy);
    poly(
      [
        [cx, cy - 12],
        [cx - 1000, cy + 1040],
        [cx - 960, cy + 1200],
        [cx + 16, cy + 12],
      ],
      K,
    );
    crown(cx, cy, r, s, [K, K, K]);
    crown(cx, cy, r * 0.8, s + 20, [K, K, K]);
    x.restore();
  }
  const steps = [];
  for (let t = 0; t < 1.05; t += 0.085) steps.push(t);
  poly(
    [
      [90, 1130],
      [470, 1090],
      [1120, 1240],
      [1120, 1330],
      [200, 1330],
    ],
    K,
  );
  bark(
    (t) => [L(250, 230, t), L(-60, 1090, t)],
    (t) => 150 + 46 * t * t,
    steps,
    { base: '#2e2412', mid: '#8d6d33', lit: '#efd08a', line: K, fibre: '#4a3518' },
    21,
  );
  seed(8);
  for (let i = 0; i < 90; i++) {
    const u = rr(-1, 1);
    pen(230 + u * 200, rr(1060, 1120), 230 + u * 290 + rr(-30, 30), rr(1130, 1210), rr(3, 9), R() < 0.6 ? K : '#8d6d33', rr(-8, 8));
  }
  const loop = curve(
    [
      [560, 960],
      [500, 1050],
      [640, 1130],
      [840, 1110],
      [900, 1010],
      [790, 930],
      [640, 940],
      [585, 1010],
      [700, 1060],
      [830, 1190],
      [980, 1200],
    ],
    16,
  );
  for (const [w, c, dy] of [
    [21, K, 14],
    [17, K, 0],
    [12, '#7a5a26', 0],
    [6, '#e8cc88', -4],
  ])
    for (let i = 1; i < loop.length; i++)
      pen(loop[i - 1][0], loop[i - 1][1] + dy, loop[i][0] + (loop[i][0] - loop[i - 1][0]) * 0.6, loop[i][1] + dy + (loop[i][1] - loop[i - 1][1]) * 0.6, w, c);
  for (let i = 2; i < loop.length; i += 2) {
    const a = Math.atan2(loop[i][1] - loop[i - 1][1], loop[i][0] - loop[i - 1][0]) + 0.9;
    pen(loop[i][0] - Math.cos(a) * 13, loop[i][1] - Math.sin(a) * 13, loop[i][0] + Math.cos(a) * 13, loop[i][1] + Math.sin(a) * 13, 3, K);
  }
}

function lid(cx, cy, rx, high, s, sunward, [dark, mid, lit, line]) {
  seed(s);
  const at = (t, a) => {
    const q = Math.cos(t * Math.PI * 0.5);
    return [cx + rx * q * Math.cos(a), cy - high * Math.sin(t * Math.PI * 0.5) + rx * 0.27 * q * Math.sin(a)];
  };
  const edge = [
    ...Array.from({ length: 21 }, (_, i) => at(0, (i / 20) * Math.PI)),
    ...Array.from({ length: 41 }, (_, i) => [cx - rx * Math.cos((i / 40) * Math.PI), cy - high * Math.sin((i / 40) * Math.PI) ** 0.8]),
  ];
  poly(edge, mid);
  inside(edge, () => {
    for (let ring = 0; ring < 9; ring++) {
      const t = ring / 9,
        next = (ring + 0.86) / 9,
        count = Math.round(L(40, 10, t));
      for (let i = -1; i <= count; i++) {
        const a = (i / count) * Math.PI,
          sun = Math.cos(a - sunward);
        pen(...at(t, a), ...at(next, a + 0.09), rx * L(0.075, 0.05, t), sun > 0.45 ? lit : sun > -0.25 ? mid : dark, 5);
        pen(...at(t, a + 0.035), ...at(next, a + 0.125), rx * 0.012, line, 5);
      }
      const row = Array.from({ length: 25 }, (_, i) => at(t, (i / 24) * Math.PI));
      ink(row, rx * 0.016, line);
    }
  });
  ink([...edge, edge[0]], 9, line);
  const [kx, ky] = [cx, cy - high];
  oval(kx, ky - 8, 34, 26, line);
  oval(kx, ky - 9, 25, 17, mid);
  oval(kx - 8, ky - 14, 10, 6, lit);
}

function meal(x, { K, wood, ground, straw, cover, sunward, s }) {
  const from = 700;
  inside(
    [
      [-10, from],
      [W + 10, from],
      [W + 10, TALL],
      [-10, TALL],
    ],
    () => field(from, TALL, ground),
  );
  const mat = [
    [70, 1010],
    [330, 830],
    [1010, 860],
    [1180, 1230],
    [-60, 1290],
  ];
  poly(
    mat.map(([a, y]) => [a + 10, y + 20]),
    K,
  );
  poly(mat, straw[1]);
  inside(mat, () => {
    seed(s);
    for (let i = -14; i < 34; i++)
      for (let k = 0; k < 14; k++) {
        const a = i * 62 + (k % 2) * 31 - k * 14,
          y = 820 + k * 36;
        pen(a, y + 30, a + 52, y, 13, (i + k) % 3 ? straw[0] : straw[2]);
        pen(a, y + 34, a + 54, y + 3, 2.6, K);
      }
  });
  ink([...mat, mat[0]], 7, K);
  const cx = 560,
    cy = 990,
    rx = 330,
    ry = 96;
  oval(cx + 50, cy + 150, rx * 0.98, ry * 0.95, K);
  const bowl = Array.from({ length: 25 }, (_, i) => [cx + rx * Math.cos((Math.PI * i) / 24), cy + ry * 1.95 * Math.sin((Math.PI * i) / 24)]);
  poly(bowl, wood[0]);
  inside(bowl, () => {
    poly(
      [
        [cx - rx, cy],
        [cx - rx * 0.1, cy],
        [cx - rx * 0.2, cy + 260],
        [cx - rx, cy + 260],
      ],
      wood[1],
    );
    poly(
      [
        [cx - rx * 0.84, cy],
        [cx - rx * 0.55, cy],
        [cx - rx * 0.4, cy + 260],
        [cx - rx * 0.7, cy + 260],
      ],
      wood[2],
    );
    seed(s + 1);
    for (let i = 0; i < 46; i++) {
      const y = cy + rr(10, 180),
        a = cx + rr(-rx, rx);
      pen(a, y, a + rr(40, 150), y + rr(-6, 6), rr(1.5, 4), K, -8);
    }
  });
  ink(bowl, 9, K);
  oval(cx, cy, rx + 9, ry + 9, K);
  oval(cx, cy, rx, ry, wood[2]);
  lid(cx, cy + 2, rx * 0.9, 190, s + 2, sunward, cover);
}

function charity(x) {
  const K = '#060a14',
    night = ramp([
      [0, K],
      [0.3, '#101c38'],
      [0.55, '#213a63'],
      [0.8, '#3f658c'],
      [1, '#8fb4c4'],
    ]),
    FX = 905,
    FY = 850;
  field(0, 720, (a, y) => {
    const c = fbm(a / 240, y / 70, 9, 5),
      w = fbm(a / 170, y / 46, 23, 4);
    return night(stepped(cl(0.3 + (y / 720) * 0.55 + (w - 0.5) * 0.7 + (smooth(0.48, 0.57, c) - 0.4) * 0.26), 6));
  });
  palm(170, 700, 430, -40, 31, { dark: K, mid: '#101c38', lit: '#3f658c', line: K }, 1);
  palm(330, 706, 300, 26, 32, { dark: K, mid: '#101c38', lit: '#3f658c', line: K }, 1);
  const homes = { front: '#16284a', top: '#3f658c', side: '#0b1428', line: K, rim: '#8fb4c4', court: '#213a63' };
  [
    [430, 700, 190, 104, 26],
    [610, 706, 250, 150, 30],
    [850, 704, 260, 118, 24],
  ].forEach((h, i) => manhwa.house(h, { ...homes, holes: i !== 1, door: i === 1 }, 40 + i));
  const lit = (a, y) => 1 - Math.hypot(a - FX, (y - 960) * 1.7) / 860;
  meal(x, {
    K,
    s: 60,
    sunward: 0.7,
    wood: ['#17142a', '#4b3440', '#c98a52'],
    straw: ['#25385c', '#1a2947', '#6a6a70'],
    cover: ['#1b2038', '#4d4350', '#e0a468', K],
    ground: (a, y) => night(stepped(cl(0.1 + Math.max(0, lit(a, y)) * 0.5 + (fbm(a / 150, y / 26, 7, 5) - 0.5) * 0.5), 6)),
  });
  clay(FX, 930, 1.25, ['#0a0a14', '#a8653a']);
  flame(FX + 34, 893, 0.62, ['#5a1410', '#e0601c', '#ffb443', '#fff3cc']);
  glow(FX + 30, FY, 560, '255,176,86', 0.5);
}

function gift(x) {
  const K = '#17100a',
    warm = ramp([
      [0, K],
      [0.3, '#5a371c'],
      [0.55, '#b3763a'],
      [0.8, '#eebf74'],
      [1, '#fff0c4'],
    ]);
  field(0, 720, (a, y) => {
    const u = a + y * 0.62,
      inlet = u > 420 && u < 960,
      n = fbm(a / 520, y / 15, 5, 4) - 0.5;
    return warm(stepped(cl((inlet ? 0.92 : 0.4) + n * 0.34), 6));
  });
  seed(4);
  courses(-20, W + 20, 30, 700, 76, 170, (a, y) => (a + y * 0.62 > 420 && a + y * 0.62 < 960 ? '#8a5528' : K), 0.25);
  inside(
    [
      [420, 0],
      [960, 0],
      [520, 710],
      [-20, 710],
    ],
    () => {
      x.globalAlpha = 0.95;
      crown(610, 90, 330, 14, ['#5a371c', '#5a371c', '#5a371c']);
      x.globalAlpha = 1;
    },
  );
  ink(
    [
      [-10, 702],
      [W + 10, 702],
    ],
    9,
    K,
  );
  meal(x, {
    K,
    s: 60,
    sunward: 2.3,
    wood: ['#3a2212', '#8f5a2c', '#f3cb84'],
    straw: ['#c79a50', '#8f6a34', '#ecd08c'],
    cover: ['#6b431f', '#b98544', '#ffe2a6', K],
    ground: (a, y) => warm(stepped(cl(0.74 + (fbm(a / 170, y / 24, 7, 5) - 0.5) * 0.6 - (a + (y - 700) * 0.62 > 960 ? 0.36 : 0)), 6)),
  });
}

function plain() {
  const K = '#0b0d14';
  const dusk = ramp([
    [0, K],
    [0.3, '#2a2c3a'],
    [0.55, '#55525c'],
    [0.8, '#94877d'],
    [1, '#d3bf9f'],
  ]);
  field(0, TALL, (a, y) => dusk(stepped(cl((a * 0.5 + y > 760 ? 0.22 : 0.66) + (fbm(a / 520, y / 15, 11, 4) - 0.5) * 0.4), 6)));
  seed(14);
  courses(-20, W + 20, 30, TALL, 82, 176, (a, y) => (a * 0.5 + y > 760 ? K : '#2a2c3a'), 0.25);
}

function sprout(a, y, h, s, [dark, mid, lit, line], ball) {
  seed(s);
  if (ball) {
    const p = round(a, y - h * 0.08, h * 0.17, h * 0.15, 14).map(([u, v]) => [u + rr(-1, 1) * h * 0.015, v]);
    poly(p, ball[0]);
    poly(
      p.map(([u, v]) => [a + (u - a) * 0.6 - h * 0.05, y + (v - y) * 0.75 - h * 0.03]),
      ball[1],
    );
    ink([...p, p[0]], Math.max(1.4, h * 0.014), line);
  }
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1,
      out = side * h * (0.1 + i * 0.055) * rr(0.8, 1.15),
      up = h * (1.02 - i * 0.075),
      n = h > 90 ? 15 : 8;
    let last = [a, y - h * 0.12];
    for (let k = 1; k <= n; k++) {
      const t = k / n,
        at = [a + out * Math.pow(t, 1.7), y - h * 0.12 - up * Math.sin(t * 1.75) * 0.86],
        along = Math.atan2(at[1] - last[1], at[0] - last[0]),
        leaf = h * 0.17 * Math.sin(Math.PI * (0.12 + t * 0.8));
      if (t > 0.22)
        for (const m of [-1, 1]) {
          const turn = along + m * 0.5;
          pen(...at, at[0] + Math.cos(turn) * leaf, at[1] + Math.sin(turn) * leaf, Math.max(0.9, h * 0.011), m * side < 0 ? (R() < 0.5 ? lit : mid) : dark, 0);
        }
      pen(...last, ...at, Math.max(1, h * 0.012), t < 0.3 ? mid : dark);
      last = at;
    }
  }
}

const PLOT = { x: 560, y: 470 };
const spot = (u, z) => [PLOT.x + (u * 420) / z, PLOT.y + 640 / z];
const ROWS = [7.5, 5.6, 4.2, 3.2, 2.45, 1.88, 1.46, 1.12, 0.86];
const COLUMNS = [-9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const EARTHS = {
  bare: {
    K: '#14110f',
    sky: ['#4a4650', '#8a7a78', '#c9a98c', '#f0d8ac'],
    soil: ['#14110f', '#4b3a2e', '#8d6c4a', '#c79f6c', '#ecd09a'],
    far: ['#6d6266', '#4c444a'],
    wall: ['#5a4738', '#a98660', '#f0d8ac'],
  },
  dug: {
    K: '#0d0f12',
    sky: ['#33424c', '#6a7a7c', '#aab0a0', '#e2dcc0'],
    soil: ['#0d0f12', '#2a211d', '#51392a', '#7f5b3d', '#b78a5c'],
    far: ['#56646a', '#3b484f'],
    wall: ['#38332f', '#7a6650', '#d8cba4'],
  },
  green: {
    K: '#0b120e',
    sky: ['#4d7a78', '#8fb09a', '#cdd8ae', '#f6f0cc'],
    soil: ['#0b120e', '#2b2219', '#563d29', '#8a6440', '#cda16a'],
    far: ['#6f9488', '#4b6f68'],
    wall: ['#40392c', '#8f7a55', '#f0dfae'],
  },
  dawn: {
    K: '#0c130c',
    sky: ['#7d8f76', '#c9bd84', '#f0d892', '#fff4cf'],
    soil: ['#0c130c', '#2f331a', '#6b6a30', '#b39c4c', '#f0d684'],
    far: ['#a5a478', '#7b8260'],
    wall: ['#4a4526', '#a08c4c', '#ffe9ae'],
  },
};

function plot(x, { K, sky, soil, far, wall: mud }, s, furrow = 0.5) {
  const up = ramp(sky.map((c, i) => [i / (sky.length - 1), c])),
    down = ramp(soil.map((c, i) => [i / (soil.length - 1), c]));
  field(0, PLOT.y + 10, (a, y) => {
    const w = fbm(a / 300, y / 140, s, 3),
      c = fbm(a / 250 + w * 2, y / 66 + w, s + 9, 5);
    return up(stepped(cl(0.1 + (y / PLOT.y) * 0.85 + (fbm(a / 180, y / 40, s + 5, 4) - 0.5) * 0.8 + (smooth(0.48, 0.56, c) - 0.45) * 0.34), 6));
  });
  hills(PLOT.y - 40, 150, 21, far[0], far[1], PLOT.y + 10, 210);
  hills(PLOT.y - 6, 70, 37, far[1], K, PLOT.y + 10, 120);
  const from = PLOT.y;
  field(from, TALL, (a, y) => {
    const z = 640 / Math.max(6, y - PLOT.y),
      u = ((a - PLOT.x) * z) / 420,
      n = fbm(u * 2.2 + 30, z * 6, s, 5) - 0.5,
      line = Math.cos(u * TAU) * 0.13 * furrow,
      near = cl((y - from) / 830);
    return down(stepped(cl(0.72 - near * 0.2 + n * 0.75 + line + (fbm(a / 15, y / 9, 8, 2) - 0.5) * 0.14), 6));
  });
  seed(s + 2);
  const top = PLOT.y - 34,
    foot = PLOT.y + 16;
  poly(
    [
      [-10, foot],
      [-10, top],
      [W + 10, top - 4],
      [W + 10, foot],
    ],
    mud[1],
  );
  courses(-10, W, top + 4, foot, 15, 46, () => mud[0], 0.3);
  pen(-10, top, W + 10, top - 4, 4, mud[2]);
  ink(
    [
      [-10, top - 4],
      [W + 10, top - 8],
    ],
    3,
    K,
  );
  ink(
    [
      [-10, foot],
      [W + 10, foot],
    ],
    5,
    K,
  );
}

const spots = (paint) =>
  ROWS.forEach((z, i) =>
    COLUMNS.forEach((u, k) => {
      const [a, y] = spot(u, z);
      if (a > -160 && a < W + 160) paint(a, y, 1 / z, i * 20 + k);
    }),
  );

function bare(x) {
  const tones = EARTHS.bare;
  plot(x, tones, 51, 0.1);
  seed(6);
  rocks(
    26,
    (t) => {
      const y = PLOT.y + 40 + Math.pow(t, 1.5) * 760;
      return [rr(-20, W + 20), y, (y - PLOT.y) / 800];
    },
    (k) => 6 + k * 46,
    [tones.soil[1], tones.soil[4], tones.K],
  );
  for (let i = 0; i < 34; i++) {
    const k = Math.pow(R(), 1.6),
      y = PLOT.y + 40 + k * 780,
      a = rr(0, W);
    for (let m = 0; m < 7; m++) pen(a, y, a + rr(-34, 34) * (0.3 + k), y - rr(20, 66) * (0.3 + k), 1.2 + k * 3, m % 2 ? tones.K : tones.soil[2], rr(-6, 6));
  }
  const shade = [];
  for (let i = 0; i <= 60; i++) shade.push([L(-20, W + 20, i / 60), 1130 - (i / 60) * 330 + (fbm(i / 5, 3, 44, 4) - 0.5) * 60]);
  poly([...shade, [W + 20, TALL], [-20, TALL]], tones.K);
  for (let i = 0; i < 70; i++) {
    const t = R(),
      a = L(-20, W + 20, t),
      y = 1130 - t * 330 + rr(6, 260);
    pen(a, y, a + rr(30, 150), y - rr(4, 30), rr(1.5, 4), tones.soil[1], 6);
  }
}

function hole(x, a, y, k, tones, i) {
  seed(200 + i);
  const r = 150 * k,
    { K, soil } = tones;
  const heap = [];
  for (let n = 0; n <= 14; n++) heap.push([a + r * (0.55 + (n / 14) * 1.35), y - r * 0.12 - Math.sin((Math.PI * n) / 14) * r * rr(0.42, 0.6)]);
  poly([...heap, [a + r * 1.9, y + r * 0.1], [a + r * 0.7, y + r * 0.16]], soil[1]);
  poly(
    heap.map(([u, v]) => [a + r * 1.0 + (u - a - r * 1.2) * 0.72, y + (v - y) * 0.94]),
    soil[3],
  );
  ink(heap, 1 + 5 * k, K);
  oval(a, y, r, r * 0.34, soil[4]);
  oval(a + r * 0.02, y + r * 0.03, r * 0.94, r * 0.3, K);
  inside(round(a + r * 0.02, y + r * 0.03, r * 0.94, r * 0.3), () => {
    oval(a - r * 0.25, y + r * 0.2, r * 0.85, r * 0.2, soil[1]);
  });
  for (let n = 0; n < 16; n++) {
    const u = a + rr(-1.4, 1.9) * r,
      v = y + rr(-0.2, 0.5) * r;
    oval(u, v, rr(3, 13) * k, rr(2, 8) * k, R() < 0.5 ? K : soil[3]);
  }
}

function dug(x) {
  const tones = EARTHS.dug;
  plot(x, tones, 53);
  spots((a, y, k, i) => hole(x, a, y, k, tones, i));
}

function shoots(x) {
  const K = '#0b120e',
    shade = ramp([
      [0, K],
      [0.3, '#1f2f28'],
      [0.55, '#4a5c45'],
      [0.8, '#9a9a68'],
      [1, '#e6dba2'],
    ]);
  field(0, 560, (a, y) => {
    const n = fbm(a / 130, y / 90, 5, 5) - 0.5,
      light = a - y * 0.5 < 330;
    return shade(stepped(cl((light ? 0.82 : 0.3) + n * 0.4), 6));
  });
  courses(-20, W + 20, 20, 560, 62, 150, () => K, 0.25);
  field(552, TALL, (a, y) => {
    const n = fbm(a / 170, y / 26, 7, 5) - 0.5;
    return shade(stepped(cl((a - (y - 552) * -0.35 < 560 ? 0.76 : 0.32) + n * 0.5), 6));
  });
  ink(
    [
      [-10, 560],
      [W + 10, 552],
    ],
    9,
    K,
  );
  const greens = [K, '#3f6b34', '#c4cf6a', K],
    ball = ['#2b2017', '#8a6440'];
  for (const [n, y, from, to, h] of [
    [15, 660, 500, 1060, 200],
    [12, 730, 30, 520, 240],
    [9, 900, 340, 1100, 320],
    [6, 1130, -20, 1060, 430],
  ])
    for (let i = 0; i < n; i++) {
      seed(i * 7 + y);
      const a = L(from, to, i / (n - 1)) + rr(-12, 12),
        at = y + rr(-14, 14);
      oval(a + h * 0.2, at + h * 0.03, h * 0.32, h * 0.07, K);
      sprout(a, at, h * rr(0.88, 1.1), i * 13 + y, greens, ball);
    }
}

function planted(x) {
  const tones = EARTHS.green;
  plot(x, tones, 53);
  spots((a, y, k, i) => {
    if (k > 1) return;
    const r = 120 * k;
    oval(a, y, r * 1.15, r * 0.36, tones.K);
    oval(a, y - r * 0.03, r, r * 0.29, tones.soil[1]);
    oval(a - r * 0.1, y - r * 0.05, r * 0.7, r * 0.17, tones.K);
    pen(a, y, a + r * 2.1, y + r * 0.36, r * 0.13, tones.K);
    sprout(a, y + r * 0.36, 330 * k, 300 + i, [tones.K, '#3f7a36', '#d2dd74', tones.K]);
    oval(a, y + r * 0.1, r * 0.4, r * 0.13, tones.soil[1]);
    oval(a - r * 0.06, y + r * 0.07, r * 0.28, r * 0.08, tones.soil[3]);
  });
}

function grown(x) {
  const tones = EARTHS.dawn,
    leaves = { dark: tones.K, mid: '#5d5a2a', lit: '#f0dc86', line: tones.K };
  plot(x, tones, 53, 0.2);
  glow(PLOT.x, PLOT.y - 40, 620, '255,238,176', 0.45);
  for (const z of ROWS.slice(1, 8)) {
    for (const u of [-5, -4, -3, -2, 2, 3, 4, 5, -1, 1]) {
      const [a, y] = spot(u * 0.92, z),
        h = 700 / z;
      if (a < -260 || a > W + 260) continue;
      poly(
        [
          [a - h * 0.03, y],
          [a + h * 0.03, y],
          [a + h * 0.95, y + h * 0.15],
          [a + h * 0.8, y + h * 0.17],
        ],
        tones.K,
      );
      palm(a, y, h, u < 0 ? h * 0.05 : -h * 0.05, Math.round(500 + u * 11 + z * 70), leaves, u < 0 ? 1 : -1);
    }
  }
  seed(17);
  for (let i = 0; i < 260; i++) {
    const k = Math.pow(R(), 1.3),
      y = PLOT.y + 90 + k * 730,
      a = rr(0, W);
    pen(a, y, a + rr(-12, 12) * (0.4 + k), y - rr(10, 44) * (0.3 + k), 1 + k * 3, R() < 0.5 ? tones.K : '#8f9c44', rr(-4, 4));
  }
}
