const { seed, R, rr, L, fbm, ramp, field, stepped, pen, poly, oval, ink, inside, hatch, dabs, glow, TALL } = manhwa;

function camp(x) {
  const K = '#140c1a',
    HY = 440;
  manhwa.air(HY + 60, ramp([[0, '#1d2148'], [0.3, '#463c74'], [0.55, '#a1587c'], [0.78, '#ec9a72'], [1, '#ffe2a4']]), { s: 73, from: 0.02, to: 1, cloud: 0.5, sun: [430, 0.24], across: 380, tall: 70 });
  manhwa.ridge(HY + 4, 130, 27, '#6d4a78', '#4b3462', HY + 90, 300);
  manhwa.ridge(HY + 40, 90, 58, '#3d2a52', '#251a3c', HY + 110, 240);
  const mid = (k) => 480 + 170 * Math.sin(k * 3 + 2.6) * (0.2 + k) + 40 * k,
    half = (k) => 4 + 110 * Math.pow(k, 1.4);
  const sand = ramp([[0, '#1d1430'], [0.3, '#4a2f54'], [0.55, '#8e5566'], [0.8, '#d98f70'], [1, '#ffd79a']]);
  const at = manhwa.land({ from: HY + 40, mid, half, left: sand, right: sand, bed: ramp([[0, '#8e5566'], [0.5, '#e8a878'], [1, '#ffe2a4']]), s: 31, dim: 0.34 });
  const tents = [];
  seed(18);
  for (let r = 0; r < 9; r++) {
    const k = Math.pow((r + 0.6) / 9, 1.35),
      w = 60 + k * 420;
    for (const s of [-1, 1])
      for (let gap = half(k) + w * 0.12; gap < 640; gap += w * rr(1.06, 1.3)) {
        const a = mid(k) + s * gap - (s < 0 ? w : 0);
        if (a < W + 10 && a + w > -10) tents.push([a, at(k) + rr(-8, 8), w, w * rr(0.36, 0.46), k]);
      }
  }
  tents.forEach(([a, y, w, h, k], i) => {
    const warm = i % 3 === 1;
    poly([[a + w * 0.02, y], [a + w, y], [a + w * 1.28, y + h * 0.16], [a + w * 0.3, y + h * 0.18]], '#1d1430');
    manhwa.tent(a, y, w, h, 40 + i, { cloth: ['#3a2440', '#5a3448', '#2c1d3a'][i % 3], lit: '#d98f70', dark: '#1d1430', line: K, inner: warm ? '#ffb45e' : K, rim: '#ffd79a' });
    if (warm) glow(a + w * 0.5, y - h * 0.2, w * 0.7, '255,176,90', 0.45);
    if (k > 0.25 && i % 4 === 0) manhwa.spear(a + w * 1.02, y + 6, a + w * 1.05, y - h * 1.5, 2 + k * 4, [K, '#d98f70', '#ffe2a4']);
  });
  glow(430, HY - 10, 520, '255,214,150', 0.36);
}

