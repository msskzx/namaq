const STORY = {
  title: ['حنين الجذع'],
  sub: 'صحيح البخاري ٢٠٩٥',
  ref: 'صحيح البخاري ٢٠٩٥',
  isnad: 1,
  hold: 2,
  fps: 15,
  shade: '7,7,9',
  colors: { ink: '#fbf3e4', gold: '#f0cf8c' },
  pages: { 3: { d: 5 }, 4: { d: 6 }, 5: { d: 6 }, 6: { d: 6 }, 7: { d: 7 }, 8: { d: 7 } },
  shots: [
    { n: 'dusk', shade: 0 },
    { n: 'workshop', from: [1, -0.4], fade: 1, shade: 0 },
    { n: 'friday', from: [4, -0.4], fade: 1, shade: 0 },
    { n: 'trunk', from: [5, -0.4], fade: 1, shade: 0 },
    { n: 'dawn', from: [8, -0.6], fade: 1.2, shade: 0 },
  ],
};
const upon = (x, y, w, h, paint) => {
  const own = cv(w, h);
  paint(own);
  return placed(own.c, x, y);
};
const layer = (w, h, paint) => upon(-110, 0, w, h, paint);
const soft = (each) => ({ ...each, scale: 0.5 });
function outside(P) {
  const sky = layer(1300, H, (x) => {
    x.fillStyle = P.sky[0];
    x.fillRect(0, 0, 1300, H);
    const n = P.sky.length;
    P.sky.forEach((c, i) => {
      if (!i) return;
      const y = P.y0 + (1230 - P.y0) * Math.pow((i - 1) / (n - 1), 0.86);
      piece(
        x,
        (q) => {
          q.moveTo(-20, y + 12);
          q.bezierCurveTo(380, y - 26, 820, y + 34, 1320, y - 8);
          q.lineTo(1320, H);
          q.lineTo(-20, H);
        },
        c,
        { g: 0.02 * ((i % 3) - 1), j: 0.12, e: 0.07, k: 0.6 },
      );
    });
    if (P.sun) {
      const [sx, sy] = P.sun;
      [
        [300, 0.1],
        [215, 0.16],
        [140, 0.3],
      ].forEach(([r, a]) => {
        x.globalAlpha = a;
        piece(x, (q) => q.arc(sx, sy, r, 0, 7), '#ffe2a6', { j: 0, e: 0.2, k: 0.5 });
        x.globalAlpha = 1;
      });
      piece(x, (q) => q.arc(sx, sy, 84, 0, 7), '#ffe9ba', { j: 0.1, k: 0.5 });
    }
    (P.clouds || []).forEach((c) => cloudstrip(x, ...c));
  });
  const hills = layer(1300, H, (x) => {
    hillside(x, 1118, 34, P.h1[0], P.h1[1], 31, 1300);
    hillside(x, 1158, 26, P.h2[0], P.h2[1], 12, 1300);
  });
  const back = layer(1300, H, (x) => {
    const r = rng(8);
    [
      [90, 1250, 120],
      [190, 1235, 150],
      [285, 1262, 110],
      [1010, 1240, 150],
      [1100, 1256, 120],
      [1190, 1235, 160],
    ].forEach(([a, b, R], i) => {
      piece(
        x,
        [
          [a - 7, b],
          [a + 7, b],
          [a + 11, b + 170],
          [a - 11, b + 170],
        ],
        P.pt,
        { j: 0.2, e: 0 },
      );
      crown(x, a, b, R, P.pl, P.pd, 40 + i * 20);
    });
  });
  const mosque = layer(1300, H, (x) => {
    piece(
      x,
      (q) => {
        q.moveTo(-20, 1385);
        q.bezierCurveTo(300, 1362, 900, 1392, 1320, 1372);
        q.lineTo(1320, H);
        q.lineTo(-20, H);
      },
      P.g1,
      { g: 0.02 },
    );

    x.fillStyle = P.in;
    x.fillRect(250, 1196, 800, 232);
    bricks(x, 262, 1210, 1040, 1418, 26, P.inb[0], P.inb[1], { seed: 4, light: (a) => 0.2 + 0.5 * cl((a - 262) / 800) });
    const tr = [372, 506, 652, 786, 930];
    tr.forEach((a, i) =>
      trunk(x, a, 1204, 1440 + (i % 2) * 3, 34, i == P.pick ? P.trl : P.tr, { seed: 60 + i, n: 4, lit: P.lit, rh: 0.4 }),
    );
    bricks(x, 196, 1196, 300, 1448, 27, P.b[0], P.b[1], { seed: 14, light: () => 0.55 });
    bricks(x, 1000, 1190, 1128, 1452, 27, P.b[0], P.b[1], { seed: 15, light: () => 0.35 });
    const r = rng(5);
    for (let k = 0; k < 3; k++)
      for (let a = 170; a < 1150; a += 13 + r() * 9) {
        const y = 1172 + k * 13,
          l = 34 + r() * 20;
        piece(
          x,
          [
            [a, y],
            [a + 14 + r() * 10, y - 3],
            [a + 20 + (r() - 0.5) * 16, y + l],
            [a + 5 + (r() - 0.5) * 10, y + l + 4],
          ],
          mix(P.r[0], P.r[1], r()),
          { g: 1.5, e: 0.08, j: 0.25 },
        );
      }
    piece(
      x,
      jag(
        [
          [158, 1168],
          [640, 1158],
          [1160, 1166],
          [1156, 1184],
          [640, 1178],
          [162, 1186],
        ],
        r,
        4,
      ),
      P.r[1],
      { g: 0, sh: 6 },
    );
    piece(
      x,
      (q) => {
        q.moveTo(-20, 1470);
        q.bezierCurveTo(260, 1436, 760, 1470, 1320, 1444);
        q.lineTo(1320, H);
        q.lineTo(-20, H);
      },
      P.g2,
      { g: -0.02 },
    );
    piece(
      x,
      (q) => {
        q.moveTo(-20, 1590);
        q.bezierCurveTo(360, 1540, 700, 1610, 1320, 1556);
        q.lineTo(1320, H);
        q.lineTo(-20, H);
      },
      P.g3,
      { g: 0.03 },
    );
    piece(
      x,
      (q) => {
        q.moveTo(-20, 1760);
        q.bezierCurveTo(460, 1690, 800, 1770, 1320, 1700);
        q.lineTo(1320, H);
        q.lineTo(-20, H);
      },
      P.g4,
      { g: -0.03 },
    );
    for (let i = 0; i < 44; i++) {
      const a = r() * 1300,
        b = 1480 + Math.pow(r(), 0.8) * 400,
        s = 5 + ((b - 1460) / 34) * (0.5 + r());
      piece(
        x,
        jag(
          [
            [a - s, b],
            [a - s * 0.5, b - s * 0.7],
            [a + s * 0.6, b - s * 0.6],
            [a + s, b],
          ],
          r,
          s * 0.3,
        ),
        mix(P.g3, '#000000', 0.22 + r() * 0.2),
        { j: 0.2, e: 0.1 },
      );
    }
  });
  const near = upon(P.nx, P.ny, 700, 1500, (x) => {
    const a = 330;
    const y0 = 330;
    x.save();
    trunk(x, a, y0, 1480, 74, P.ntr, { seed: 91, n: 4, lit: P.lit, rh: 0.34, lean: -0.035, flare: 0.35 });
    x.restore();
    crown(x, a + 2, y0 + 6, 330, P.npl, P.npd, 120);
  });

  return { sky, hills, back, mosque, near };
}
const DUSK = {
  sky: ['#123039', '#17404a', '#2a5a5c', '#5d7a68', '#a99464', '#dcaa67', '#f0c27e'],
  y0: 180,
  sun: [430, 1085],
  clouds: [
    [840, 905, 420, 22, '#e9bd83'],
    [330, 820, 300, 16, '#8a9474'],
    [980, 1010, 300, 15, '#f3d09a'],
  ],
  h1: ['#9a6a4d', '#7f5341'],
  h2: ['#70503f', '#5d4035'],
  pt: '#4a3323',
  pl: '#3f5a3c',
  pd: '#2c4531',
  g1: '#c08a55',
  g2: '#a06e43',
  g3: '#7c5233',
  g4: '#57391f',
  in: '#2a170c',
  inb: ['#3c2213', '#6a4125'],
  tr: ['#3b2212', '#8a5a33', '#d9a263'],
  trl: ['#3b2212', '#8a5a33', '#d9a263'],
  pick: -1,
  lit: -0.8,
  b: ['#8a5a37', '#c98f58'],
  r: ['#5b4424', '#9a7a41'],
  ntr: ['#1d1510', '#4a3322', '#9b6a3e'],
  npl: '#24402f',
  npd: '#16291f',
  nx: 600,
  ny: 540,
};
const DAWN = {
  sky: ['#0b1424', '#101d35', '#182a48', '#27405d', '#4a5c6e', '#8c7f78', '#cfa57c'],
  y0: 200,
  clouds: [
    [820, 1040, 360, 14, '#b0917d'],
    [260, 985, 300, 12, '#5d6a78'],
  ],
  h1: ['#3a4458', '#2d3649'],
  h2: ['#28324a', '#20293d'],
  pt: '#141a24',
  pl: '#22394a',
  pd: '#182838',
  g1: '#4d4f5a',
  g2: '#3c3e4a',
  g3: '#2b2e3b',
  g4: '#1b1f2b',
  in: '#0f1118',
  inb: ['#1c1f2a', '#39343a'],
  tr: ['#14161f', '#3a3a45', '#6e6263'],
  trl: ['#33241c', '#96683f', '#e6bd84'],
  pick: 2,
  lit: 0.5,
  b: ['#33353f', '#5b5557'],
  r: ['#20242c', '#494545'],
  ntr: ['#080c14', '#19202c', '#3f4550'],
  npl: '#122232',
  npd: '#0b1521',
  nx: 600,
  ny: 540,
};

