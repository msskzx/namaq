const { seed, R, rr, fbm, ramp, field, stepped, pen, poly, oval, ink, inside, hatch, glow, TALL } = manhwa;
const K = '#1a0d18',
  wall = ramp([[0, '#2c1830'], [0.28, '#57304f'], [0.5, '#9a5262'], [0.74, '#e39a83'], [1, '#ffe3c0']]),
  sun = (a, y) => a * 0.62 + y * 0.78 > 760 && a * 0.62 + y * 0.78 < 1175,
  [DX0, DX1, DY0, DY1] = [330, 742, 290, 1092];

function porch(x) {
  x.save(); x.translate(540, 660); x.rotate(-0.045); x.scale(1.08, 1.08); x.translate(-540, -660);
  field(-80, 1400, (a, y) => {
    const n = fbm(a / 120, y / 90, 6, 5) - 0.5, f = fbm(a / 14, y / 14, 9, 3) - 0.5;
    const edge = (fbm(a / 40, y / 40, 15, 3) - 0.5) * 34, l = a * 0.62 + y * 0.78 + edge;
    return wall(stepped(cl((l > 760 && l < 1190 ? 0.88 : 0.3) + n * 0.34 + f * 0.1), 6));
  }, -80, 1160);
  seed(7);
  manhwa.courses(-80, 1160, 10, 1110, 62, 140, (a, y) => (sun(a, y) ? '#b5665f' : K));
  poly([[DX0 - 34, DY1], [DX0 - 34, DY0 - 30], [DX1 + 34, DY0 - 30], [DX1 + 34, DY1]], K);
  for (const [a, b] of [[DX0 - 78, DX0 - 4], [DX1 + 4, DX1 + 78]]) {
    const p = [[a, DY1], [a + 4, DY0 - 20], [b, DY0 - 20], [b, DY1]];
    poly(p, '#57304f'); hatch(p, 1.52, 14, 120, 4, K, 0.8, 0.6);
    inside(p, () => { const y = (760 - a * 0.62) / 0.78, z = (1190 - a * 0.62) / 0.78; poly([[a, y], [b, y - 58], [b, z - 58], [a, z]], '#f0b18c'); hatch(p, 1.52, 22, 110, 3, '#9a5262', 0.9, 0.5); });
    ink([...p, p[0]], 6, K);
  }
  for (let m = 0; m < 3; m++) { const y = DY0 - 128 + m * 38, p = [[190 - m * 9, y], [890 + m * 7, y - 6], [892 + m * 7, y + 32], [188 - m * 9, y + 36]]; poly(p, ['#7a4358', '#6a3850', '#4a2738'][m]); pen(p[0][0] + 10, y + 5, p[1][0] - 10, y, 5, '#e39a83'); hatch(p, 0, 9, 90, 2.4, K, 0.8, 0.5); ink([...p, p[0]], 5, K); }
  seed(41);
  for (let i = 0; i < 23; i++) { const a = -60 + i * 54; oval(a, 58 + rr(-5, 5), 26, 25, K); oval(a - 3, 55, 19, 18, '#7a4358'); oval(a - 5, 52, 10, 9, '#b5665f'); }
  poly([[-90, -90], [1200, -90], [1200, 26], [-90, 32]], K);
  for (let i = 0; i < 120; i++) { const a = rr(-60, 1140); pen(a, 22, a + rr(-26, 26), rr(60, 128), rr(2, 6), R() < 0.8 ? K : '#57304f', rr(-6, 6)); }
  const step = [[DX0 - 130, DY1 + 62], [DX0 - 96, DY1 - 6], [DX1 + 96, DY1 - 6], [DX1 + 130, DY1 + 62]];
  poly([[-90, DY1 + 6], [1200, DY1 + 6], [1200, 1420], [-90, 1420]], '#7a4358');
  field(DY1 + 6, 1420, (a, y) => wall(stepped(cl((a < 470 ? 0.8 : 0.34) + (fbm(a / 170, y / 20, 33, 4) - 0.5) * 0.6), 5)), -90, 1190);
  poly(step, '#ffe3c0'); poly([[560, DY1 - 6], [DX1 + 96, DY1 - 6], [DX1 + 130, DY1 + 62], [500, DY1 + 62]], '#9a5262');
  poly([[DX0 - 130, DY1 + 62], [DX1 + 130, DY1 + 62], [DX1 + 130, DY1 + 96], [DX0 - 130, DY1 + 96]], '#57304f');
  ink([...step, step[0]], 6, K); ink([[DX0 - 130, DY1 + 62], [DX0 - 130, DY1 + 96], [DX1 + 130, DY1 + 96], [DX1 + 130, DY1 + 62]], 6, K);
  x.restore();
  glow(330, 900, 640, '255,190,140', 0.22);
}