function city(x) {
  const K = '#0c1210',
    HY = 640;
  manhwa.air(HY, ramp([[0, '#0e1a18'], [0.3, '#2a3d32'], [0.55, '#5f6d42'], [0.78, '#a89b52'], [1, '#e6d488']]), { s: 87, from: 0, to: 0.92, cloud: 0.7, sun: [560, 0.3], across: 330, tall: 80 });
  manhwa.ridge(560, 120, 44, '#46543c', '#2a3a2e', 720, 300);
  const stone = { dark: '#16201a', mid: '#2b382a', lit: '#8a8646', line: K, shine: '#e6d488', side: 1 };
  manhwa.wall({ x0: 320, x1: 800, y: 580, h: 92, n: 7, ...stone, mid: '#3a4834' }, 14);
  seed(5);
  for (const [a, y, w, h] of [[380, 520, 110, 90], [520, 500, 150, 120], [690, 530, 90, 80]]) {
    poly([[a, y + 60], [a, y - h * 0.4], [a + w, y - h * 0.4], [a + w, y + 60]], '#36442f');
    hatch([[a, y + 60], [a, y - h * 0.4], [a + w, y - h * 0.4], [a + w, y + 60]], 1.5, 12, 40, 3, K, 0.7, 0.5);
    ink([[a, y + 60], [a, y - h * 0.4], [a + w, y - h * 0.4], [a + w, y + 60]], 4, K);
  }
  manhwa.wall({ x0: 150, x1: 950, y: 690, h: 128, n: 7, ...stone }, 21);
  const gate = [[508, 692], [508, 600], [520, 574], [548, 560], [576, 574], [588, 600], [588, 692]];
  poly(gate, K);
  ink(gate, 6, '#8a8646');
  const soil = ramp([[0, '#0c1210'], [0.3, '#2b3424'], [0.55, '#5c5a32'], [0.8, '#a89b52'], [1, '#e6d488']]);
  const at = manhwa.land({ from: HY + 40, mid: (k) => 548 + 60 * Math.sin(k * 4) * k, half: (k) => 38 + 170 * Math.pow(k, 1.3), left: soil, right: soil, bed: ramp([[0, '#3a3c26'], [0.5, '#8a8646'], [1, '#d8c878']]), s: 27, dim: 0.42 });
  seed(33);
  for (let i = 0; i < 16; i++) {
    const y = 470 + i * 18,
      a = rr(-200, 700);
    x.globalAlpha = 0.16;
    const p = manhwa.curve([[a, y], [a + 160, y - 26], [a + 380, y - 8], [a + 600, y - 24], [a + 780, y], [a + 500, y + 22], [a + 240, y + 26], [a, y]], 8);
    poly(p, i % 2 ? '#a89b52' : '#5f6d42');
    x.globalAlpha = 1;
  }
  manhwa.stones(34, (t) => { const k = Math.pow(t, 0.8), s = R() < 0.5 ? -1 : 1; return [548 + s * (80 + 180 * k + rr(0, 420)), at(k), k]; }, (k) => 8 + k * 50, ['#1a2018', '#a89b52', K]);
  const bare = (a, y, h, s) => {
    seed(s);
    const limb = (u, v, turn, l, w) => {
      const b = [u + Math.cos(turn) * l, v + Math.sin(turn) * l];
      poly([[u - w * 0.5, v], [b[0] - w * 0.28, b[1]], [b[0] + w * 0.28, b[1]], [u + w * 0.5, v]], K);
      if (l > h * 0.07) for (const q of [-1, 1]) limb(...b, turn + q * rr(0.25, 0.6), l * rr(0.62, 0.8), w * 0.62);
    };
    limb(a, y, -1.62, h * 0.34, h * 0.07);
  };
  bare(170, at(0.52), 520, 9);
  bare(930, at(0.3), 330, 12);
  glow(548, 560, 520, '230,214,130', 0.22);
}