function roofLayer(w, y1, c0, c1, seed, beamC) {
  return layer(w, y1 + 90, (x) => {
    const r = rng(seed);
    x.fillStyle = mix(c0, '#000000', 0.4);
    x.fillRect(0, 0, w, y1);
    for (let y = -20; y < y1; y += 34)
      for (let a = -60; a < w + 40; a += 30 + r() * 26) {
        const l = 130 + r() * 90,
          s = (r() - 0.5) * 0.5;
        piece(
          x,
          [
            [a, y],
            [a + 17, y - 4],
            [a + 17 + l * s * 0.3, y + 66],
            [a + 6 + l * s * 0.3, y + 72],
          ],
          mix(c0, c1, r() * (0.3 + (0.7 * y) / y1)),
          { g: 1.5 + s, e: 0.06, j: 0.3 },
        );
      }
    [
      [y1 * 0.38, 30],
      [y1 * 0.7, 44],
      [y1 - 16, 62],
    ].forEach(([y, h], i) => {
      piece(
        x,
        jag(
          [
            [-20, y],
            [w * 0.33, y - 6],
            [w * 0.7, y + 5],
            [w + 20, y - 3],
            [w + 20, y + h - 4],
            [w * 0.6, y + h + 3],
            [w * 0.3, y + h - 3],
            [-20, y + h],
          ],
          r,
          5,
        ),
        mix(beamC[0], beamC[1], i * 0.45),
        { g: 0, sh: 20, k: 1 },
      );
    });
  });
}
function floorL(w, y0, c, seed) {
  return layer(w, H, (x) => {
    const r = rng(seed);
    let y = y0,
      h = 26,
      i = 0;
    while (y < H) {
      const s = (r() - 0.5) * 16;
      piece(
        x,
        [
          [-20, y],
          [w * 0.5, y + s],
          [w + 20, y - s * 0.5],
          [w + 20, H],
          [-20, H],
        ],
        mix(c[0], c[1], cl(0.75 - i * 0.11 + (r() - 0.5) * 0.12)),
        { g: (r() - 0.5) * 0.08, e: 0.06, j: 0.12 },
      );
      y += h;
      h *= 1.32;
      i++;
    }
    for (let k = 0; k < 150; k++) {
      const b = y0 + 14 + Math.pow(r(), 1.3) * (H - y0),
        s = 2 + ((b - y0) / 60) * (0.4 + r()),
        a = r() * w;
      piece(
        x,
        jag(
          [
            [a - s, b],
            [a - s * 0.4, b - s * 0.6],
            [a + s * 0.6, b - s * 0.5],
            [a + s, b],
            [a, b + s * 0.4],
          ],
          r,
          s * 0.4,
        ),
        mix(c[0], c[1], r() * 0.9),
        { j: 0.3, e: 0.12 },
      );
    }
  });
}

