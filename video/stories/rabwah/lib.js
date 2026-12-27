const garden = (() => {
  const {
    state,
    brush,
    L,
    sm,
    seed,
    R,
    rr,
    pick,
    fbm,
    cloud,
    mix,
    css,
    ramp,
    INK,
    field,
    curve,
    inside,
    ln,
    poly,
    gauss,
    hair,
    stone,
    wall,
    tuft,
    OLIVE,
    GREEN,
    DEEP,
    FIG,
    broad,
    pom,
    palm,
    bush,
    vine,
    reed,
    slash,
    mist,
    trellis,
    tex,
  } = wash;
  function far() {
    const ridge = (y, h, s, c, la) => {
      const p = [];
      for (let x = -10; x <= W + 10; x += 9) p.push([x, y - h * Math.max(0, fbm(x / 230, s, s, 5) * 1.7 - 0.45)]);
      const q = [...p, [W + 10, 1500], [-10, 1500]];
      poly(q, c, 0.8);
      inside(q, () => {
        brush().globalCompositeOperation = 'soft-light';
        brush().globalAlpha = 0.6;
        brush().drawImage(tex, 0, 0, W, H);
        brush().globalCompositeOperation = 'source-over';
        brush().globalAlpha = 1;
        for (let i = 0; i < 260; i++) {
          const x = rr(0, W),
            k = ((x + 10) / 9) | 0,
            y0 = p[k][1] + rr(0, h * 0.5);
          hair(x, y0, Math.PI / 2 + rr(-0.7, 0.7), rr(6, h * 0.3), rr(0.6, 1.4), '#3b434a', la * rr(0.3, 1), rr(-0.2, 0.2));
        }
      });
      let c0 = [];
      p.forEach((q, i) => {
        c0.push([q[0], q[1] + rr(-1, 1)]);
        if (R() < 0.06 && c0.length > 3) {
          ln(c0, 1.7, '#3b434a', la * 1.7);
          c0 = [];
        }
      });
      if (c0.length > 3) ln(c0, 1.7, '#3b434a', la * 1.7);
    };
    seed(5);
    ridge(1396, 170, 31, '#a9b1b1', 0.25);
    field(0, 1150, W, 1420, (x, y) => [212, 213, 205, 0.55 * sm(1200, 1400, y)], 'source-over', 4);
    seed(6);
    ridge(1410, 95, 37, '#87918f', 0.4);
    field(0, 1250, W, 1440, (x, y) => [206, 208, 200, 0.5 * sm(1330, 1425, y)], 'source-over', 4);
  }
  function plain(wet) {
    const r = ramp([
      [0, '#aeb0a6'],
      [0.12, '#8f9189'],
      [0.35, '#6d6f69'],
      [0.65, '#4b4e4c'],
      [1, '#26292c'],
    ]);
    field(
      0,
      1398,
      W,
      H,
      (x, y) => {
        const t = (y - 1398) / (H - 1398),
          z = 0.25 + t * 2.2,
          n = fbm(x / (130 * z), y / (17 * z), 43, 5) - 0.5,
          m = fbm(x / (300 * z), y / (40 * z), 47, 3);
        const c = r(cl(t + n * 0.3));
        return mix(c, [108, 86, 64], 0.28 * sm(0.4, 0.7, m));
      },
      'source-over',
      2,
    );
    seed(12);
    for (let i = 0; i < 1500; i++) {
      const t = R() ** 1.4,
        y = 1402 + t * (H - 1402),
        x = rr(-20, W);
      hair(
        x,
        y,
        rr(-0.07, 0.07),
        rr(8, 46) * (0.4 + t * 1.6),
        rr(0.6, 1.8) * (0.6 + t),
        R() < 0.35 ? '#c9ccc6' : '#1f2022',
        rr(0.1, 0.42) * (1 - t * 0.3),
        rr(-0.08, 0.08),
      );
    }

    const bank = (x) => 1622 + Math.sin(x / 150 + 1) * 16 + (fbm(x / 46, 8, 7, 3) - 0.5) * 46 + (x > 700 ? (x - 700) * 0.05 : 0),
      near = (x) => 1905 - Math.abs(x - 560) * 0.05 + (fbm(x / 60, 4, 9, 3) - 0.5) * 30;
    const p = [];
    for (let x = -10; x <= W + 10; x += 10) p.push([x, bank(x)]);
    const top = p.slice();
    for (let x = W + 10; x >= -10; x -= 10) p.push([x, near(x)]);
    if (!wet) {
      dryBed(p, bank);
      return;
    }
    poly(p, '#7f8b8f');
    inside(p, () => {
      field(
        0,
        1560,
        W,
        H,
        (x, y) => {
          const t = (y - 1590) / 320,
            w = (fbm(x / 140, y / 60, 55, 3) - 0.5) * 70,
            n = fbm((x + w) / (120 + t * 160), (y + w * 0.3) / (9 + t * 16), 53, 4),
            c = mix([70, 82, 90], [205, 209, 202], sm(0.36, 0.74, n + 0.16 - t * 0.3));
          return [...mix(c, [122, 104, 84], 0.24), 1];
        },
        'source-over',
        2,
      );
      for (let i = 0; i < 2600; i++) {
        const y = 1590 + R() ** 1.2 * 310,
          t = (y - 1590) / 320,
          x = rr(-40, W),
          b = (fbm(x / 140, y / 60, 55, 3) - 0.5) * 0.9;
        hair(
          x,
          y,
          b * 0.4,
          rr(20, 90) * (0.5 + t),
          rr(0.7, 2) * (0.7 + t),
          pick(['#e6e8e2', '#cfd4cf', '#39464e', '#2a333a', '#1f1e20']),
          rr(0.12, 0.5),
          rr(-0.09, 0.09),
        );
      }
      brush().globalCompositeOperation = 'multiply';
      for (let i = 0; i < 900; i++) {
        const x = rr(0, W);
        hair(x, bank(x) + rr(-4, 46), Math.PI / 2 + rr(-0.12, 0.12), rr(8, 44), rr(2, 6), '#6b6a66', 0.1);
      }
      brush().globalCompositeOperation = 'source-over';
    });
    {
      let k = [];
      top.forEach((q) => {
        k.push(q);
        if (R() < 0.12 && k.length > 4) {
          ln(k, 2.4, INK, 0.8);
          k = [];
        }
      });
    }
    for (const [x, y, z] of [
      [96, 1690, 30],
      [132, 1702, 17],
      [905, 1712, 38],
      [968, 1730, 22],
      [620, 1668, 15],
      [648, 1672, 9],
      [330, 1776, 20],
    ]) {
      stone(x, y, z * 1.4, z * 0.72);
      for (let i = 0; i < 16; i++)
        hair(x - z * 1.5 + rr(-6, z * 2.6), y + z * 0.62 + rr(-3, 6), rr(-0.08, 0.08), rr(14, 50), rr(1, 2.6), '#e6e8e2', rr(0.4, 0.8), 0.05);
    }

    for (let i = 0; i < 170; i++) {
      const t = R(),
        y = 1600 + t * 300,
        x = rr(0, W),
        z = 4 + t * 12;
      brush().globalAlpha = 0.5;
      brush().strokeStyle = '#d9dcd6';
      brush().lineWidth = 1.1 + t * 0.5;
      brush().beginPath();
      brush().ellipse(x, y, z, z * 0.26, 0, rr(0, 2), rr(3.5, 6.2));
      brush().stroke();
      brush().globalAlpha = 1;
      for (let k = 0; k < 3; k++) hair(x + rr(-z, z) * 0.5, y, -Math.PI / 2 + rr(-0.7, 0.7), z * rr(0.5, 1.2), 1.1, '#e2e4de', 0.55);
    }
  }
  function dryBed(p, bank) {
    poly(p, '#857d6e');
    inside(p, () => {
      field(
        0,
        1560,
        W,
        H,
        (x, y) => {
          const t = (y - 1590) / 320,
            n = fbm(x / (120 + t * 160), y / (16 + t * 20), 53, 4);
          return mix([104, 97, 86], [168, 159, 140], sm(0.3, 0.72, n + 0.05 - t * 0.25));
        },
        'source-over',
        2,
      );
      for (let i = 0; i < 1500; i++) {
        const y = 1590 + R() * 310;
        hair(rr(-40, W), y, rr(-0.06, 0.06), rr(10, 60), rr(0.7, 1.8), pick(['#c4bca6', '#3a3733', '#1f1e20']), rr(0.12, 0.4));
      }
      for (let i = 0; i < 260; i++) {
        const t = R(),
          y = 1625 + t * 280,
          z = (3 + t * 15) * rr(0.5, 1.3);
        stone(rr(0, W), y, z * 1.4, z * 0.75, pick(['#8f8879', '#a29a88', '#76706a']));
      }
    });
    let k = [];
    p.slice(0, 109).forEach((q) => {
      k.push(q);
      if (R() < 0.12 && k.length > 4) {
        ln(k, 2.2, INK, 0.7);
        k = [];
      }
    });
  }
  const TOP = [
    [196, 1262],
    [232, 1222],
    [300, 1204],
    [420, 1196],
    [560, 1202],
    [700, 1190],
    [840, 1198],
    [940, 1206],
    [1010, 1224],
    [1050, 1262],
    [1100, 1330],
  ];
  const SIDE_L = [
      [196, 1262],
      [170, 1330],
      [128, 1392],
      [116, 1450],
      [60, 1512],
      [-10, 1560],
    ],
    SIDE_R = [
      [1050, 1262],
      [1066, 1330],
      [1100, 1380],
    ];
  const FOOT = (x) => 1602 + Math.sin(x / 170) * 14 + (fbm(x / 60, 3, 7, 3) - 0.5) * 34 - x * 0.015;
  const WALLS = [
    {
      p: [
        [214, 1268],
        [330, 1240],
        [470, 1234],
        [596, 1246],
      ],
      h: 40,
    },
    {
      p: [
        [640, 1240],
        [790, 1228],
        [930, 1240],
        [1036, 1276],
      ],
      h: 44,
    },
    {
      p: [
        [150, 1382],
        [260, 1350],
        [400, 1330],
        [505, 1338],
      ],
      h: 46,
    },
    {
      p: [
        [560, 1352],
        [700, 1326],
        [850, 1330],
        [990, 1346],
        [1090, 1386],
      ],
      h: 50,
    },
    {
      p: [
        [92, 1506],
        [230, 1470],
        [350, 1462],
      ],
      h: 50,
    },
    {
      p: [
        [400, 1486],
        [560, 1452],
        [760, 1446],
        [900, 1470],
      ],
      h: 56,
    },
    {
      p: [
        [930, 1452],
        [1100, 1478],
      ],
      h: 52,
    },
  ];
  const slope = () => {
    const f = [];
    for (let x = 1100; x >= -10; x -= 14) f.push([x, FOOT(x)]);
    const rough = (a) => curve(a, 6).map(([x, y]) => [x + (fbm(y / 14, x / 30, 61, 3) - 0.5) * 22, y + (fbm(x / 18, y / 30, 62, 3) - 0.5) * 14]);
    return [...rough(TOP), [1100, 1400], ...f, ...rough([...SIDE_L].reverse())];
  };
  function ground() {
    const p = slope();
    seed(77);
    poly(
      p.map(([x, y]) => [x + 3, y + 2]),
      '#6a655a',
    );
    inside(p, () => {
      field(
        0,
        1170,
        W,
        1660,
        (x, y) => {
          const u = (x - 540) / 560,
            n = fbm(x / 70, y / 34, 71, 5) - 0.5,
            g = fbm(x / 22, y / 120, 73, 3) - 0.5,
            t = 0.62 - ((y - 1190) / 420) * 0.5 - u * 0.22 + n * 0.55 + g * 0.2;
          return mix(ramp3(cl(t)), [92, 98, 72], 0.45 * sm(0.45, 0.62, fbm(x / 110, y / 50, 79, 4)));
        },
        'source-over',
        2,
      );
      for (let i = 0; i < 5200; i++) {
        const x = rr(0, W),
          y = rr(1190, 1630),
          u = (x - 540) / 540;
        hair(
          x,
          y,
          Math.PI / 2 - u * 0.75 + gauss() * 0.35,
          rr(6, 34),
          rr(0.7, 1.9),
          R() < 0.24 ? '#b9b4a2' : '#1f1e20',
          rr(0.12, 0.5) * (R() < 0.24 ? 0.8 : 1),
          rr(-0.15, 0.15),
        );
      }
      for (let i = 0; i < 46; i++) {
        const x = rr(20, 1060),
          y = rr(1300, 1590),
          u = (x - 540) / 540,
          q = [[x, y]];
        let a = Math.PI / 2 - u * 0.7;
        for (let k = 0; k < rr(4, 10); k++) {
          a += rr(-0.35, 0.35);
          const l = q.at(-1);
          q.push([l[0] + Math.cos(a) * 13, l[1] + Math.sin(a) * 13]);
        }
        ln(q, 2.6, INK, 0.75);
      }
    });
    const e = curve(TOP, 6);
    let k = [];
    for (const q of p.slice(0, e.length)) {
      k.push(q);
      if (R() < 0.05 && k.length > 4) {
        ln(k, 2.4, INK, 0.9);
        k = [];
      }
    }
    k = [];
    for (const q of p.slice(-30)) {
      k.push(q);
    }
    ln(k, 3, INK, 0.9);
  }
  const ramp3 = ramp([
    [0, '#2b2a2b'],
    [0.3, '#4a4740'],
    [0.55, '#6e695b'],
    [0.8, '#918b79'],
    [1, '#b3ad99'],
  ]);
  function terraces(hung) {
    WALLS.slice(0, 2).forEach((w, i) => wall(w, i));
    vine(300, 1236, 54, 1);
    vine(690, 1236, 44, 2);
    vine(905, 1236, 64, 3);
    [
      [222, 1356, 100, 50, GREEN],
      [330, 1336, 130, 84, FIG],
      [620, 1340, 150, 60, GREEN],
      [720, 1326, 90, 84, DEEP],
      [850, 1330, 180, 70, FIG],
      [1056, 1372, 110, 80, GREEN],
    ].forEach((b, i) => bush(...b, 400 + i * 9));
    broad(470, 1346, 150, 190, OLIVE, 21);
    hung.push(...broad(958, 1348, 140, 160, GREEN, 22, 5));
    WALLS.slice(2, 4).forEach((w, i) => wall(w, i + 2));
    vine(240, 1354, 60, 4);
    vine(800, 1330, 80, 5);
    vine(420, 1332, 40, 6);
    [
      [170, 1486, 120, 50, OLIVE],
      [300, 1468, 150, 84, GREEN],
      [620, 1456, 190, 80, OLIVE],
      [860, 1460, 130, 50, GREEN],
      [1010, 1466, 130, 76, DEEP],
    ].forEach((b, i) => bush(...b, 500 + i * 9));
    broad(440, 1484, 150, 180, DEEP, 23);
    hung.push(...broad(760, 1458, 120, 140, FIG, 24, 5));
    WALLS.slice(4).forEach((w, i) => wall(w, i + 4));
    vine(520, 1458, 70, 7);
    vine(1000, 1462, 60, 8);
    vine(150, 1490, 40, 9);
    seed(222);
    for (let i = 0; i < 34; i++) {
      const x = rr(0, 1080),
        y = FOOT(x) - rr(-20, 60),
        z = rr(6, 36);
      stone(x, y, z * 1.25, z * 0.8);
      if (R() < 0.6) tuft(x + z, y + z * 0.6, rr(14, 30), R() < 0.5, 9);
    }
    for (let i = 0; i < 90; i++) {
      const x = rr(40, 1080),
        y = rr(1510, 1610);
      tuft(x, y, rr(10, 26), R() < 0.4, 8);
    }
  }
  function near() {
    seed(900);
    field(
      0,
      1700,
      W,
      H,
      (x, y) => [20, 22, 26, 0.72 * sm(1720, 1915, y + (Math.abs(x - 540) / 540) ** 2 * 90 + (fbm(x / 60, y / 30, 91, 3) - 0.5) * 90)],
      'source-over',
      3,
    );
    const g = [];
    for (let i = 0; i < 38; i++) {
      const e = R();
      g.push([e < 0.55 ? rr(-40, 360) : rr(720, 1180), H + rr(10, 70), rr(170, 370) * (e < 0.55 ? 1 : 0.8)]);
    }
    g.sort((a, b) => b[2] - a[2]);
    for (let i = 0; i < 620; i++) {
      const x = rr(-30, W + 60),
        k = Math.abs(x - 560) / 540;
      hair(
        x,
        H + 10,
        -Math.PI / 2 - rr(-0.05, 0.5),
        rr(50, 130) + k * rr(40, 200),
        rr(1.4, 3.6),
        pick(['#121315', '#1c1e20', '#33362f', '#4c5046', '#7d7d6c']),
        0.92,
        -0.2,
      );
    }
    g.forEach(([x, y, h]) => reed(x, y, h, rr(0.8, 1.15), rr(0.2, 0.46)));
  }
  const HZ = LIVE.rabwah.HORIZON;
  const MID = LIVE.rabwah.COURSE;
  const half = LIVE.rabwah.halfWide;
  const riverAt = (y) => {
    let b = MID[0];
    for (const q of MID) if (q[1] <= y) b = q;
    return b[0];
  };
  function land() {
    const g = state.burnt
      ? ramp([
          [0, '#8d8780'],
          [0.2, '#6f6a66'],
          [0.6, '#4a4645'],
          [1, '#262425'],
        ])
      : ramp([
          [0, '#a3a48c'],
          [0.2, '#83886c'],
          [0.55, '#5a614c'],
          [1, '#2b312a'],
        ]);
    field(
      0,
      HZ,
      W,
      H,
      (x, y) => {
        const t = (y - HZ) / (H - HZ),
          z = 0.3 + t * 2,
          n = fbm(x / (120 * z), y / (26 * z), 143, 5) - 0.5,
          m = fbm(x / (260 * z), y / (50 * z), 147, 3);
        return mix(g(cl(t + n * 0.36)), state.burnt ? [150, 142, 134] : [128, 112, 84], 0.4 * sm(0.5, 0.72, m));
      },
      'source-over',
      2,
    );
    seed(312);
    for (let i = 0; i < 3600; i++) {
      const t = R() ** 1.3,
        y = HZ + 4 + t * (H - HZ),
        x = rr(-10, W);
      if (state.burnt) hair(x, y, rr(-0.2, 0.2), rr(6, 30) * (0.4 + t), rr(0.7, 1.7), pick(['#1f1d1d', '#a39c94', '#332f2e']), rr(0.15, 0.5));
      else
        hair(
          x,
          y,
          -Math.PI / 2 + rr(-0.6, 0.35),
          rr(3, 9) * (0.5 + t * 2.3),
          rr(0.8, 1.6) * (0.7 + t),
          pick(['#2b322a', '#8f9478', '#6d7560', '#1f1e20', '#a7a587']),
          rr(0.25, 0.7),
          -0.1,
        );
    }
    const l = [],
      r = [];
    MID.forEach(([x, y], i) => {
      const w = half(y),
        e = (fbm(i / 4, 5, 19, 3) - 0.5) * w * 0.6;
      l.push([x - w + e, y]);
      r.unshift([x + w + e * 0.6, y]);
    });
    const p = [...l, ...r];
    poly(p, '#8a9596');
    inside(p, () => {
      field(
        0,
        HZ,
        W,
        H,
        (x, y) => {
          const t = (y - HZ) / (H - HZ),
            n = fbm(x / (60 + t * 150), y / (4 + t * 17), 153, 4);
          const c = mix([66, 80, 86], [212, 215, 206], sm(0.34, 0.72, n + 0.14 - t * 0.24));
          return state.burnt ? mix(c, [88, 82, 79], 0.55) : c;
        },
        'source-over',
        2,
      );
      for (let i = 0; i < 1300; i++) {
        const t = R(),
          y = HZ + t * (H - HZ),
          x = riverAt(y) + rr(-1.2, 1.2) * half(y);
        hair(
          x,
          y,
          rr(-0.1, 0.1),
          rr(10, 70) * (0.2 + t),
          rr(0.7, 2) * (0.6 + t),
          state.burnt ? pick(['#8d8781', '#3a3737', '#232122']) : pick(['#e9ebe4', '#c9d0cb', '#38464c', '#232d33']),
          rr(0.15, 0.55),
          rr(-0.1, 0.1),
        );
      }
    });
    for (const s of [l, r]) {
      let k = [];
      s.forEach((q) => {
        k.push(q);
        if (R() < 0.1 && k.length > 4) {
          ln(k, 2.6, INK, 0.85);
          k = [];
        }
      });
    }
    seed(320);
    for (let i = 0; i < 74; i++) {
      const y = HZ + 30 + R() ** 0.8 * (H - HZ - 60),
        t = (y - HZ) / (H - HZ),
        s = R() < 0.5 ? -1 : 1,
        z = (4 + t * 24) * rr(0.5, 1.1),
        x = riverAt(y) + s * (half(y) + rr(-0.2, 0.9) * z);
      stone(x, y, z * 1.3, z * 0.75, state.burnt ? pick(['#5d5855', '#494543', '#6e6863']) : undefined);
      if (R() < 0.6) tuft(x + s * z, y + z * 0.4, (8 + t * 38) * rr(0.7, 1.2), R() < 0.5, 9);
    }
  }
  function groveBack() {
    [
      [60, 150, OLIVE],
      [180, 120, DEEP],
      [300, 160, GREEN],
      [420, 130, FIG],
      [520, 120, OLIVE],
      [760, 130, DEEP],
      [860, 160, OLIVE],
      [980, 140, GREEN],
      [1070, 150, FIG],
    ].forEach(([x, h, p], i) => broad(x, HZ + 18 + (i % 3) * 7, h * 1.15, h, p, 600 + i));
    palm(250, HZ + 18, 250, 92, 61, -0.05);
    palm(480, HZ + 14, 205, 78, 62, 0.05);
    palm(800, HZ + 16, 230, 86, 63, -0.06);
    palm(905, HZ + 20, 285, 100, 64, 0.04);
    palm(110, HZ + 22, 215, 84, 65, 0.05);
    mist(1120, 1262, state.burnt ? 0.62 : 0.5, state.burnt ? [158, 150, 142] : [206, 206, 192]);
  }
  function groveMid({ palms = false } = {}) {
    [
      [960, 1330, 160, OLIVE],
      [830, 1322, 130, GREEN],
      [1050, 1352, 170, DEEP],
      [60, 1336, 170, GREEN],
      [210, 1330, 150, OLIVE],
      [350, 1322, 120, DEEP],
      [440, 1332, 100, FIG],
    ].forEach(([x, y, h, p], i) => laden(x, y, h * 1.25, h, p, 640 + i, i % 2 ? 5 : 0));
    palm(690, 1326, 250, 98, 71, 0.05);
    palm(400, 1330, 265, 104, 72, -0.05);
    [
      [760, 1352, 130, 50, FIG],
      [880, 1356, 150, 60, DEEP],
      [1010, 1372, 160, 60, OLIVE],
      [270, 1352, 150, 54, DEEP],
      [120, 1366, 170, 60, FIG],
      [440, 1356, 90, 40, OLIVE],
    ].forEach((b, i) => bush(...b, 800 + i * 9));
    laden(930, 1420, 270, 250, GREEN, 81, 11);
    broad(770, 1390, 190, 180, OLIVE, 82);
    broad(80, 1430, 250, 240, DEEP, 83);
    laden(290, 1420, 220, 200, FIG, 84, 8);
    if (palms) {
      rightPalm();
      leftPalm();
    }
    [
      [860, 1440, 220, 60, DEEP],
      [700, 1424, 110, 44, GREEN],
      [330, 1450, 150, 54, OLIVE],
      [60, 1470, 200, 70, DEEP],
    ].forEach((b, i) => bush(...b, 860 + i * 9));
    vineRows();
    laden(170, 1620, 260, 250, OLIVE, 85, 10);
    bush(60, 1640, 240, 90, GREEN, 710);
    bush(260, 1610, 130, 50, DEEP, 715);
    seed(777);
    for (let i = 0; i < 260; i++) {
      const y = 1330 + R() * 470,
        t = (y - HZ) / (H - HZ),
        x = rr(0, W);
      if (Math.abs(x - riverAt(y)) < half(y) * 1.3) continue;
      tuft(x, y, (8 + t * 42) * rr(0.6, 1.2), R() < 0.45, 8);
    }
  }
  function groveNear(palms = false) {
    seed(950);
    bush(1000, 1700, 240, 90, DEEP, 720);
    bush(800, 1700, 130, 50, OLIVE, 722);
    laden(930, 1800, 250, 250, GREEN, 86, 14);
    bush(70, 1830, 280, 150, FIG, 730);
    if (palms) nearPalm();
    seed(951);
    field(0, 1700, W, H, (x, y) => [20, 22, 24, 0.6 * sm(1760, 1925, y + (Math.abs(x - 540) / 540) ** 2 * 80)], 'source-over', 3);
    for (let i = 0; i < 520; i++) {
      const x = rr(-30, W + 40),
        k = Math.abs(x - 620) / 540;
      if (k < 0.22 && R() < 0.8) continue;
      hair(
        x,
        H + 10,
        -Math.PI / 2 - rr(-0.3, 0.4),
        (rr(40, 110) + k * rr(20, 130)) * (state.burnt ? 0.5 : 1),
        rr(1.4, 3.4),
        state.burnt ? pick(['#161415', '#2a2625', '#4a4442']) : pick(['#121315', '#1c1e20', '#33362f', '#4c5046', '#7d7d6c']),
        0.92,
        -0.15,
      );
    }
  }
  const leaning = LIVE.rabwah.leaning;
  const heat = ramp([
    [0, '#dcb67c'],
    [0.14, '#c98e50'],
    [0.4, '#a56036'],
    [0.7, '#793a28'],
    [1, '#362222'],
  ]);
  function fire(x0, x1, y, h, sd, up = 0) {
    const w = x1 - x0,
      H1 = (x) => h * (0.35 + 1.15 * fbm(x / 95, 1, sd, 3)) * sm(x0 - 20, x0 + 60, x) * (1 - sm(x1 - 60, x1 + 20, x)),
      B = (x) => y + (fbm(x / 48, 5, sd, 3) - 0.5) * 54;
    field(
      (x0 - 30) | 0,
      (y - h * 1.5) | 0,
      (x1 + 30) | 0,
      (y + 50) | 0,
      (u, v) => {
        const q = H1(u);
        if (q < 4) return null;
        const b = (B(u) - v) / q,
          n = fbm(u / 30, v / 54 + up, sd + 2, 4),
          e = sm(-0.06, 0.2, b) * (1 - sm(0.45, 1.15, b + (n - 0.5) * 1.5));
        return e > 0.02 ? [...heat(cl(0.22 + b * 0.55 - (n - 0.5) * 1.1 + 0.4 * (1 - sm(0, 0.2, b)))), 0.8 * e] : null;
      },
      'source-over',
      2,
    );
    const n = (w * h) / 13,
      L0 = [];
    for (let i = 0; i < n; i++) L0.push([rr(x0, x1), R() ** 1.25 * 1.35]);
    L0.sort((a, b) => b[1] - a[1]);
    for (const [u0, b] of L0) {
      const q = H1(u0),
        v = B(u0) - b * q + rr(-10, 10),
        pull = (leaning(v) - u0 > 0 ? 1 : -1) * 0.8,
        u = u0 + pull * b * b * q * 0.35,
        e = fbm(u / 24, v / 64 + up, sd + 3, 3);
      if (b > e * 2.15) continue;
      const t = cl(b * 0.62 + (0.5 - e) * 1.3 + rr(-0.1, 0.18) + 0.3 * (1 - sm(0, 0.16, b)));
      hair(
        u,
        v,
        -Math.PI / 2 + pull * (0.12 + b * 0.5) + (e - 0.5) * 1.9,
        q * rr(0.06, 0.2) + 4,
        rr(0.9, 3) * (1.1 - b * 0.4),
        R() < 0.15 ? '#241a1a' : css(heat(t)),
        rr(0.4, 0.92),
        pull * 0.14,
      );
    }

    for (let i = 0; i < w / 5; i++) {
      const x = rr(x0, x1),
        z = rr(12, 46);
      for (let k = 0; k < 4; k++)
        hair(
          x + rr(-5, 5),
          B(x) + rr(4, 14),
          -Math.PI / 2 + rr(-0.6, 0.6),
          z * rr(0.5, 1),
          rr(1.2, 2.6),
          pick(['#171314', '#231b1b', '#3a2a24']),
          0.9,
          rr(-0.2, 0.2),
        );
    }
  }
  function smoke(x, y, w, h) {
    for (let i = 0; i < (w * h) / 60; i++) {
      const b = R(),
        u = x + gauss() * w * (0.4 + b * 0.5) + (leaning(y) - x) * b * 0.5;
      hair(
        u,
        y - b * h,
        -Math.PI / 2 + (leaning(y) - x > 0 ? 0.7 : -0.7) * b + gauss() * 0.4,
        rr(14, 50),
        rr(1.5, 4),
        pick(['#2a2223', '#443733', '#6a5649']),
        rr(0.12, 0.34) * (1 - b * 0.6),
        rr(-0.2, 0.2),
      );
    }
  }
  function body(phase) {
    const { reach, hushed, GROUND } = LIVE.rabwah;
    seed(1520);
    field(
      -310,
      0,
      W + 310,
      1720,
      (x, y) => {
        const u = (x - leaning(y)) / reach(y),
          n = fbm(x / 70, y / 26, 161, 4),
          n2 = fbm(x / 200, y / 60, 163, 3),
          there = (1 - sm(0.8, 1.12, Math.abs(u) + (n - 0.5) * 0.7)) * (1 - sm(1640, 1715, y + (n - 0.5) * 60)) * sm(0, 420, y + (n - 0.5) * 260);
        if (there < 0.01) return null;
        const twist = Math.sin(Math.asin(Math.max(-1, Math.min(1, u))) * 1.5 + y / 46 + phase + (n - 0.5) * 4),
          light = cl(0.42 - u * 0.3 + twist * 0.26 + (n2 - 0.5) * 1.1),
          low = 1 - sm(150, 1000, GROUND - y),
          dust = mix([20, 16, 18], mix([24, 19, 21], [168, 132, 100], light), hushed(y));
        return [...mix(dust, heat(cl(0.7 - twist * 0.3 - (n - 0.5) * 0.9)), 0.8 * low * sm(-0.4, 0.5, twist + (n - 0.5) * 1.7)), 0.97 * there];
      },
      'source-over',
      2,
    );
    for (let i = 0; i < 9000; i++) {
      const y = 1660 - R() ** 0.8 * 1500,
        r = reach(y),
        a = ((rr(0, Math.PI) + Math.PI * 4 - phase / 2) % Math.PI) - Math.PI / 2,
        burning = R() < 0.8 * (1 - sm(0.1, 0.62, cl((GROUND - y) / 1500)));
      hair(
        leaning(y) + Math.sin(a) * r * rr(0.92, 1.1),
        y + Math.cos(a) * r * 0.2,
        -0.12 - Math.sin(a) * 0.42,
        r * rr(0.05, 0.32) * (0.4 + Math.cos(a) * 0.6),
        rr(0.9, 3),
        burning ? css(heat(rr(0.02, 0.7))) : pick(['#c9ab89', '#8d745c', '#3a2e2c', '#171314', '#171314']),
        rr(0.25, 0.8) * hushed(y),
        0.1,
      );
    }
    for (let i = 0; i < 130; i++) {
      const y = 1690 - R() ** 0.75 * 1400,
        from = ((rr(0, Math.PI) + Math.PI * 4 - phase / 2) % Math.PI) - 1.8,
        big = (R() ** 2 * 46 + 4) * (0.45 + 0.75 * cl((1700 - y) / 1100)),
        dark = R() < 0.68;
      slash(
        around(y, rr(0.9, 1.12), from, from + rr(0.5, 1.5), rr(20, 90)),
        dark ? big : big * 0.55,
        dark ? '#0f0c0e' : R() < 0.64 && y > 1000 ? pick(['#c4502a', '#d9803f', '#8f3320']) : pick(['#e3cfae', '#b8946e']),
        0.9 * hushed(y) * sm(200, 480, y),
      );
    }
  }
  const around = (y, wide, from, to, rise) =>
    Array.from({ length: 28 }, (_, i) => {
      const a = L(from, to, i / 27),
        r = LIVE.rabwah.reach(y) * wide * (1 + 0.04 * Math.sin(a * 3 + y));
      return [leaning(y) + Math.sin(a) * r, y - (i / 27) * rise + Math.cos(a) * r * 0.2];
    });
  function strike() {
    const { reach } = LIVE.rabwah;
    seed(1540);
    field(
      -60,
      600,
      W + 60,
      1720,
      (x, y) => {
        const u = Math.abs(x - leaning(y)) / (reach(y) * 0.62),
          n = fbm(x / 46, y / 20, 171, 4),
          there = (1 - sm(0.15, 1.05, u + (n - 0.5) * 1.1)) * sm(700, 1000, y) * (1 - sm(1600, 1700, y));
        return there > 0.01 ? [...heat(cl(0.15 + u * 0.6 - (n - 0.5))), there * 0.95] : null;
      },
      'source-over',
      2,
    );
    for (let i = 0; i < 420; i++) {
      const y = 1720 - R() ** 0.72 * 1120,
        up = cl((1720 - y) / 1200),
        from = rr(-1.75, 0.7),
        core = R() < 0.34;
      slash(
        around(y, core ? rr(0.25, 0.7) : rr(0.8, 1.6), from, from + rr(0.5, 1.7), rr(30, 130)),
        3 + R() ** 2.2 * (18 + up * 46),
        core ? pick(['#d9622f', '#e8a154', '#b23a22', '#f0cd8c', '#0b090b']) : pick(['#f1e8d8', '#f1e8d8', '#d8c8ae', '#0b090b', '#0b090b']),
        0.95 * (0.09 + 0.91 * sm(700, 940, y)),
      );
    }
  }
  const laden = (...tree) => broad(...tree).forEach((each) => pom(...each));
  const rightPalm = () => palm(1010, 1460, 410, 150, 66, -0.06),
    leftPalm = () => palm(196, 1450, 380, 140, 67, 0.06),
    nearPalm = () => palm(70, 1810, 640, 205, 68, 0.05);
  const vineRows = () => {
    trellis(640, 1560, 400, 150, 4, 901);
    bush(780, 1572, 180, 46, OLIVE, 700);
    bush(1010, 1580, 170, 70, FIG, 705);
    bush(700, 1566, 70, 30, GREEN, 708);
  };
  const ridges = () => {
    brush().save();
    brush().translate(0, HZ - 1396);
    far();
    brush().restore();
  };
  const lowered = (f) => () => {
    brush().save();
    brush().translate(0, 100);
    f();
    brush().restore();
  };
  const wisps = () => {
    seed(1400);
    for (const [x, y, a] of [
      [930, 1390, 1],
      [190, 1590, 1],
      [330, 1384, 0.7],
      [720, 1530, 0.8],
    ])
      for (let k = 0; k < 34; k++) {
        let u = x + gauss() * 12,
          v = y - rr(0, 60);
        const q = [];
        for (let i = 0; i < 22; i++) {
          q.push([u, v]);
          u -= rr(-3, 9);
          v -= rr(10, 18);
        }
        ln(q, rr(2, 9), pick(['#8d8680', '#6b6663', '#a8a099']), 0.09 * a);
      }
  };
  return {
    far,
    plain,
    ground,
    terraces,
    near,
    land,
    groveBack,
    groveMid,
    groveNear,
    fire,
    smoke,
    body,
    strike,
    laden,
    rightPalm,
    leftPalm,
    nearPalm,
    ridges,
    lowered,
    wisps,
    HZ,
  };
})();