function council(x) {
  const K = '#0c0a14';
  const cloth = ramp([[0, '#0c0a14'], [0.25, '#2c1822'], [0.48, '#6e3226'], [0.7, '#c56a34'], [0.88, '#ffb866'], [1, '#fff0c4']]);
  const near = (a, y) => Math.hypot((a - 540) / 1.25, y - 800) / 640;
  const folds = (a, y) => Math.sin((a - 540) / (34 + (y + 200) / 22) + Math.sin(y / 260) * 0.7);
  field(0, 910, (a, y) => cloth(stepped(cl(0.98 - near(a, y) * 0.85 + folds(a, y) * 0.09 + (fbm(a / 110, y / 160, 6, 5) - 0.5) * 0.26), 7)));
  seed(7);
  for (let i = -13; i < 14; i++) {
    const a = 540 + i * 52;
    pen(540 + i * 30, 60, a + i * 16, 900, 5, i % 3 ? '#4a2020' : K, i * 0.6);
  }
  for (const [y, c] of [[330, '#8d2f22'], [372, '#f0c078'], [404, '#8d2f22']]) {
    const p = manhwa.curve([[-20, y + 60], [270, y + 14], [540, y], [810, y + 14], [W + 20, y + 60]], 10);
    poly([...p, ...p.map(([a, b]) => [a, b + 20]).reverse()], c);
    ink(p, 3, K);
  }
  field(890, TALL, (a, y) => cloth(stepped(cl(0.86 - Math.hypot((a - 540) / 1.6, (y - 1010) * 1.7) / 600 + (fbm(a / 200, y / 18, 22, 4) - 0.5) * 0.4), 7)));
  ink([[-10, 902], [W + 10, 898]], 7, K);
  const pole = (a, w, y0, y1) => {
    poly([[a - w, y1], [a - w * 0.8, y0], [a + w * 0.8, y0], [a + w, y1]], '#2c1822');
    const side = a < 540 ? 1 : -1;
    poly([[a + side * w, y1], [a + side * w * 0.8, y0], [a + side * w * 0.2, y0], [a + side * w * 0.3, y1]], '#ffb866');
    hatch([[a - w, y1], [a - w * 0.8, y0], [a + w * 0.8, y0], [a + w, y1]], 1.55, 12, 90, 3, K, 0.8, 0.5);
    ink([[a - w, y1], [a - w * 0.8, y0]], 6, K);
    ink([[a + w, y1], [a + w * 0.8, y0]], 6, K);
    for (let i = 0; i < 4; i++) pen(a - w * 1.1, y0 + 250 + i * 13, a + w * 1.1, y0 + 244 + i * 13, 8, '#f0c078');
  };
  pole(170, 19, 0, 1000);
  pole(910, 19, 0, 1000);
  const rug = (p, a, b) => {
    const [[x0, y0], [x1], [x2, y2], [x3]] = p;
    poly(p, a);
    inside(p, () => {
      for (let i = 0; i <= 12; i++) pen(L(x0, x1, i / 12), y0 - 4, L(x3, x2, i / 12), y2 + 4, 5, i % 2 ? b : K);
      for (const t of [0.14, 0.86]) pen(L(x0, x3, t), L(y0, y2, t), L(x1, x2, t), L(y0, y2, t), 9, '#fff0c4');
      hatch(p, 0, 15, 70, 3, K, 0.6, 0.5);
    });
    ink([...p, p[0]], 6, K);
  };
  rug([[70, 946], [360, 936], [330, 1110], [-20, 1126]], '#8d2f22', '#f0c078');
  rug([[720, 936], [1010, 946], [1100, 1126], [750, 1110]], '#23406a', '#f0c078');
  rug([[400, 924], [680, 924], [706, 1010], [374, 1010]], '#5c2c3a', '#e08f4c');
  poly([[486, 1116], [598, 1116], [580, 1074], [504, 1074]], K);
  poly([[522, 1074], [562, 1074], [556, 930], [528, 930]], K);
  poly([[528, 1072], [542, 1072], [540, 932], [532, 932]], '#c56a34');
  manhwa.lamp(542, 930, 1.1, [K, '#8d4a2c']);
  manhwa.flame(542, 896, 1, [K, '#e8762c', '#ffc65a', '#fffbe4']);
  manhwa.jar(236, 1130, 66, '#7a3c26', '#ffb866', K);
  glow(542, 830, 520, '255,190,110', 0.5);
}