function minbar(x0, yb, w, h, dx, dy, dep, C) {
  const P = [];
  for (let i = 0; i < 3; i++) {
    const a = x0 + i * w,
      b = x0 + 3 * w + 20,
      y1 = yb - i * h,
      y0 = y1 - h;

    P.push({
      p: [
        [a, y0],
        [b, y0],
        [b, y1],
        [a, y1],
      ],
      c: C[1],
      g: 0,
      det: (x) => {
        x.strokeStyle = 'rgba(25,10,2,.5)';
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(a, y0 + h * 0.52);
        x.lineTo(b, y0 + h * 0.5);
        x.stroke();
        x.fillStyle = 'rgba(30,12,4,.65)';
        for (const e of [a + 16, b - 16])
          for (const f of [0.25, 0.76]) {
            x.beginPath();
            x.arc(e, y0 + h * f, 4.5, 0, 7);
            x.fill();
          }
      },
    });
    P.push({
      p: [
        [a, y0],
        [a, y1],
        [a - dx, y1 - dy],
        [a - dx, y0 - dy],
      ],
      c: C[2],
      g: -0.4,
    });
    P.push({
      p: [
        [a - 12, y0 - 4],
        [b + 8, y0 - 4],
        [b + 8 - dx, y0 - dy - 4],
        [a - 12 - dx, y0 - dy - 4],
      ],
      c: C[3],
      g: 0,
      det: (x) => {
        x.strokeStyle = 'rgba(60,30,8,.45)';
        x.lineWidth = 2.5;
        for (const f of [0.35, 0.68]) {
          x.beginPath();
          x.moveTo(a - 12 - dx * f, y0 - 4 - dy * f);
          x.lineTo(b + 8 - dx * f, y0 - 4 - dy * f);
          x.stroke();
        }
      },
    });
    P.push({
      p: [
        [a - 12, y0 - 4],
        [b + 8, y0 - 4],
        [b + 8, y0 + 10],
        [a - 12, y0 + 10],
      ],
      c: C[4],
      g: 0,
    });
  }
  return P;
}
const drawP = (x, q, seed) => {
  PS = seed;
  piece(x, q.p, q.c, { g: q.g, k: 1, e: 0.2, over: q.det });
};
const MC = ['', '#a4683a', '#7d4a27', '#dba564', '#c08347'];

