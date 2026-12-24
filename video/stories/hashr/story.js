const STORY = {
  title: ['على جبل'],
  sub: 'سورة الحشر، الآية ٢١',
  ref: 'سورة الحشر، الآية ٢١',
  meaningsFrom: 'المعنى من «المفردات في غريب القرآن» للراغب',
  hold: 1.6,
  fps: 15,
  shade: '14,14,44',
  colors: { ink: '#fff3da', gold: '#f3c27a' },
  pages: { 0: { d: 14, s: 74, f: 'Hf' }, 1: { d: 9, s: 74, f: 'Hf' } },
  shots: [
    { n: 'near', shade: 0.8 },
    { n: 'far', from: [1, -0.6], fade: 1.8, shade: 0.8 },
  ],
};
const TONES = { night: '#1b1f55', dusk: '#6a3560', ember: '#b4552f', sand: '#c98a4b', dark: '#231634' };
const band = (y, amp, sd, bottom) => {
  const r = rng(sd),
    k = r() * 9,
    P = [];
  for (let x = -40; x <= W + 40; x += 60) P.push([x, y + Math.sin(x * 0.004 + k) * amp + (r() - 0.5) * amp * 0.5]);
  return [...P, [W + 40, bottom], [-40, bottom]];
};
const cloth = (paint, sd) => {
  const x = cv(W, H);
  paint(x);
  x.drawImage(crackle(sd), 0, 0);
  return x.c;
};
const sky = (x) => {
  dye(
    x,
    [
      [0, 0],
      [W, 0],
      [W, 1500],
      [0, 1500],
    ],
    TONES.night,
    '#4a2c62',
    2,
  );
  [
    [980, 26, '#5a3164', '#7a3b5c'],
    [1130, 22, '#8d4550', '#a9523f'],
    [1290, 18, '#c06a3c', '#d68d4a'],
  ].forEach(([y, a, c, d], i) => {
    const P = band(y, a, 11 + i, 1700);
    dye(x, P, c, d, 20 + i);
    waxLine(x, P.slice(0, -2), 5, 30 + i);
  });
};
const plain = (x, y) =>
  [
    [y, 14, '#8a4a34', '#6d3534'],
    [y + 130, 18, '#5a2c36', '#43223a'],
    [y + 270, 16, '#35193a', '#1d1233'],
  ].forEach(([v, a, c, d], i) => {
    const P = band(v, a, 41 + i, H + 40);
    dye(x, P, c, d, 50 + i);
    waxLine(x, P.slice(0, -2), 5, 60 + i);
  });