function leaf(x) {
  const planks = 6, w = (DX1 - DX0) / planks;
  for (let i = 0; i < planks; i++) {
    const a = DX0 + i * w;
    const p = [[a + 2, DY0], [a + w - 2, DY0], [a + w - 2, DY1 - 8], [a + 2, DY1 - 8]];
    poly(p, i % 2 ? '#4a2738' : '#552d3c');
    inside(p, () => {
      const top = (q) => (760 - q * 0.62) / 0.78, low = (q) => (1190 - q * 0.62) / 0.78;
      poly([[a, top(a) - 70], [a + w, top(a + w) - 70], [a + w, low(a + w) - 70], [a, low(a) - 70]], i % 2 ? '#d58a62' : '#e59c6c');
      seed(20 + i);
      for (let m = 0; m < 34; m++) { const q = a + rr(4, w - 4), y = rr(DY0, DY1); pen(q, y, q + rr(-3, 3), y + rr(50, 220), rr(1, 3.4), R() < 0.75 ? '#7a3c3c' : K, rr(-4, 4)); }
      if (i % 2) { oval(a + w * 0.5, 620 + i * 60, 9, 15, K); ink([[a + 14, 590 + i * 60], [a + w * 0.5, 575 + i * 60], [a + w - 14, 590 + i * 60]], 2.4, K); }
    });
    ink([...p, p[0]], 5, K);
  }
  for (const y of [410, 900]) {
    const p = [[DX0 + 2, y], [DX1 - 2, y - 4], [DX1 - 2, y + 58], [DX0 + 2, y + 62]];
    poly(p, y < 600 ? '#3d2032' : '#d58a62');
    poly([[DX0 + 2, y], [DX1 - 2, y - 4], [DX1 - 2, y + 8], [DX0 + 2, y + 12]], y < 600 ? '#9a5262' : '#ffe3c0');
    hatch(p, 0, 11, 80, 2.6, K, 0.7, 0.5); ink([...p, p[0]], 5.5, K);
    for (let i = 0; i < planks; i++) { oval(DX0 + w * (i + 0.5), y + 30, 11, 11, K); oval(DX0 + w * (i + 0.5) - 3, y + 26, 5, 5, '#e39a83'); }
  }
  x.lineWidth = 22; x.strokeStyle = K; x.beginPath(); x.ellipse(666, 724, 34, 44, 0, 0, TAU); x.stroke();
  x.lineWidth = 9; x.strokeStyle = '#ffd9a0'; x.stroke(); oval(666, 680, 17, 17, K); oval(662, 676, 8, 8, '#ffd9a0');
}