const LAYERS = {
  dusk: () => outside(DUSK),
  workshop() {
    const WW = 2150;
    const sky = layer(1500, H, (x) => {
      x.fillStyle = '#10282c';
      x.fillRect(0, 0, 1500, H);
      ['#14343a', '#1d474a', '#35605a', '#6f8060', '#b39a63'].forEach((c, i) => {
        const y = [330, 560, 740, 860, 950][i];
        piece(
          x,
          (q) => {
            q.moveTo(-20, y);
            q.bezierCurveTo(500, y - 30, 900, y + 34, 1520, y - 10);
            q.lineTo(1520, H);
            q.lineTo(-20, H);
          },
          c,
          { g: 0.02, j: 0.1, e: 0.06, k: 0.6 },
        );
      });
    });
    const palms = layer(1700, H, (x) => {
      [
        [180, 930, 230],
        [520, 985, 170],
        [1120, 900, 250],
        [1420, 965, 190],
      ].forEach(([a, b, R], i) => {
        piece(
          x,
          [
            [a - 12, b],
            [a + 12, b],
            [a + 15, 1300],
            [a - 15, 1300],
          ],
          '#33291b',
          { e: 0 },
        );
        crown(x, a, b, R, '#2f5138', '#1f3a2b', 200 + i * 20);
      });
    });
    const wall = layer(WW, H, (x) => {
      const r = rng(2);
      bricks(x, 0, 1010, WW, 1330, 44, '#6b4024', '#cf9356', {
        seed: 23,
        light: (a, y) => 0.42 + 0.3 * Math.sin(a / 330 + 1) - (y - 1010) / 1600,
      });
      for (let a = -20; a < WW; a += 62 + r() * 50)
        piece(
          x,
          jag(
            [
              [a, 1012],
              [a + 6, 994 - r() * 9],
              [a + 80, 992 - r() * 9],
              [a + 96, 1014],
              [a + 90, 1024],
              [a + 4, 1026],
            ],
            r,
            6,
          ),
          mix('#b77f49', '#e3ab6a', r()),
          { g: 0, sh: 8 },
        );
    });
    const fl = floorL(WW, 1322, ['#6f4527', '#d39a5d'], 16);
    const props = layer(WW, H, (x) => {
      const r = rng(12);

      [
        [1830, 980, 46],
        [1893, 1020, 38],
        [1950, 960, 52],
        [2020, 1035, 40],
      ].forEach(([a, y, w], i) =>
        piece(
          x,
          [
            [a, y],
            [a + w, y - 6],
            [a + w - 26, 1420],
            [a - 30, 1424],
          ],
          mix('#9a6233', '#dba663', r()),
          {
            g: 1.5,
            sh: 26,
            k: 1,
            over: (q) => {
              q.strokeStyle = 'rgba(50,22,6,.4)';
              q.lineWidth = 2;
              for (const f of [0.35, 0.7]) {
                q.beginPath();
                q.moveTo(a + w * f, y);
                q.lineTo(a - 28 + w * f, 1420);
                q.stroke();
              }
            },
          },
        ),
      );

      piece(
        x,
        [
          [1050, 1480],
          [1770, 1462],
          [1900, 1660],
          [1010, 1690],
        ],
        '#8c6b3a',
        {
          g: 0,
          sh: 14,
          over: (q) => {
            for (let i = 0; i < 76; i++)
              for (let j = 0; j < 27; j++) {
                q.fillStyle = (i + j) % 2 ? 'rgba(244,214,146,.13)' : 'rgba(40,20,4,.13)';
                q.fillRect(1000 + i * 12, 1455 + j * 9, (i + j) % 2 ? 14 : 11, (i + j) % 2 ? 6 : 8.4);
              }
            for (const j of [2, 5, 19, 22]) {
              q.fillStyle = 'rgba(70,24,14,.3)';
              q.fillRect(1000, 1455 + j * 9, 920, 6);
            }
          },
        },
      );

      piece(
        x,
        [
          [1165, 1500],
          [1215, 1494],
          [1222, 1590],
          [1160, 1594],
        ],
        '#5e381c',
        { g: 1.5, sh: 18 },
      );
      piece(
        x,
        [
          [1560, 1488],
          [1612, 1484],
          [1622, 1578],
          [1556, 1584],
        ],
        '#5e381c',
        { g: 1.5, sh: 18 },
      );
      piece(
        x,
        (q) => {
          q.moveTo(1090, 1428);
          q.lineTo(1690, 1408);
          q.quadraticCurveTo(1722, 1452, 1692, 1500);
          q.lineTo(1092, 1522);
          q.quadraticCurveTo(1064, 1474, 1090, 1428);
        },
        '#8a5529',
        { g: -0.03, sh: 26, k: 1 },
      );
      piece(
        x,
        [
          [1096, 1430],
          [1686, 1410],
          [1698, 1444],
          [1088, 1466],
        ],
        '#e2ad69',
        { g: -0.03, k: 1 },
      );
      piece(x, (q) => q.ellipse(1091, 1475, 20, 47, -0.03, 0, 7), '#d59a57', {
        g: 0,
        over: (q) => {
          q.strokeStyle = 'rgba(70,34,10,.5)';
          q.lineWidth = 2;
          for (const k of [0.3, 0.55, 0.8]) {
            q.beginPath();
            q.ellipse(1091, 1475, 20 * k, 47 * k, 0, 0, 7);
            q.stroke();
          }
        },
      });

      piece(
        x,
        (q) => {
          q.moveTo(1330, 1405);
          q.quadraticCurveTo(1430, 1320, 1580, 1262);
          q.lineTo(1592, 1284);
          q.quadraticCurveTo(1444, 1346, 1350, 1424);
        },
        '#c48a4a',
        { g: -0.5, sh: 14 },
      );
      piece(
        x,
        [
          [1290, 1352],
          [1322, 1338],
          [1382, 1392],
          [1352, 1424],
          [1316, 1428],
          [1284, 1440],
          [1306, 1396],
        ],
        '#5d6468',
        { g: 0.8, sh: 14, e: 0.45 },
      );
      piece(
        x,
        [
          [1284, 1440],
          [1306, 1396],
          [1318, 1404],
          [1316, 1428],
        ],
        '#a9b2b2',
        { e: 0.5 },
      );

      piece(
        x,
        [
          [1250, 1622],
          [1640, 1596],
          [1642, 1612],
          ...Array.from({ length: 50 }, (_, i) => [
            1640 - i * 7.7,
            1634 - (1640 - (1640 - i * 7.7)) * -0.0667 * 1 + (i % 2 ? 8 : 0) + i * 7.7 * 0.0,
          ]),
          [1252, 1650],
        ],
        '#87908f',
        { g: -0.06, sh: 8, e: 0.4 },
      );
      piece(
        x,
        (q) => {
          q.moveTo(1634, 1590);
          q.quadraticCurveTo(1690, 1566, 1738, 1586);
          q.quadraticCurveTo(1752, 1622, 1722, 1640);
          q.quadraticCurveTo(1690, 1626, 1640, 1640);
        },
        '#7a4a24',
        { g: 0, sh: 8 },
      );

      for (let i = 0; i < 46; i++) {
        const a = 1060 + r() * 780,
          b = 1540 + r() * 170,
          s = 11 + r() * 15;
        x.save();
        x.translate(a, b);
        x.rotate(r() * 6);
        x.strokeStyle = mix('#d9a35f', '#f5d6a0', r());
        x.lineWidth = 5 + r() * 3;
        x.lineCap = 'round';
        x.shadowColor = 'rgba(30,12,0,.5)';
        x.shadowBlur = 6;
        x.shadowOffsetY = 3;
        x.beginPath();
        x.arc(0, 0, s * 0.6, 0, 3.6 + r() * 1.6);
        x.stroke();
        x.beginPath();
        x.arc(0, 0, s * 0.26, 0, 3);
        x.stroke();
        x.restore();
      }
    });

    const steps = minbar(330, 1590, 150, 104, 104, 54, 0, MC).map((q, i) => {
      const xs = q.p.map((p) => p[0]),
        ys = q.p.map((p) => p[1]),
        a = Math.min(...xs) - 6,
        b = Math.min(...ys) - 6;
      return upon(a, b, Math.max(...xs) - a + 6, Math.max(...ys) - b + 6, (x) => {
        x.translate(-a, -b);
        drawP(x, q, 700 + i);
      });
    });
    const shadow = upon(170, 1400, 1100, 300, (x) => {
      x.filter = 'blur(14px)';
      x.fillStyle = 'rgba(30,12,2,.75)';
      x.beginPath();
      x.moveTo(60, 110);
      x.lineTo(720, 150);
      x.lineTo(860, 210);
      x.lineTo(170, 215);
      x.fill();
    });
    return { sky, palms, wall, floor: fl, props, shadow, ...Object.fromEntries(steps.map((each, i) => [`step${i}`, each])) };
  },
  friday() {
    const bl = (k) => (a, y) =>
      k
        ? cl(0.2 + 0.7 * Math.exp(-Math.pow((a - 330 - (y - 900) * -0.25) / 330, 2)))
        : cl(0.2 + 0.62 * Math.exp(-Math.pow((a - 900 - (y - 900) * -0.25) / 330, 2)));
    const wallA = layer(1300, H, (x) => bricks(x, 0, 620, 1300, 1330, 52, '#38241a', '#9c6a41', { seed: 33, light: bl(0) })),
      wallB = layer(1300, H, (x) => bricks(x, 0, 620, 1300, 1330, 52, '#38241a', '#b97d49', { seed: 33, light: bl(1) }));
    const fl = floorL(1300, 1322, ['#46301f', '#b27d4c'], 26),
      roof = roofLayer(1300, 690, '#17110d', '#402d1c', 17, ['#20140d', '#5c3b23']);
    const back = layer(1300, H, (x) => {
      [
        [560, 1352],
        [1210, 1360],
      ].forEach(([a, b], i) => trunk(x, a, 680, b, 74, ['#1f140e', '#553722', '#8d6038'], { seed: 71 + i, n: 4, rh: 0.28, sh: 18 }));
    });
    const mk = (R, l) =>
      layer(1300, H, (x) => {
        x.save();
        x.filter = 'blur(13px)';
        x.fillStyle = 'rgba(12,5,2,.7)';
        x.beginPath();
        x.ellipse(880, 1640, 235, 30, 0, 0, 7);
        x.fill();
        x.restore();
        trunk(x, 850, 640, 1640, 300, R, { seed: 88, n: 5, sh: 44, lit: l });
        const r = rng(4);
        for (let i = 0; i < 26; i++) {
          const a = 690 + r() * 330,
            s = 8 + r() * 16;
          piece(
            x,
            jag(
              [
                [a - s, 1650],
                [a - s * 0.5, 1650 - s * 0.7],
                [a + s * 0.6, 1650 - s * 0.6],
                [a + s, 1650],
              ],
              r,
              4,
            ),
            mix('#8a5f3a', '#4a3120', r()),
            { j: 0.3 },
          );
        }
      });
    const tA = mk(['#2a1609', '#8a5427', '#eeb066'], 0.3),
      tB = mk(['#1a1310', '#4b3529', '#84644c'], -0.6);
    const mb = layer(1300, H, (x) => {
      x.save();
      x.filter = 'blur(12px)';
      x.fillStyle = 'rgba(15,6,2,.6)';
      x.fillRect(0, 1590, 540, 40);
      x.restore();
      x.save();
      x.translate(560, 0);
      x.scale(-1, 1);
      minbar(0, 1610, 215, 140, 120, 66, 0, MC).forEach((q, i) => drawP(x, q, 800 + i));
      x.restore();
    });

    return { noon: soft(wallA), later: soft(wallB), floor: soft(fl), back, minbar: mb, unlit: tB, lit: tA, roof: soft(roof) };
  },
  trunk() {
    const wall = layer(1300, H, (x) =>
        bricks(x, 0, 300, 1300, H, 86, '#1b2027', '#454a50', { seed: 43, light: (a) => 0.25 + 0.35 * cl(a / 1300) }),
      ),
      wallW = layer(1300, H, (x) =>
        bricks(x, 0, 300, 1300, H, 86, '#3a2114', '#a0683c', { seed: 43, light: (a) => 0.75 - 0.5 * cl(a / 1300) }),
      );
    const mk = (R, l) => layer(1300, H, (x) => trunk(x, 650, 360, 2000, 560, R, { seed: 88, n: 5, sh: 70, lit: l, flare: 0.05 }));
    const cold = mk(['#11151b', '#3f4650', '#8b8f92'], 0.55),
      warm = mk(['#241208', '#8d5629', '#f4bd74'], -0.62);
    const roof = roofLayer(1300, 640, '#0f1114', '#2b2c2e', 27, ['#14161a', '#3a3a3c']);

    return { wall: soft(wall), warmWall: soft(wallW), cold, warm, roof: soft(roof) };
  },
  dawn: () => outside(DAWN),
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.jidh);