const PEAK = [
  [-60, 1600],
  [0, 1452],
  [44, 1470],
  [92, 1352],
  [128, 1364],
  [176, 1236],
  [204, 1168],
  [238, 1196],
  [270, 1130],
  [306, 1158],
  [350, 1176],
  [392, 1052],
  [424, 1068],
  [462, 950],
  [500, 968],
  [532, 862],
  [560, 826],
  [588, 838],
  [612, 900],
  [646, 884],
  [676, 972],
  [724, 1010],
  [744, 1108],
  [790, 1090],
  [826, 1124],
  [856, 1232],
  [906, 1254],
  [930, 1352],
  [986, 1376],
  [1020, 1474],
  [1080, 1498],
  [1140, 1600],
];
const mountain1 = () => {
  const x = cv(W, H),
    r = rng(8),
    base = 1640,
    body = [...PEAK, [1140, base], [-60, base]];
  dye(x, body, '#a35a45', '#5b2b45', 5);
  x.save();
  trace(x, body);
  x.clip();
  const folds = [];
  PEAK.slice(1, -1).forEach(([a, b], i) => {
    if (i % 2) return;
    const L = [[a, b]];
    let u = a,
      v = b;
    while (v < base) {
      u += (a - 560) * 0.05 + (r() - 0.5) * 84;
      v += 34 + r() * 56;
      if (L.length > 4 + r() * 9) break;
      L.push([u, v]);
    }
    folds.push(L);
  });
  folds.forEach((L, i) => {
    const w = 46 + r() * 44,
      lit = i % 2 === 0;
    dye(
      x,
      [...L, ...L.map(([a, b], k) => [a + (lit ? w : -w) * Math.min(1, 0.25 + k * 0.22), b + 18]).reverse()],
      lit ? '#d98a55' : '#3b1f45',
      lit ? '#8f4a44' : '#2a163a',
      70 + i,
    );
  });
  folds.forEach((L, i) => waxLine(x, L, 3.4, 90 + i, false, '#e6cfa6'));
  for (let i = 0; i < 26; i++) {
    const a = 120 + r() * 840,
      b = 1180 + r() * 420;
    waxLine(
      x,
      [
        [a, b],
        [a + 30 + r() * 50, b + (r() - 0.4) * 34],
      ],
      2.4,
      120 + i,
      false,
      '#d9bd92',
    );
  }
  x.globalCompositeOperation = 'source-atop';
  x.drawImage(crackle(9, 210), 0, 0);
  x.restore();
  waxLine(x, PEAK, 6.5, 7);
  return x.c;
};
const jagged = (L, sd) => {
  const r = rng(sd * 31);
  return L.flatMap((p, i) => {
    if (!i) return [p];
    const q = L[i - 1];
    return [1, 2, 3].map((k) => (k === 3 ? p : [lerp(q[0], p[0], k / 3) + (r() - 0.5) * 26, lerp(q[1], p[1], k / 3) + (r() - 0.5) * 14]));
  });
};
const SPLITS = [
  [
    [270, 1090],
    [318, 1110],
    [274, 1196],
    [312, 1300],
    [262, 1400],
    [296, 1500],
    [250, 1660],
  ],
  [
    [566, 800],
    [530, 900],
    [566, 985],
    [506, 1090],
    [548, 1190],
    [486, 1300],
    [534, 1420],
    [476, 1530],
    [512, 1660],
  ],
  [
    [790, 1070],
    [730, 1090],
    [786, 1180],
    [742, 1290],
    [802, 1390],
    [764, 1500],
    [820, 1660],
  ],
].map(jagged);
const BRANCHES = [
  [
    [530, 900],
    [450, 960],
    [436, 1050],
    [380, 1110],
  ],
  [
    [506, 1090],
    [600, 1150],
    [640, 1240],
    [700, 1270],
  ],
  [
    [486, 1300],
    [410, 1350],
    [390, 1440],
    [340, 1480],
  ],
  [
    [534, 1420],
    [610, 1450],
    [640, 1540],
  ],
  [
    [318, 1110],
    [380, 1190],
    [370, 1270],
  ],
  [
    [742, 1290],
    [670, 1340],
    [664, 1430],
  ],
  [
    [786, 1180],
    [850, 1240],
    [880, 1330],
  ],
].map((L, i) => jagged(L, i + 9));
const fissure = (x, L, k, width) => {
  if (k <= 0) return;
  const n = (L.length - 1) * k,
    left = [],
    right = [];
  for (let i = 0; i <= Math.ceil(n); i++) {
    const j = Math.min(i, L.length - 1),
      u = i > n ? n - (i - 1) : 1,
      p = i ? [lerp(L[j - 1][0], L[j][0], u), lerp(L[j - 1][1], L[j][1], u)] : L[0],
      w = width * cl((n - Math.min(i, n)) / 5) * (0.65 + 0.35 * Math.sin(i * 1.7)) + 0.6;
    left.push([p[0] - w, p[1]]);
    right.unshift([p[0] + w, p[1]]);
  }
  x.fillStyle = '#0d0a24';
  trace(x, [...left, ...right]);
  x.fill();
};
const SCENES = {
  near() {
    const back = cloth(sky, 3),
      M = mountain1(),
      front = cv(W, H);
    plain(front, 1560);
    front.globalCompositeOperation = 'source-atop';
    front.drawImage(crackle(5), 0, 0);
    const edges = [
      [
        [-200, 600],
        [-200, 1700],
      ],
      ...SPLITS.map((L) => [[L[0][0], 600], ...L, [L.at(-1)[0], 1700]]),
      [
        [1300, 600],
        [1300, 1700],
      ],
    ];
    const pieces = edges.slice(1).map((L, i) => {
      const x = cv(W, H);
      trace(x, [...edges[i], ...[...L].reverse()]);
      x.clip();
      x.drawImage(M, 0, 0);
      return x.c;
    });
    return (x, t) => {
      const s = STORY.P[0].a,
        bow = ease((t - s - 4.5) / 6.5),
        open = SPLITS.map((_, i) => ease((t - s - 7.5 - [1.4, 0, 2.2][i]) / 5.5)),
        apart = ease((t - s - 10) / 7);
      x.drawImage(back, 0, 0);
      x.save();
      x.translate(540, 1640);
      x.transform(1 + bow * 0.025, 0, bow * 0.035, 1 - bow * 0.085, 0, 0);
      x.translate(-540, -1640);
      trace(x, [...PEAK.map(([a, b]) => [a, b + 14]), [1140, 1640], [-60, 1640]]);
      x.fillStyle = '#0d0a24';
      if (apart > 0) x.fill();
      pieces.forEach((p, i) => {
        const side = [-1.5, -0.6, 0.6, 1.5][i];
        x.save();
        x.translate([150, 420, 640, 930][i], 1640);
        x.rotate(side * apart * 0.011);
        x.translate(-[150, 420, 640, 930][i], -1640);
        x.drawImage(p, side * apart * 9, [16, 5, 9, 20][i] * apart);
        x.restore();
      });
      trace(x, [...PEAK, [1140, 1640], [-60, 1640]]);
      x.clip();
      SPLITS.forEach((L, i) => fissure(x, L, open[i], 7 + apart * 8));
      BRANCHES.forEach((L, i) => fissure(x, L, ease((t - s - 9.5 - i * 0.55) / 3.2), 4.5));
      x.restore();
      x.drawImage(front.c, 0, 0);
    };
  },
  far() {
    const back = cloth((x) => {
      sky(x);
      const M = mountain1();
      x.drawImage(M, 0, 760, W, 900, 250, 1130, 560, 467);
      plain(x, 1560);
      const road = [
        [470, 1590],
        [520, 1590],
        [600, 1700],
        [560, 1800],
        [760, H + 30],
        [380, H + 30],
        [410, 1800],
        [500, 1700],
      ];
      dye(x, road, '#d6a066', '#a8683f', 88);
      waxLine(x, road, 4.5, 89);
    }, 6);
    return (x, t, d) => {
      const k = 1.09 - 0.09 * ease(t / d);
      x.translate(540, 1400);
      x.scale(k, k);
      x.translate(-540, -1400);
      x.drawImage(back, 0, 0);
    };
  },
};