function rooms(x) {
  manhwa.air(640, ramp([[0, '#5c5a8a'], [0.35, '#b98a9a'], [0.65, '#f2bf9c'], [1, '#fff0cc']]), { s: 25, from: 0.1, to: 0.95, cloud: 0.45, sun: [300, 0.2] });
  const green = { dark: '#3a2c48', mid: '#6a4c5e', lit: '#e8b088', line: K };
  for (const [a, y, h, l, s] of [[90, 640, 430, -40, 3], [360, 650, 330, 26, 4], [640, 650, 470, 50, 5], [890, 640, 380, -30, 6]]) manhwa.palm(a, y, h, l, s, green, 1);
  const front = 560,
    foot = 948;
  field(front, foot, (a, y) => {
    const cast = (a + 1080 - (y - front) * 0.5) % 280 < 74;
    return wall(stepped(cl((y - front < 70 + 14 * Math.sin(a / 21) || cast ? 0.3 : 0.82) + (fbm(a / 120, y / 70, 6, 5) - 0.5) * 0.36), 6));
  });
  seed(7);
  manhwa.courses(-70, W + 40, front + 16, foot, 62, 140, (a, y) => (y - front < 80 ? K : '#b5665f'));
  field(foot - 10, TALL, (a, y) => wall(stepped(cl(0.72 - (y - foot) / 900 + (fbm(a / 210, y / 24, 33, 5) - 0.5) * 0.6), 6)));
  ink([[-10, foot - 4], [W + 10, foot - 8]], 7, K);
  for (let i = 0; i < 4; i++) {
    const a = 62 + i * 272,
      p = [[a, foot], [a, 664], [a + 128, 662], [a + 128, foot]];
    poly([[a - 16, foot], [a - 16, 646], [a + 144, 644], [a + 144, foot]], '#57304f');
    ink([[a - 16, foot], [a - 16, 646], [a + 144, 644], [a + 144, foot]], 5, K);
    poly(p, K);
    for (let m = 0; m < 4; m++) {
      const b = [[a + 4 + m * 31, foot - 3], [a + 4 + m * 31, 670], [a + 32 + m * 31, 670], [a + 32 + m * 31, foot - 3]];
      poly(b, m % 2 ? '#7a4238' : '#8d5040');
      seed(80 + i * 4 + m);
      hatch(b, 1.55, 7, 80, 2.6, K, 0.8, 0.5);
      ink([...b, b[0]], 3.5, K);
    }
    for (const y of [716, 880]) poly([[a + 4, y], [a + 124, y - 2], [a + 124, y + 20], [a + 4, y + 22]], '#3d2032');
    x.lineWidth = 5;
    x.strokeStyle = '#ffd9a0';
    x.beginPath();
    x.ellipse(a + 104, 806, 9, 12, 0, 0, TAU);
    x.stroke();
    poly([[a - 30, foot + 26], [a - 14, foot - 4], [a + 142, foot - 6], [a + 158, foot + 24]], '#ffe3c0');
    ink([[a - 30, foot + 26], [a - 14, foot - 4], [a + 142, foot - 6], [a + 158, foot + 24], [a - 30, foot + 26]], 5, K);
    if (i < 3) {
      poly([[a + 196, foot], [a + 196, 540], [a + 214, 540], [a + 214, foot]], '#57304f');
      ink([[a + 196, foot], [a + 196, 540]], 4, K);
    }
  }
  seed(41);
  for (let m = 0; m < 3; m++) {
    const y = 482 + m * 24,
      p = [[-20, y], [W + 20, y - 6], [W + 20, y + 24], [-20, y + 30]];
    poly(p, ['#7a4358', '#6a3850', '#4a2738'][m]);
    pen(0, y + 4, W, y - 2, 4, '#e39a83');
    hatch(p, 0, 9, 90, 2.4, K, 0.8, 0.5);
  }
  for (let i = 0; i < 170; i++) {
    const a = rr(-20, W + 20);
    pen(a, 474, a + rr(-20, 20), rr(530, 622), rr(3, 9), R() < 0.55 ? '#4a2738' : R() < 0.5 ? '#b5665f' : K, rr(-6, 6));
  }
  glow(300, 520, 620, '255,220,180', 0.26);
}

function fronds(x) {
  const dim = 0.26;
  field(0, 930, (a, y) => wall(stepped(cl(0.84 - (a - 200) / 3600 + (fbm(a / 130, y / 90, 16, 5) - 0.5) * 0.3), 6)));
  seed(17);
  manhwa.courses(-80, W + 60, 30, 920, 76, 168, () => '#c98474');
  const shadow = (cx, cy, turn, l, s) => {
    seed(s);
    const c = `rgb(${wall(dim).map(Math.round)})`,
      p = manhwa.curve([0, 0.33, 0.66, 1].map((t) => [cx + Math.cos(turn + t * 0.5) * l * t, cy + Math.sin(turn + t * 0.5) * l * t]), 14);
    p.forEach(([a, y], i) => {
      if (!i) return;
      const t = i / p.length,
        along = Math.atan2(y - p[i - 1][1], a - p[i - 1][0]),
        blade = l * 0.42 * Math.sin(Math.PI * (0.14 + t * 0.8));
      for (const q of [-1, 1]) pen(a, y, a + Math.cos(along + q * 0.75) * blade, y + Math.sin(along + q * 0.75) * blade, 11, c, q * 8);
      pen(p[i - 1][0], p[i - 1][1], a, y, 9, c);
    });
  };
  for (const [t, l, s] of [[2.3, 620, 3], [1.75, 700, 4], [2.9, 560, 5], [1.2, 540, 6], [3.4, 420, 8]]) shadow(900, 60, t, l, s);
  poly([[870, 930], [884, 40], [930, 40], [940, 930]], `rgb(${wall(dim).map(Math.round)})`);
  field(920, TALL, (a, y) => wall(stepped(cl((a > 780 - (y - 920) * 0.9 && a < 1000 - (y - 920) * 0.5 ? 0.28 : 0.74) + (fbm(a / 200, y / 20, 33, 4) - 0.5) * 0.5), 6)));
  ink([[-10, 930], [W + 10, 924]], 8, K);
  const bench = [[70, 850], [610, 846], [640, 900], [50, 906]];
  poly([[50, 906], [640, 900], [640, 1000], [50, 1008]], '#9a5262');
  hatch([[50, 906], [640, 900], [640, 1000], [50, 1008]], 1.5, 15, 60, 3, K, 0.6, 0.5);
  poly(bench, '#ffe3c0');
  ink([...bench, bench[0]], 6, K);
  ink([[50, 906], [50, 1008], [640, 1000], [640, 900]], 6, K);
  poly([[50, 1008], [640, 1000], [560, 1050], [-20, 1060]], '#57304f');
  manhwa.jar(220, 880, 74, '#7a3f3c', '#f2b18c', K);
  manhwa.jar(400, 878, 52, '#8d5040', '#ffd9a0', K);
  glow(260, 520, 640, '255,226,180', 0.2);
}