function saddles(x) {
  const K = '#0e1420',
    HY = 560;
  manhwa.air(HY + 40, ramp([[0, '#1a3350'], [0.3, '#3f6c84'], [0.55, '#93ab9e'], [0.78, '#f2cf94'], [1, '#fff4d2']]), { s: 93, from: 0.05, to: 1, cloud: 0.4, sun: [800, 0.26], across: 420, tall: 60 });
  manhwa.ridge(HY, 110, 36, '#5a7886', '#3c5668', HY + 90, 320);
  manhwa.ridge(HY + 34, 80, 85, '#33485c', '#1e2e42', HY + 100, 260);
  const soil = ramp([[0, '#0e1420'], [0.3, '#2c3a4a'], [0.55, '#6c6a66'], [0.8, '#d8a878'], [1, '#ffe6b4']]);
  field(HY + 40, TALL, (a, y) => soil(stepped(cl(0.42 + a / 3200 + (fbm(a / 220, y / 34, 12, 5) - 0.5) * 0.6), 6)));
  for (let i = 0; i < 5; i++) {
    const a = 40 + i * 210;
    manhwa.tent(a, HY + 74 + (i % 2) * 14, 150, 58, 60 + i, { cloth: '#26364a', lit: '#6c6a66', dark: K, line: K, inner: K, rim: '#ffe6b4' });
  }
  const saddle = (cx, y, k, blanket, s) => {
    const q = (a, b) => [cx + a * k, y + b * k];
    poly([q(-330, 6), q(230, 0), q(120, 60), q(-470, 70)], '#1c2634');
    const pad = [q(-250, 0), q(-236, -110), q(-150, -170), q(0, -186), q(150, -170), q(232, -110), q(250, 0)];
    poly(pad, blanket);
    seed(s);
    inside(pad, () => {
      for (let i = -9; i < 10; i++) pen(...q(i * 22, -200), ...q(i * 28, 10), 7 * k, i % 2 ? '#f2cf94' : K);
      for (const b of [-120, -46]) pen(...q(-260, b + 8), ...q(260, b), 15 * k, '#fff4d2');
      poly([q(-260, 10), q(-250, -190), q(-120, -190), q(-150, 10)], 'rgba(14,20,32,.62)');
      hatch(pad, 1.3, 14, 60, 3, K, 0.7, 0.5);
    });
    ink([...pad, pad[0]], 8 * k, K);
    for (let i = 0; i < 17; i++) pen(...q(-248 + i * 31, -2), ...q(-250 + i * 31, 26), 7 * k, '#f2cf94');
    for (const b of [-104, 96]) {
      const leg = [q(b - 70, -110), q(b - 14, -330), q(b + 14, -330), q(b + 70, -110), q(b + 46, -110), q(b, -280), q(b - 46, -110)];
      poly(leg, '#6a3f2a');
      poly([q(b + 14, -330), q(b + 70, -110), q(b + 46, -110), q(b + 4, -282)], '#f2b878');
      ink([...leg, leg[0]], 6 * k, K);
      poly([q(b - 24, -322), q(b - 20, -364), q(b + 20, -368), q(b + 24, -322)], '#8d5a38');
      ink([q(b - 24, -322), q(b - 20, -364), q(b + 20, -368), q(b + 24, -322), q(b - 24, -322)], 6 * k, K);
    }
    for (const c of [-206, -292]) {
      const bar = [q(-140, c), q(140, c - 8), q(140, c + 14), q(-140, c + 22)];
      poly(bar, '#6a3f2a');
      pen(...q(-136, c + 3), ...q(138, c - 5), 5 * k, '#f2cf94');
      ink([...bar, bar[0]], 5 * k, K);
    }
    for (let i = 0; i < 5; i++) pen(...q(-128, -196 + i * 7), ...q(-84, -206 + i * 7), 6 * k, '#f2cf94');
  };
  const skin = (cx, y, k) => {
    const p = manhwa.curve([[-90, -40], [-70, -120], [0, -150], [70, -128], [110, -60], [80, -4], [-20, 6], [-90, -40]], 6).map(([a, b]) => [cx + a * k, y + b * k]);
    poly(p, '#5a3a30');
    inside(p, () => {
      poly(p.map(([a, b]) => [a - 26 * k, b - 34 * k]), '#8d5a38');
      poly(p.map(([a, b]) => [cx - 24 * k + (a - cx) * 0.5, y - 84 * k + (b - y + 72 * k) * 0.42]), '#d8a878');
      hatch(p, 2.2, 22, 34, 3, K, 0.7, 0.3);
    });
    ink(p.filter((_, i) => i % 3 === 0), 6 * k, K);
    poly([[cx + 60 * k, y - 128 * k], [cx + 96 * k, y - 176 * k], [cx + 116 * k, y - 164 * k], [cx + 96 * k, y - 100 * k]], '#5a3a30');
    for (let i = 0; i < 3; i++) pen(cx + 64 * k, y - (122 + i * 10) * k, cx + 104 * k, y - (108 + i * 14) * k, 7 * k, '#f2cf94');
  };
  saddle(220, 830, 0.55, '#7a3f34', 3);
  saddle(890, 850, 0.62, '#3e6a5a', 4);
  saddle(560, 1090, 1.12, '#a03a2c', 5);
  skin(160, 1130, 1);
  skin(980, 1120, 0.9);
  glow(800, HY - 20, 560, '255,232,180', 0.42);
}