function ring(x) {
  const board = ramp([[0, '#1a0d18'], [0.28, '#43222f'], [0.5, '#7f4538'], [0.74, '#cf8258'], [1, '#ffdca6']]);
  const beam = (a, y) => a * 0.5 + y > 520 && a * 0.5 + y < 1270;
  field(0, TALL, (a, y) => {
    const plank = (((a + 60) / 236) | 0) * 13,
      grainy = fbm((a + plank * 31) / 18, y / 260, 5 + plank, 4) - 0.5;
    return board(stepped(cl((beam(a, y + (fbm(a / 40, y / 40, 15, 3) - 0.5) * 30) ? 0.7 : 0.26) + grainy * 0.44), 6));
  });
  seed(3);
  for (let i = 0; i < 6; i++) {
    const a = -60 + i * 236;
    for (let m = 0; m < 3; m++) pen(a + rr(-3, 3), -10, a + rr(-3, 3), TALL + 10, rr(6, 11), K);
    pen(a + 12, 0, a + 10, TALL, 4, '#cf8258');
    for (let m = 0; m < 30; m++) {
      const q = a + rr(16, 220),
        y = rr(0, TALL);
      pen(q, y, q + rr(-6, 6), y + rr(80, 300), rr(1.4, 5), R() < 0.6 ? '#43222f' : K, rr(-7, 7));
    }
  }
  const strap = [[-20, 520], [W + 20, 506], [W + 20, 706], [-20, 720]];
  poly(strap, '#3d2032');
  field(520, 706, (a, y) => board(stepped(cl((beam(a, y) ? 0.42 : 0.14) + (fbm(a / 60, y / 40, 24, 4) - 0.5) * 0.4), 5)));
  poly([[-20, 520], [W + 20, 506], [W + 20, 526], [-20, 542]], '#ffdca6');
  hatch(strap, 0.02, 14, 110, 3, K, 0.7, 0.5);
  ink([strap[0], strap[1]], 10, K);
  ink([strap[2], strap[3]], 10, K);
  for (const a of [70, 250, 850, 1030]) {
    oval(a + 6, 620, 34, 34, K);
    oval(a, 612, 30, 30, '#9a5262');
    oval(a - 9, 602, 13, 12, '#ffe3c0');
  }
  oval(556, 632, 104, 108, K);
  oval(540, 612, 96, 100, '#7a4358');
  oval(524, 594, 66, 68, '#b5665f');
  oval(508, 578, 26, 24, '#ffe3c0');
  const hoop = (dx, dy, w, c, from = 0, to = TAU) => {
    x.lineWidth = w;
    x.strokeStyle = c;
    x.beginPath();
    x.ellipse(540 + dx, 838 + dy, 176, 206, 0, from, to);
    x.stroke();
  };
  hoop(40, 34, 46, 'rgba(26,13,24,.7)');
  hoop(0, 0, 62, K);
  hoop(0, 0, 44, '#b5764a');
  hoop(-5, -5, 20, '#ffd9a0', 1.7, 5.1);
  hoop(9, 7, 12, '#5e2c38', -1.2, 1.5);
  for (let i = 0; i < 40; i++) {
    const t = rr(0, TAU);
    pen(540 + Math.cos(t) * 160, 838 + Math.sin(t) * 190, 540 + Math.cos(t + 0.06) * 194, 838 + Math.sin(t + 0.06) * 224, 3, K);
  }
  oval(540, 634, 40, 44, K);
  oval(534, 628, 27, 31, '#b5665f');
  oval(526, 618, 11, 12, '#ffe3c0');
  glow(420, 640, 640, '255,214,160', 0.22);
}