function gate(x) {
  const K = '#10101c';
  const wall = ramp([[0, '#10101c'], [0.26, '#28325a'], [0.5, '#5a6690'], [0.74, '#d6b48c'], [1, '#fff1cc']]);
  const sunny = (a, y) => a + y * 0.42 < 560 + (fbm(a / 40, y / 40, 15, 3) - 0.5) * 34;
  field(0, 990, (a, y) => wall(stepped(cl((sunny(a, y) ? 0.84 : 0.28) + (fbm(a / 140, y / 90, 6, 5) - 0.5) * 0.36), 6)));
  seed(9);
  manhwa.courses(-90, W + 60, 40, 980, 92, 210, (a, y) => (sunny(a, y) ? '#a5815e' : K), 0.2);
  field(970, TALL, (a, y) => wall(stepped(cl((a < 200 - (y - 970) * 0.4 ? 0.82 : 0.36) + (fbm(a / 200, y / 18, 33, 4) - 0.5) * 0.5), 6)));
  ink([[-10, 984], [W + 10, 976]], 8, K);
  const arch = (w, top, y) => {
    const p = [[540 - w, y]];
    for (let i = 0; i <= 24; i++) {
      const t = Math.PI * (1 - i / 24);
      p.push([540 + Math.cos(t) * w, top + w - Math.sin(t) * w]);
    }
    p.push([540 + w, y]);
    return p;
  };
  const outer = arch(338, 150, 984),
    within = arch(272, 220, 990);
  poly(outer, '#3a4470');
  for (let i = 0; i < 13; i++) {
    const t = Math.PI * (1 - i / 12);
    ink([[540 + Math.cos(t) * 272, 492 - Math.sin(t) * 272], [540 + Math.cos(t) * 338, 488 - Math.sin(t) * 338]], 5, K);
  }
  poly([[202, 984], [202, 488], [268, 492], [268, 990]], '#d6b48c');
  hatch([[202, 984], [202, 488], [268, 492], [268, 990]], 1.5, 14, 80, 3, '#a5815e', 0.8, 0.5);
  hatch(outer, 0.3, 18, 60, 3, K, 0.5, 0.4);
  ink(outer, 7, K);
  poly(within, K);
  inside(within, () => {
    for (let i = 0; i < 8; i++) {
      const a = 276 + i * 66 + (i > 3 ? 4 : 0),
        p = [[a, 1000], [a, 200], [a + 62, 200], [a + 62, 1000]];
      poly(p, i < 2 ? '#8d6a4c' : i % 2 ? '#3a2c3a' : '#443344');
      seed(70 + i);
      for (let m = 0; m < 30; m++) {
        const q = a + rr(4, 58),
          y = rr(200, 940);
        pen(q, y, q + rr(-3, 3), y + rr(50, 200), rr(1, 3.4), R() < 0.7 ? '#241c2a' : K, rr(-4, 4));
      }
      ink([...p, p[0]], 4.5, K);
    }
    for (const y of [420, 640, 860]) {
      poly([[268, y], [812, y - 4], [812, y + 44], [268, y + 48]], '#28283e');
      pen(272, y + 4, 808, y, 5, '#8a94b8');
      ink([[268, y], [812, y - 4]], 5, K);
      ink([[268, y + 48], [812, y + 44]], 5, K);
      for (let i = 0; i < 16; i++) {
        oval(292 + i * 33.4, y + 22, 10, 10, K);
        oval(290 + i * 33.4, y + 19, 5, 5, i < 4 ? '#fff1cc' : '#8a94b8');
      }
    }
    poly([[534, 1000], [534, 200], [546, 200], [546, 1000]], K);
  });
  ink(within, 8, K);
  const bar = [[330, 734], [750, 722], [752, 780], [330, 792]];
  poly(bar, '#7a5a48');
  poly([[330, 734], [750, 722], [750, 736], [330, 748]], '#d6b48c');
  hatch(bar, 0, 10, 90, 3, K, 0.8, 0.5);
  ink([...bar, bar[0]], 8, K);
  for (const a of [392, 668]) {
    const p = [[a, 712], [a + 34, 711], [a + 34, 806], [a, 807]];
    poly(p, '#28283e');
    pen(a + 4, 716, a + 4, 802, 5, '#8a94b8');
    ink([...p, p[0]], 6, K);
  }
  glow(130, 420, 560, '255,232,190', 0.26);
}

function homeward(x) {
  const K = '#14131a',
    HY = 470;
  manhwa.air(HY + 60, ramp([[0, '#20607a'], [0.3, '#5a9aa0'], [0.55, '#b9cda8'], [0.78, '#f8dc9a'], [1, '#fff8dc']]), { s: 103, from: 0.05, to: 1.02, cloud: 0.42, sun: [620, 0.22], across: 420, tall: 74 });
  manhwa.ridge(HY + 6, 170, 29, '#7f9f9c', '#5f8286', HY + 90, 320);
  manhwa.ridge(HY + 44, 110, 66, '#8a6a5c', '#5f4648', HY + 110, 260);
  const mid = (k) => 620 - 230 * Math.sin(k * 3.1) * (0.2 + k * 0.7) - 60 * k,
    half = (k) => 5 + 150 * Math.pow(k, 1.45);
  const sand = ramp([[0, '#3a2a34'], [0.3, '#7a5246'], [0.55, '#c08a58'], [0.8, '#efc582'], [1, '#fff0c0']]);
  const at = manhwa.land({ from: HY + 40, mid, half, left: sand, right: sand, bed: ramp([[0, '#c08a58'], [0.5, '#f4d49a'], [1, '#fff8dc']]), s: 91, dim: 0.2 });
  seed(8);
  for (let i = 0; i < 90; i++) {
    const k = Math.pow(R(), 0.7),
      s = R() < 0.5 ? -1 : 1,
      a = mid(k) + s * (half(k) + rr(10, 600) * (0.25 + k)),
      h = 8 + k * 60;
    for (let m = 0; m < 6; m++) pen(a + rr(-4, 4), at(k), a + rr(-h, h) * 0.6, at(k) - h * rr(0.5, 1.1), 1.4 + k * 3, m % 3 ? '#6a7a3e' : '#c8c070');
  }
  manhwa.stones(30, (t) => { const k = Math.pow(t, 0.8), s = R() < 0.5 ? -1 : 1; return [mid(k) + s * (half(k) + rr(0.05, 1) * (80 + 520 * k)), at(k), k]; }, (k) => 6 + k * 44, ['#7a5246', '#fff0c0', K]);
  const leaf = ['#3c5a34', '#6a8a42', '#22341f', '#a9bd5c', '#e8e09a', K];
  manhwa.acacia(420, at(0.05), 60, 5, leaf);
  manhwa.acacia(860, at(0.12), 110, 6, leaf);
  manhwa.acacia(170, at(0.36), 300, 7, leaf);
  glow(620, HY - 10, 560, '255,244,200', 0.5);
}

const LEAVES = ['#1d4429', '#467a34', '#0b1b12', '#9dbb4c', '#c9d56f'];
const STREAM = { mid: (k) => 560 - 110 * Math.sin(k * 4.6) * (0.3 + k * 0.9) - 40 * k, half: (k) => 7 + 120 * Math.pow(k, 1.4) };
function valley(x) {
  const K = '#14120f', HY = 400;
  const sky = ramp([[0, '#3a4f56'], [0.35, '#7d9488'], [0.62, '#cdbf8d'], [0.84, '#f3dfa6'], [1, '#fff8df']]);
  manhwa.air(HY + 60, sky, { s: 12, from: 0.1, to: 0.95, sun: [560, 0.2], across: 300, tall: 70 });
  manhwa.ridge(HY + 10, 150, 31, '#8b9a86', '#66786f', HY + 90);
  manhwa.ridge(HY + 46, 100, 52, '#5d6a5a', '#3b4840', HY + 110);
  const { mid, half } = STREAM;
  const dry = ramp([[0, '#2a1512'], [0.3, '#6a3020'], [0.55, '#ad5c35'], [0.8, '#e0a062'], [1, '#fbe0a8']]);
  const green = ramp([[0, '#0b1b12'], [0.3, '#1d4429'], [0.55, '#467a34'], [0.8, '#9dbb4c'], [1, '#eef0a0']]);
  const bed = ramp([[0, '#2b3a3d'], [0.5, '#7f9a92'], [1, '#fff3cf']]);
  const at = manhwa.land({ from: HY + 40, to: HY + 900, mid, half, left: dry, right: green, bed });
  const hill = (s, c, hi, line, sd) => {
    seed(sd);
    const e = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40; e.push([s < 0 ? -9 + t * 560 : W + 9 - t * 470, HY + 48 - Math.pow(1 - t, 1.25) * (s < 0 ? 210 : 170) - (fbm(t * 7, 2, sd, 4) - 0.5) * 60 * (1 - t)]); }
    const p = [...e, [s < 0 ? -9 : W + 9, HY + 60]];
    poly(p, c);
    dabs(p, 90, hi, 80, 0.7, s < 0 ? 0.9 : -0.9 + Math.PI);
    hatch(p, s < 0 ? 0.8 : 2.35, 17, 70, 3, line, 0.8, 0.5);
    ink(e, 5, K);
  };
  hill(-1, '#8d4a2c', ['#c67a45', '#e0a062', '#6a3020'], '#4a2016', 61);
  hill(1, '#3a6a30', ['#6f9a3e', '#9dbb4c', '#1d4429'], '#12301c', 62);
  for (const s of [-1, 1]) { const l = []; for (let i = 0; i <= 26; i++) { const k = i / 26; l.push([mid(k) + s * half(k), at(k)]); } ink(l, 6, K); ink(l.map(([a, y]) => [a + s * 7, y + 4]), 3, K); }
  seed(3);
  for (let i = 0; i < 90; i++) {
    const k = Math.pow(R(), 0.7), a = mid(k) - half(k) - rr(10, 700) * (0.25 + k), y = at(k), l = 30 + k * 130;
    if (a < -60) continue;
    ink([[a, y], [a + rr(-l, l) * 0.5, y + l * 0.2], [a + rr(-l, l), y + l * rr(0.3, 0.55)]], 1.5 + k * 3.4, K);
  }
  manhwa.stones(46, (t) => { const k = Math.pow(t, 0.8); return [mid(k) - half(k) - rr(0.02, 1) * (150 + 640 * k), at(k), k]; }, (k) => 10 + k * 58, ['#5a2a20', '#f0bd7c', K]);
  const leaves = [...LEAVES, K];
  const tree = (a, y, h, s) => manhwa.acacia(a, y, h, s, leaves);
  tree(690, at(0.06), 62, 5); tree(800, at(0.1), 92, 6); tree(930, at(0.09), 80, 7); tree(1010, at(0.2), 150, 8); tree(745, at(0.2), 128, 9);
  glow(560, 330, 560, '255,240,190', 0.4);
}
function grass(from, to) {
  seed(14 + from);
  for (let row = from; row < to; row++) {
    const k = Math.pow(row / 30, 1.5),
      y = 440 + k * 860,
      tall = 8 + k * 120;
    for (let a = STREAM.mid(k) + STREAM.half(k) + rr(0, 8); a < W + 30; a += 6 + k * 15) {
      const h = tall * rr(0.6, 1.2),
        lean = -h * rr(0.1, 0.5);
      pen(a, y + rr(-8, 8), a + lean, y - h, 1.2 + k * 4, ['#1d4429', '#0b1b12', '#467a34', '#9dbb4c', '#c9d56f'][(R() * 5) | 0], h * 0.1);
    }
  }
}
function tree() {
  manhwa.acacia(905, 836, 330, 11, [...LEAVES, '#14120f']);
}
