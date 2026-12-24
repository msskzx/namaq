const { seed, R, rr, L, smooth, fbm, mixed, ramp, field, stepped, pen, path, poly, oval, ink, inside, hatch, dabs, glow, grain, torn, wall, palm, upon, panel, TOP: SEAT, TALL } = manhwa;

const HALL_TURN = { y: 756, angle: -0.085, size: 0.95 };

function hall(x) {
  const FX = 505,
    FY = 790,
    K = '#090d1f',
    LIT = '#ff9a6e',
    light = ramp([[0, K], [0.27, '#14214d'], [0.52, '#2d3f80'], [0.8, '#7d5f92'], [1, '#e79c8c']]);
  x.fillStyle = K;
  x.fillRect(0, 0, W, TALL);
  x.save();
  x.translate(540, HALL_TURN.y);
  x.rotate(HALL_TURN.angle);
  x.scale(HALL_TURN.size, HALL_TURN.size);
  x.translate(-540, -900);
  field(
    0,
    1300,
    (a, y) => {
      const d = Math.hypot((a - FX) / 1.05, (y - FY) * 0.9) / 760,
        turn = Math.atan2(y - FY, a - FX),
        n = fbm((turn + 4) * 9, Math.hypot(a - FX, y - FY) / 900, 4, 4) - 0.5,
        v = 1.02 - d * 1.05 + n * 0.62,
        q = v > 0.74 ? 0.97 : v > 0.52 ? 0.8 : v > 0.33 ? 0.52 : v > 0.16 ? 0.27 : 0.06;
      return light(q + (fbm(a / 9, y / 40, 9, 2) - 0.5) * 0.09);
    },
    -120,
    1200,
  );
  seed(7);
  for (let y = 60; y < 1290; y += 74)
    for (let a = -120 + (((y / 74) | 0) % 2) * 90; a < 1200; a += 180) {
      if (R() < 0.2) continue;
      const w = rr(1.4, 3.6);
      for (let m = 0; m < 2; m++) pen(a + rr(-6, 6), y + rr(-4, 4), a + 180 + rr(-14, 14), y + rr(-5, 5), w, K, rr(-3, 3));
      if (R() < 0.7) pen(a + rr(-3, 3), y, a + rr(-6, 6), y + 74, w, K);
    }
  for (let i = 0; i < 240; i++) {
    const a = rr(0, TAU),
      r = rr(420, 1000),
      l = rr(40, 190),
      c = Math.cos(a),
      s = Math.sin(a);
    x.globalAlpha = rr(0.35, 0.95);
    if (FY + s * r > 1280) continue;
    pen(FX + c * r, FY + s * r, FX + c * (r + l) + rr(-14, 14), FY + s * (r + l) + rr(-14, 14), rr(1, 3.5), K);
  }
  x.globalAlpha = 1;
  const g = x.createLinearGradient(0, 1290, 0, 1900);
  g.addColorStop(0, '#b0708c');
  g.addColorStop(0.3, '#3a4687');
  g.addColorStop(1, '#0b1128');
  poly([[-200, 1290], [1300, 1290], [1300, 2100], [-200, 2100]], g);
  seed(12);
  for (let i = -12; i <= 12; i++) for (let m = 0; m < 2; m++) pen(FX + i * 70 + rr(-4, 4), 1290, FX + i * 250 + rr(-20, 20), 2000, rr(2, 5), K, rr(-6, 6));
  for (const y of [1330, 1392, 1490, 1640]) for (let m = 0; m < 3; m++) pen(rr(-240, -100), y + rr(-4, 4), rr(1150, 1300), y + rr(-8, 8), rr(2, 5), K, rr(-8, 8));
  const pillar = (a, w, foot, s, sd) => {
    seed(sd);
    const n = 60,
      rough = Array.from({ length: n + 1 }, (_, i) => [a + rr(-5, 5), L(-250, foot, i / n)]),
      edge = Array.from({ length: n + 1 }, (_, i) => [a + s * w * (0.13 + 0.13 * fbm(i / 4, 1, sd, 3)) * smooth(0, 0.6, i / n) + s * 2, L(-250, foot, i / n)]);
    poly([...rough, [a + s * w, foot + 40], [a + s * w, -250]], K);
    poly([...rough, ...edge.reverse()], LIT);
    for (let i = 0; i < 70; i++) {
      const y = L(150, foot, Math.sqrt(R()));
      pen(a + s * w * rr(0.06, 0.14), y, a + s * w * rr(0.22, 0.42), y + rr(-16, 16), rr(1.5, 6), K, rr(-3, 3));
    }
    for (let i = 0; i < 60; i++) {
      const y = rr(300, foot);
      pen(a + s * w * rr(0.3, 0.6), y, a + s * w * rr(0.65, 1), y + rr(-10, 10), rr(0.8, 2.4), '#3f63bd');
    }
    for (let m = 0; m < 3; m++) pen(a + rr(-8, 8), -250, a + rr(-6, 6), foot, rr(4, 8), K, rr(-5, 5));
    poly([[a - s * 34, foot - 70], [a + s * w, foot - 90], [a + s * w, foot + 50], [a - s * 34, foot + 20]], K);
    poly([[a - s * 30, foot - 62], [a + s * 50, foot - 66], [a + s * 46, foot - 36], [a - s * 30, foot - 34]], LIT);
    poly([[a - s * 30, foot + 14], [a + s * w, foot + 30], [a + s * (w + 900), foot + 420], [a + s * 220, foot + 560]], K);
  };
  pillar(150, 130, 1370, -1, 31);
  pillar(850, 140, 1370, 1, 32);
  pillar(20, 320, 1640, -1, 33);
  pillar(1010, 320, 1640, 1, 34);
  const slab = (w, y0, y1, s) => {
    seed(s);
    const c = FX + 10,
      p = [];
    for (let i = 0; i <= 10; i++) p.push([c - w + (2 * w * i) / 10 + rr(-4, 4), y0 + rr(-6, 6)]);
    for (let i = 0; i <= 3; i++) p.push([c + w + rr(-9, 9), L(y0, y1, i / 3)]);
    for (let i = 10; i >= 0; i--) p.push([c - w + (2 * w * i) / 10, y1 + rr(-3, 3)]);
    poly(p, '#131b40');
    inside(p, () => {
      poly([[c - w * 0.72, y0 - 9], [c + w * 0.66, y0 - 9], [c + w * 0.4, y1], [c - w * 0.55, y1]], '#4b5196');
      poly([[c - w * 0.5, y0 - 9], [c + w * 0.45, y0 - 9], [c + w * 0.2, y1], [c - w * 0.34, y1]], '#e7a08f');
      const h = y1 - y0;
      for (let i = 0; i < w * 0.55; i++) {
        const a = c + rr(-w, w);
        if (R() > 0.25 + Math.abs(a - c) / w) continue;
        const y = rr(y0, y1);
        pen(a, y, a + rr(-12, 12), y + h * rr(0.2, 0.75), rr(1.4, 5), K);
      }
      for (let i = 0; i < 5; i++) {
        const a = c + rr(-w, w) * 0.8;
        ink([[a, y0], [a + rr(-14, 14), L(y0, y1, 0.5)], [a + rr(-20, 20), y1]], rr(1.5, 3.4), K);
      }
    });
    for (let m = 0; m < 3; m++) pen(c - w - rr(0, 18), y0 + rr(-4, 4), c + w + rr(0, 18), y0 + rr(-4, 4), rr(3, 6), K, rr(-3, 3));
    pen(c - w * 0.93, y0 + 7, c + w * 0.9, y0 + 7, 5, '#ffe0b8');
    for (let m = 0; m < 2; m++) pen(c - w - 9, y1 + rr(-3, 3), c + w + 9, y1 + rr(-3, 3), 7, K);
    pen(c - w, y0 - 5, c - w + rr(-5, 5), y1 + 6, 6, K);
    pen(c + w, y0 - 5, c + w + rr(-5, 5), y1 + 6, 6, K);
  };
  poly([[150, 1560], [870, 1560], [1180, 1700], [-100, 1720]], K);
  [[345, 1490, 1585], [275, 1410, 1490], [205, 1338, 1410], [104, 1105, 1338], [172, 1048, 1105], [238, 980, 1048]].forEach((each, i) => slab(...each, 60 + i));
  x.restore();
}

function estate(x) {
  const K = '#10180f',
    LX = 300,
    LY = 420,
    HY = 640,
    sky = ramp([[0, '#2f5a4a'], [0.35, '#6f9a6a'], [0.6, '#b9c884'], [0.82, '#f0e6a6'], [1, '#fffbe2']]),
    land = ramp([[0, K], [0.3, '#2c4426'], [0.55, '#5f7a34'], [0.8, '#b7a94a'], [1, '#f4dc84']]);
  field(0, HY + 10, (a, y) => {
    const w = fbm(a / 300, y / 180, 3, 3),
      c = fbm(a / 260 + w * 2, y / 110 + w, 9, 5),
      d = Math.hypot((a - LX) * 0.8, y - LY) / 800;
    return sky(stepped(cl(0.92 - d * 0.75 + (smooth(0.48, 0.56, c) - 0.4) * 0.26), 7));
  });
  oval(LX, LY, 78, 78, '#fffdf0');
  seed(5);
  for (let i = 0; i < 9; i++) {
    const y = LY + rr(-10, 90),
      a = LX + rr(-260, 40);
    pen(a, y, a + rr(120, 300), y + rr(-8, 8), rr(5, 14), '#b9c884', rr(-6, 6));
  }
  manhwa.ridge(HY - 10, 190, 21, '#7f9c6c', '#5f8259', HY + 60);
  manhwa.ridge(HY + 14, 90, 37, '#46683f', '#2c4a30', HY + 60);
  seed(8);
  for (let i = 0; i < 26; i++) {
    const a = rr(-20, W),
      h = rr(40, 100);
    poly([[a - 11, HY + 18], [a - 7, HY - h * 0.5], [a, HY - h], [a + 7, HY - h * 0.5], [a + 11, HY + 18]], '#223a26');
    pen(a - 5, HY + 10, a - 2, HY - h * 0.8, 3, '#9fb35c');
  }
  field(HY + 10, TALL, (a, y) => {
    const k = (y - HY) / 660,
      n = fbm((a - 420) / (90 + k * 420) + 9, y / (12 + k * 40), 51, 4) - 0.5;
    return land(stepped(cl(0.74 - k * 0.42 + n * 0.55), 6));
  });
  const roadAt = (k) => 640 - 250 * k + 130 * Math.sin(k * 5.4) * (0.25 + k * 0.75),
    roadHalf = (k) => 7 + 150 * Math.pow(k, 1.5);
  seed(14);
  for (let row = 0; row < 17; row++) {
    const k = Math.pow(row / 16, 1.7),
      y = HY + 24 + k * 620,
      tall = 9 + k * 120;
    for (let a = -30; a < W + 30; a += 6 + k * 17) {
      const at = a + rr(-6, 6),
        near = row / 16;
      if (Math.abs(at - roadAt(near)) < roadHalf(near) + 4) continue;
      const h = tall * rr(0.7, 1.15),
        lean = h * rr(0.05, 0.4);
      pen(at, y, at + lean, y - h, 1.2 + k * 3.4, R() < 0.55 ? '#2c4426' : '#8d8c3c', -h * 0.08);
      if (R() < 0.7) pen(at + lean * 0.8, y - h * 0.8, at + lean * 1.3, y - h * 1.16, 1.6 + k * 6, R() < 0.6 ? '#f4dc84' : '#b7a94a', -2);
    }
  }
  const road = [];
  for (const side of [-1, 1])
    for (let i = 0; i <= 24; i++) {
      const k = side < 0 ? i / 24 : 1 - i / 24;
      road.push([roadAt(k) + side * roadHalf(k), HY + 20 + Math.pow(k, 1.7) * 660]);
    }
  poly(road, '#f4dc84');
  hatch(road, 0.05, 26, 90, 3, '#b08a3f', 0.8, 0.5);
  ink(road.slice(0, 25), 6, K);
  ink(road.slice(25), 6, K);
  const house = [[640, HY + 26], [640, HY - 96], [905, HY - 108], [905, HY + 30]];
  poly(house, '#39492b');
  poly([[640, HY + 26], [640, HY - 96], [730, HY - 100], [730, HY + 27]], '#f0e6a6');
  hatch(house, 0.02, 13, 40, 1.6, K, 0.8, 0.5);
  poly([[668, HY + 26], [668, HY - 32], [700, HY - 33], [700, HY + 26]], K);
  poly([[780, HY - 50], [812, HY - 51], [812, HY - 18], [780, HY - 18]], K);
  poly([[850, HY - 53], [878, HY - 54], [878, HY - 22], [850, HY - 21]], K);
  ink([...house, house[0]], 5, K);
  poly([[742, HY - 104], [742, HY - 176], [796, HY - 178], [796, HY - 106]], '#39492b');
  poly([[742, HY - 104], [742, HY - 176], [762, HY - 177], [762, HY - 105]], '#f0e6a6');
  ink([[742, HY - 104], [742, HY - 176], [796, HY - 178], [796, HY - 106]], 4, K);
  for (let m = 0; m < 3; m++) pen(780, HY - 178, 980, HY - 236 + m * 12, 3.4, K);
  glow(LX, LY, 620, '255,244,190', 0.4);
}

function church(x) {
  const K = '#170d14',
    LX = 210,
    LY = 640,
    HY = 700,
    sky = ramp([[0, '#241630'], [0.28, '#5b2f4c'], [0.52, '#b0573f'], [0.76, '#ef9b45'], [1, '#ffeab4']]),
    ground = ramp([[0, K], [0.35, '#43233a'], [0.65, '#8d4a3b'], [1, '#f2a552']]);
  field(0, HY + 10, (a, y) => {
    const w = fbm(a / 320, y / 160, 3, 3),
      c = fbm(a / 280 + w * 2, y / 70 + w, 19, 5),
      d = Math.hypot((a - LX) * 0.72, (y - LY) * 1.15) / 760;
    return sky(stepped(cl(1 - d * 0.95 - smooth(0.5, 0.58, c) * 0.24), 7));
  });
  oval(LX, LY, 92, 92, '#fff6d6');
  seed(4);
  for (let i = 0; i < 22; i++) {
    const y = rr(380, 680),
      a = rr(-200, 800);
    pen(a, y, a + rr(200, 560), y + rr(-10, 8), rr(2, 11), R() < 0.6 ? '#8a3f42' : '#ffd488', rr(-6, 6));
  }
  manhwa.ridge(HY + 6, 120, 27, '#5b2f4c', '#3a1d36', HY + 40);
  field(HY, TALL, (a, y) => {
    const k = (y - HY) / 600,
      n = fbm(a / (130 + k * 260), y / (14 + k * 50), 61, 4) - 0.5;
    return ground(stepped(cl(0.8 - k * 0.55 - Math.abs(a - LX) / 1700 + n * 0.5), 6));
  });
  const arch = (cx, foot, w, h, c) => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(cx - w, foot);
    x.lineTo(cx - w, foot - h + w);
    x.arc(cx, foot - h + w, w, Math.PI, 0);
    x.lineTo(cx + w, foot);
    x.fill();
  };
  poly([[424, 950], [1100, 1000], [1100, 1200], [860, 1150], [640, 1060]], 'rgba(23,13,20,.75)');
  const side = [[430, 960], [430, 520], [640, 470], [640, 985]],
    front = [[640, 985], [640, 470], [800, 330], [1000, 500], [1000, 1010]];
  poly(front, '#4a2740');
  poly(side, '#f2a552');
  dabs(side, 70, ['#ffd488', '#c9713f', '#ffe9b8'], 70, 0.5, 0.05);
  dabs(front, 80, ['#5e3350', '#341a30', '#6b3b4f'], 90, 0.5, 0.05);
  seed(9);
  for (let y = 500; y < 1000; y += 44) {
    pen(430, y + 26, 640, y + 6 + (y - 500) * 0.04, 2.4, '#8d4a3b', rr(-2, 2));
    pen(640, y, 1000, y + 14, 2.2, K, rr(-2, 2));
    for (let a = 450 + (((y / 44) | 0) % 2) * 36; a < 1000; a += 72) if (R() < 0.75) pen(a, y + 2, a + rr(-2, 2), y + 44, 2, a < 640 ? '#8d4a3b' : K);
  }
  for (const a of [490, 575]) {
    arch(a, 760, 24, 120, K);
    arch(a + 5, 756, 17, 106, '#5b2f4c');
  }
  arch(815, 1000, 92, 300, K);
  arch(818, 1000, 74, 276, '#ffb14e');
  arch(822, 1000, 56, 246, '#ffe3a0');
  for (const a of [745, 895]) {
    arch(a, 620, 20, 92, K);
    arch(a, 616, 13, 78, '#ffcf78');
  }
  oval(815, 512, 33, 33, K);
  oval(815, 512, 24, 24, '#ffcf78');
  for (const p of [[[400, 530], [640, 466], [800, 322]], [[800, 322], [1020, 508]]]) for (let m = 0; m < 3; m++) ink(p.map(([a, y]) => [a, y + m * 7]), 9, K);
  pen(405, 528, 640, 460, 6, '#ffeab4');
  poly([[470, 516], [470, 270], [520, 226], [570, 262], [570, 492]], '#43233a');
  poly([[470, 516], [470, 270], [520, 226], [522, 502]], '#f2a552');
  arch(546, 370, 15, 70, K);
  arch(496, 374, 15, 70, '#8d4a3b');
  ink([[470, 516], [470, 270], [520, 226], [570, 262], [570, 492]], 6, K);
  for (let m = 0; m < 2; m++) {
    ink([[430, 960], [430, 520]], 7, K);
    ink([[640, 985], [640, 470]], 6, K);
    ink([[1000, 1010], [1000, 500]], 7, K);
    ink([[420, 960], [640, 988], [1010, 1012]], 8, K);
  }
  seed(29);
  for (let i = 0; i < 150; i++) {
    const k = R(),
      a = L(410, 1080, k),
      y = (k < 0.34 ? L(958, 988, k / 0.34) : L(988, 1014, (k - 0.34) / 0.66)) + rr(2, 26);
    if (a > 742 && a < 896) continue;
    pen(a, y, a + rr(-14, 18), y - rr(16, 54), rr(2.5, 7), R() < 0.8 ? K : '#8d4a3b', rr(-5, 5));
  }
  const carpet = [[748, 1002], [890, 1006], [1010, TALL], [560, TALL]];
  poly(carpet, '#ffcf78');
  dabs(carpet, 60, ['#ffe9b8', '#ef9b45', '#c9713f'], 110, 0.5, 0.02);
  hatch(carpet, 0.05, 34, 130, 3, '#8d4a3b', 0.8, 0.5);
  seed(31);
  for (let i = 0; i < 110; i++) {
    const a = rr(-20, W),
      y = rr(1060, 1270);
    if (a > 560 && a < 1000) continue;
    pen(a, y, a + rr(-14, 24), y - rr(18, 80), rr(1.5, 5), K, rr(-6, 6));
  }
  glow(LX, LY, 520, '255,210,130', 0.4);
  glow(820, 890, 300, '255,196,100', 0.3);
}

function sham(x) {
  const K = '#0b1a26',
    HY = 800,
    VX = 470,
    VY = 775,
    sky = ramp([[0, '#0f3a5c'], [0.35, '#2476a0'], [0.65, '#74b9cf'], [0.85, '#c9e6e4'], [1, '#fffbe8']]),
    stone = ramp([[0, K], [0.3, '#3d5560'], [0.55, '#9a9883'], [0.8, '#e0d3ad'], [1, '#fff8de']]);
  field(0, HY, (a, y) => {
    const w = fbm(a / 300, y / 160, 3, 3),
      c = fbm(a / 300 + w * 2, y / 120 + w, 29, 5);
    return sky(stepped(cl(0.2 + (y / HY) * 0.62 + (w - 0.5) * 0.3 + (smooth(0.5, 0.57, c) - 0.3) * 0.34), 7));
  });
  manhwa.ridge(HY - 60, 170, 33, '#74a3ae', '#4f8397', HY);
  seed(6);
  for (let i = 0; i < 18; i++) {
    const a = rr(250, 690),
      h = rr(40, 120),
      w = rr(40, 80);
    poly([[a, HY], [a, HY - 40 - h], [a + w, HY - 42 - h], [a + w, HY]], R() < 0.5 ? '#c4bd9c' : '#8f9a90');
    poly([[a + w * 0.6, HY], [a + w * 0.6, HY - 41 - h], [a + w, HY - 42 - h], [a + w, HY]], '#4d6a74');
    poly([[a + w * 0.2, HY - h], [a + w * 0.36, HY - h], [a + w * 0.36, HY - h + 20], [a + w * 0.2, HY - h + 20]], K);
  }
  field(HY - 20, TALL, (a, y) => {
    const k = (y - HY + 20) / 520,
      n = fbm(a / (90 + k * 240), y / (10 + k * 36), 71, 4) - 0.5;
    return stone(stepped(cl((a < VX + 90 + k * 330 ? 0.9 : 0.36) + n * 0.24), 6));
  });
  seed(17);
  for (let i = -9; i <= 9; i++) pen(VX + i * 24, HY - 16, VX + i * 190, TALL + 40, 3.6, K, rr(-4, 4));
  for (let i = 0; i < 11; i++) {
    const y = HY - 8 + i * i * 4.8;
    pen(-60, y + rr(-3, 3), W + 60, y + rr(-3, 3), 1.6 + i * 0.4, K, rr(-4, 4));
  }
  const toward = (a, y, k) => [L(VX, a, k), L(VY, y, k)];
  const row = (outer, bottom, top, dir, lit) => {
    const near = [1.18, 0.82, 0.59, 0.43, 0.32, 0.245, 0.19];
    const beam = [toward(outer, top - 230, 1.4), toward(outer, top - 230, 0.17), toward(outer, top, 0.17), toward(outer, top, 1.4)];
    [...near].reverse().forEach((k, i) => {
      const w = 58 * k,
        [cx, foot] = toward(outer, bottom, k),
        [, head] = toward(outer, top, k),
        p = [[cx - w, foot], [cx - w * 0.86, head], [cx + w * 0.86, head], [cx + w, foot]];
      seed(200 + i);
      poly(p, '#9a9883');
      inside(p, () => {
        const f = (t) => cx + w * t * dir;
        poly([[f(-1.1), foot], [f(-1.1), head], [f(-0.1), head], [f(-0.1), foot]], lit ? '#fff8de' : '#e0d3ad');
        poly([[f(0.42), foot], [f(0.42), head], [f(1.1), head], [f(1.1), foot]], '#28404d');
        for (let m = -3; m <= 3; m++) pen(cx + m * w * 0.28, foot, cx + m * w * 0.25, head, Math.max(1, w * 0.06), K);
        for (let m = 1; m < 5; m++) pen(cx - w, L(foot, head, m / 5), cx + w, L(foot, head, m / 5) + 2, Math.max(1, w * 0.06), K);
      });
      ink([...p, p[0]], Math.max(2, w * 0.13), K);
      const cap = [[cx - w * 0.9, head], [cx - w * 1.5, head - w * 0.9], [cx + w * 1.5, head - w * 0.9], [cx + w * 0.9, head]];
      poly(cap, '#e0d3ad');
      hatch(cap, 1.4, Math.max(4, w * 0.2), w * 0.6, Math.max(1, w * 0.07), K, 0.8, 0.6);
      ink([...cap, cap[0]], Math.max(2, w * 0.1), K);
      const base = [[cx - w * 1.4, foot + w * 0.5], [cx - w * 1.3, foot - w * 0.2], [cx + w * 1.3, foot - w * 0.2], [cx + w * 1.4, foot + w * 0.5]];
      poly(base, '#c4bd9c');
      ink([...base, base[0]], Math.max(2, w * 0.1), K);
    });
    poly(beam, lit ? '#e0d3ad' : '#3d5560');
    hatch(beam, 0.1 * dir, 22, 70, 2.2, K, 0.6, 0.35);
    pen(...beam[0], ...beam[1], 9, K);
    pen(...beam[3], ...beam[2], 12, K);
    pen(...toward(outer, top - 130, 1.4), ...toward(outer, top - 130, 0.17), 6, K);
  };
  for (const k of [1.18, 0.82, 0.59, 0.43, 0.32]) {
    const [a, y] = toward(-170, 1230, k),
      shade = [[a, y - 16 * k], [a + 760 * k, y + 70 * k], [a + 760 * k, y + 150 * k], [a, y + 40 * k]];
    poly(shade, 'rgba(24,52,70,.62)');
    hatch(shade, 0.1, 13, 60 * k, 2, K, 0.5, 0.4);
  }
  row(1130, 1230, 300, 1, false);
  row(-170, 1230, 300, -1, true);
  glow(VX, HY - 120, 420, '255,250,224', 0.45);
}

function vault(x) {
  const K = '#0d0a08',
    tone = ramp([[0, K], [0.3, '#231a14'], [0.55, '#4a3722'], [0.8, '#a87c34'], [1, '#ffe08a']]),
    GX = 560,
    GY = 760;
  field(0, TALL, (a, y) => {
    const d = Math.hypot((a - GX) / 1.1, y - GY) / 620,
      n = fbm(a / 120, y / 80, 5, 5) - 0.5;
    return tone(stepped(cl(0.74 - d * 0.72 + n * 0.36), 6) * 0.86);
  });
  seed(3);
  const rib = (r, c, w) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    x.moveTo(GX - r, 960);
    x.lineTo(GX - r, 560);
    x.arc(GX, 560, r, Math.PI, 0);
    x.lineTo(GX + r, 960);
    x.stroke();
  };
  for (const r of [400, 540]) {
    rib(r, K, 96);
    rib(r - 4, '#3a2b1c', 70);
    rib(r - 34, '#a87c34', 9);
    for (let i = 0; i <= 26; i++) {
      const a = Math.PI * (1 + i / 26);
      pen(GX + Math.cos(a) * (r - 40), 560 + Math.sin(a) * (r - 40), GX + Math.cos(a) * (r + 44), 560 + Math.sin(a) * (r + 44), 5, K);
    }
    for (let y = 600; y < 960; y += 66) for (const s of [-1, 1]) pen(GX + s * (r - 40), y, GX + s * (r + 44), y + rr(-4, 4), 5, K);
  }
  for (let y = 340; y < 940; y += 58)
    for (let a = 200 + (((y / 58) | 0) % 2) * 50; a < 900; a += 100) {
      if (Math.hypot(a - GX, Math.min(0, y - 560)) > 320) continue;
      pen(a, y, a + 100, y + rr(-3, 3), rr(1.6, 3.4), K);
      pen(a, y, a + rr(-3, 3), y + 58, rr(1.4, 3), K);
    }
  const floor = [[-10, 930], [W + 10, 930], [W + 10, TALL], [-10, TALL]];
  inside(floor, () =>
    field(930, TALL, (a, y) => {
      const n = fbm(a / 150, y / 34, 15, 5) - 0.5;
      return tone(stepped(cl(0.66 - Math.hypot(a - GX, (y - 960) * 1.8) / 1050 + n * 0.4), 6));
    }),
  );
  ink([[-10, 932], [W + 10, 930]], 7, K);
  const coin = (a, y, r, silver) => {
    oval(a, y, r + 2.4, r * 0.55 + 2.4, K);
    oval(a, y, r, r * 0.55, silver ? '#c9d2d6' : '#f2b93a', rr(-0.3, 0.3));
    oval(a - r * 0.2, y - r * 0.14, r * 0.5, r * 0.2, silver ? '#ffffff' : '#fff2b8');
  };
  const line = (points, wide, colour) => {
    x.beginPath();
    for (const point of points) x.lineTo(...point);
    x.lineWidth = wide;
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.strokeStyle = colour;
    x.stroke();
  };
  const jar = (cx, foot, h, s) => {
    seed(s);
    const w = h * 0.36,
      half = (t) => w * (t > 0.84 ? 0.5 : 0.36 + 0.7 * Math.pow(Math.sin(Math.PI * (0.06 + t * 0.92)), 0.8) + 0.14 * smooth(0.7, 0.84, t)),
      left = [],
      right = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      left.push([cx - half(t), foot - h * t]);
      right.unshift([cx + half(t), foot - h * t]);
    }
    const p = [...left, ...right],
      mouth = half(1),
      top = foot - h,
      sun = Math.sign(GX - cx) || 1;
    oval(cx - sun * w * 0.5, foot + 4, w * 1.6, h * 0.08, 'rgba(6,4,3,.7)');
    poly(p, '#6b4526');
    inside(p, () => {
      poly(p.map(([a, y]) => [a - sun * w * 0.95, y]), '#2a1c13');
      poly(p.map(([a, y]) => [cx + (a - cx) * 0.42 + sun * w * 0.62, y]), '#b9803f');
      dabs(p, 14, ['#8a5a2e', '#3a2617', '#d39a50'], h * 0.1, 0.35, 0.02);
      for (const t of [0.3, 0.68, 0.72]) pen(cx - w * 1.3, foot - h * t, cx + w * 1.3, foot - h * t + 3, 4, K, h * 0.05);
      hatch(p, 1.2, 15, h * 0.12, 1.8, K, 0.6, 0.35);
      const crack = cx + rr(-0.4, 0.4) * w;
      ink([[crack, top + h * 0.1], [crack + rr(-20, 20), top + h * 0.3], [crack + rr(-26, 26), top + h * 0.44]], 4, K);
    });
    line([...p, p[0]], h * 0.024, K);
    for (const m of [-1, 1]) {
      const at = (a, t) => [cx + m * a, foot - h * t],
        loop = Array.from({ length: 9 }, (_, i) => at(mouth * 0.95 + w * 0.42 * Math.sin((Math.PI * i) / 8) + w * 0.1 * (i / 8), 0.93 - 0.025 * i));
      line(loop, h * 0.075, K);
      line(loop, h * 0.036, m === sun ? '#b9803f' : '#5b3a22');
    }
    oval(cx, top, mouth * 1.2 + 5, mouth * 0.36 + 5, K);
    oval(cx, top, mouth * 1.2, mouth * 0.36, '#b9803f');
    oval(cx, top - 2, mouth * 0.98, mouth * 0.26, '#3a2617');
    for (let i = 0; i < 34; i++) {
      const u = rr(-1, 1);
      coin(cx + u * mouth * 0.9, top - rr(0, 1) * (1 - u * u) * h * 0.13, h * 0.034, R() < 0.3);
    }
    glow(cx, top - h * 0.04, h * 0.5, '255,200,90', 0.5);
  };
  [[316, 1000, 310], [540, 990, 310], [764, 1000, 310], [196, 1150, 300], [425, 1165, 300], [655, 1165, 300], [884, 1150, 300]].forEach(([a, y, h], i) => jar(a, y, h, 40 + i));
  seed(77);
  for (let i = 0; i < 90; i++) {
    const a = 560 + (R() + R() + R() - 1.5) * 560;
    coin(a, rr(1120, 1225), rr(9, 15), R() < 0.3);
  }
  glow(GX, 830, 620, '255,196,90', 0.32);
}

function lamp(x) {
  const K = '#0a1016',
    FX = 610,
    FY = 706,
    tone = ramp([[0, K], [0.25, '#1a2a38'], [0.5, '#3a5668'], [0.74, '#93a79c'], [0.9, '#f0dc9c'], [1, '#fff8dc']]);
  field(0, TALL, (a, y) => {
    const d = Math.hypot(a - FX - 130, y - FY) / 640,
      n = fbm(a / 110, y / 80, 5, 5) - 0.5,
      fine = fbm(a / 12, y / 12, 8, 3) - 0.5;
    return tone(stepped(cl(0.8 - d * 0.82 + n * 0.3 + fine * 0.07), 7));
  });
  seed(4);
  for (let y = 60; y < 1300; y += 84)
    for (let a = -60 + (((y / 84) | 0) % 2) * 95; a < W; a += 190) {
      if (R() < 0.25) continue;
      pen(a + rr(-6, 6), y + rr(-5, 5), a + 190, y + rr(-6, 6), rr(1.4, 3.6), K, rr(-3, 3));
      if (R() < 0.7) pen(a, y, a + rr(-4, 4), y + 84, rr(1.2, 3), K);
    }
  const niche = (r, foot) => {
    x.beginPath();
    x.moveTo(FX - r, foot);
    x.lineTo(FX - r, 620);
    x.quadraticCurveTo(FX - r, 430, FX, 350);
    x.quadraticCurveTo(FX + r, 430, FX + r, 620);
    x.lineTo(FX + r, foot);
    x.closePath();
  };
  niche(258, 930);
  x.fillStyle = K;
  x.fill();
  x.save();
  niche(240, 922);
  x.clip();
  field(340, 940, (a, y) => {
    const d = Math.hypot(a - FX - 130, y - FY) / 380;
    return tone(stepped(cl(1.06 - d * 0.6 + (fbm(a / 60, y / 40, 25, 4) - 0.5) * 0.3), 6));
  });
  poly([[FX - 260, 340], [FX - 190, 430], [FX - 176, 930], [FX - 260, 930]], '#1a2a38');
  poly([[FX - 196, 420], [FX - 176, 440], [FX - 164, 930], [FX - 184, 930]], '#f0dc9c');
  hatch([[FX - 176, 400], [FX + 240, 400], [FX + 240, 900], [FX - 176, 900]], 1.3, 40, 60, 2, '#6d7f78', 0.6, 0.35);
  x.restore();
  const shelf = [[FX - 300, 918], [FX + 300, 914], [FX + 312, 966], [FX - 312, 972]];
  poly(shelf, '#3a5668');
  poly([[FX - 300, 918], [FX + 300, 914], [FX + 302, 930], [FX - 302, 934]], '#fff8dc');
  ink([...shelf, shelf[0]], 7, K);
  oval(FX + 6, 912, 150, 16, 'rgba(10,16,22,.6)');
  x.fillStyle = K;
  x.beginPath();
  x.moveTo(FX - 132, 826);
  x.bezierCurveTo(FX - 60, 846, FX + 90, 846, FX + 150, 806);
  x.bezierCurveTo(FX + 160, 868, FX + 80, 912, FX, 912);
  x.bezierCurveTo(FX - 70, 912, FX - 118, 880, FX - 132, 826);
  x.fill();
  x.fillStyle = '#93a79c';
  x.beginPath();
  x.moveTo(FX - 112, 838);
  x.bezierCurveTo(FX - 50, 856, FX + 60, 856, FX + 118, 832);
  x.bezierCurveTo(FX + 30, 884, FX - 60, 888, FX - 112, 838);
  x.fill();
  pen(FX - 118, 834, FX + 134, 818, 6, '#fff8dc', 18);
  x.strokeStyle = K;
  x.lineWidth = 20;
  x.beginPath();
  x.ellipse(FX - 142, 850, 36, 30, 0, 0, TAU);
  x.stroke();
  x.strokeStyle = '#93a79c';
  x.lineWidth = 8;
  x.stroke();
  const flame = (k, c) => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(FX + 140, 812);
    x.bezierCurveTo(FX + 140 - 74 * k, 800 - 60 * k, FX + 140 - 20 * k, 812 - 130 * k, FX + 132, 812 - 250 * k);
    x.bezierCurveTo(FX + 140 + 26 * k, 812 - 150 * k, FX + 140 + 76 * k, 800 - 80 * k, FX + 140, 812);
    x.fill();
  };
  flame(1.08, K);
  flame(1, '#e8842c');
  flame(0.76, '#ffc65a');
  flame(0.5, '#fffbe4');
  const table = [[-10, 1130], [W + 10, 1090], [W + 10, TALL], [-10, TALL]];
  poly(table, '#1a2a38');
  hatch(table, -0.04, 26, 200, 3, '#3a5668', 0.8, 0.6);
  hatch(table, -0.04, 34, 160, 3, K, 0.8, 0.5);
  ink([[-10, 1130], [W + 10, 1090]], 8, K);
  pen(300, 1122, 1000, 1096, 5, '#f0dc9c');
  const page = (a, b) => {
    poly(a, b);
    ink([...a, a[0]], 6, K);
  };
  page([[250, 1150], [470, 1082], [700, 1130], [480, 1206]], '#5f4a36');
  page([[262, 1132], [472, 1066], [478, 1190], [262, 1146]], '#93a79c');
  page([[262, 1126], [468, 1060], [688, 1108], [480, 1184]], '#f0dc9c');
  for (let i = 0; i < 7; i++) {
    pen(300 + i * 24, 1122 - i * 7.4, 460 + i * 24, 1154 - i * 7.4, 2.6, '#6d6a50');
  }
  glow(FX + 138, 730, 560, '255,214,130', 0.5);
}

function mosul(x) {
  const K = '#021417',
    MX = 330,
    MY = 330,
    HY = 720,
    tone = ramp([[0, '#03181d'], [0.3, '#0a3a42'], [0.55, '#17666a'], [0.8, '#4fae9f'], [1, '#c9f5dc']]);
  field(0, HY + 10, (a, y) => {
    const d = Math.hypot(a - MX, (y - MY) * 1.05) / 760,
      w = fbm(a / 260, y / 140, 3, 3),
      c = fbm(a / 280 + w, y / 90 + w, 9, 5);
    return tone(stepped(cl(0.88 - d * 0.85 - smooth(0.45, 0.62, c) * 0.3 + (fbm(a / 12, y / 12, 8, 2) - 0.5) * 0.05), 6, 0.75));
  });
  oval(MX, MY, 104, 104, '#f3fff0');
  seed(3);
  for (let i = 0; i < 9; i++) oval(MX + rr(-60, 60), MY + rr(-60, 60), rr(8, 26), rr(6, 18), '#cdeedd', rr(0, 3));
  for (let i = 0; i < 34; i++) {
    const y = rr(230, 640),
      a = rr(-200, 900);
    pen(a, y, a + rr(160, 520), y + rr(-22, 14), rr(2, 14), R() < 0.75 ? '#0a3a42' : '#4fae9f', rr(-10, 10));
  }
  glow(MX, MY, 430, '180,255,220', 0.5);
  seed(9);
  for (let i = 0; i < 26; i++) {
    const a = rr(380, 1080),
      h = rr(130, 260),
      w = rr(40, 90);
    poly([[a, HY], [a, HY - h], [a + w, HY - h], [a + w, HY]], R() < 0.5 ? '#07313a' : '#0a3f47');
    pen(a, HY - h + 2, a + w, HY - h + 2, 2.5, '#6fc9b4');
    if (R() < 0.5) poly([[a + w * 0.4, HY - h + 22], [a + w * 0.55, HY - h + 22], [a + w * 0.55, HY - h + 42], [a + w * 0.4, HY - h + 42]], '#ffd98a');
  }
  wall({ x0: 395, x1: 1190, y: HY + 8, h: 112, n: 9, dark: '#04262d', mid: '#0c4850', lit: '#4fae9f', line: K, shine: '#e6ffe9', side: -1 }, 11);
  const bank = [[-10, HY + 20]];
  for (let a = -10; a < 420; a += 12) bank.push([a, HY - 46 * fbm(a / 90, 1, 6, 4) + 6]);
  poly([...bank, [420, HY + 20]], '#04262d');
  field(HY + 6, TALL, (a, y) => {
    const k = (y - HY) / 580,
      n = fbm(a / (120 + k * 200), y / (8 + k * 26), 21, 4) - 0.5,
      m = Math.exp(-(((a - MX - (y - HY) * 0.1) / (70 + k * 190)) ** 2));
    return tone(stepped(cl(0.4 - k * 0.32 + n * 0.5 + m * (0.55 - k * 0.2)), 6, 0.75));
  });
  seed(30);
  for (let i = 0; i < 150; i++) {
    const k = Math.pow(R(), 1.5),
      y = HY + 14 + k * 500,
      bright = R() < 0.55,
      a = bright ? MX + (y - HY) * 0.1 + (R() + R() - 1) * (90 + k * 200) : rr(-60, W),
      l = 20 + k * 110;
    pen(a - l, y, a + l, y + rr(-3, 3), 1.2 + k * 5, bright ? '#e6ffe9' : R() < 0.5 ? K : '#2b8580', rr(-4, 4));
  }
  for (let i = 0; i < 14; i++) {
    const l = rr(60, 170);
    for (let k = 0; k < 5; k++) pen(410 + i * 48 + rr(0, 20), HY + 16 + (k * l) / 5, 450 + i * 48 + rr(0, 26), HY + 16 + (k * l) / 5, rr(3, 7), '#04262d');
  }
  seed(41);
  const hull = [[520, 1010], [600, 1062], [720, 1086], [860, 1078], [965, 1020], [1000, 985], [978, 1080], [900, 1142], [760, 1162], [630, 1138], [552, 1078]];
  oval(770, 1165, 270, 34, 'rgba(2,20,23,.7)');
  poly([[520, 1010], [600, 1030], [740, 1040], [880, 1030], [1000, 985], [965, 1020], [860, 1078], [720, 1086], [600, 1062]], '#03181d');
  poly(hull, '#0c4850');
  inside(hull, () => {
    poly([[520, 1010], [600, 1062], [700, 1084], [690, 1170], [540, 1100]], '#4fae9f');
    for (let r = 1; r < 4; r++) ink(hull.slice(0, 6).map(([a, b]) => [a + (760 - a) * 0.06 * r, b + r * 22]), 3.4, K);
    for (let i = 0; i < 40; i++) {
      const a = rr(540, 980),
        y = rr(1030, 1160);
      pen(a, y, a + rr(20, 70), y + rr(-4, 6), rr(1, 3), K);
    }
  });
  for (let m = 0; m < 2; m++) ink([...hull, hull[0]], 5, K);
  ink([[600, 1034], [740, 1044], [880, 1034]], 4, K);
  pen(524, 1012, 760, 1086, 4, '#e6ffe9', -20);
  for (const a of [660, 790]) {
    const seat = [[a, 1066], [a + 30, 1038], [a + 60, 1040], [a + 34, 1072]];
    poly(seat, '#17666a');
    ink([...seat, seat[0]], 3, K);
  }
  pen(900, 1100, 1100, 880, 7, K);
  pen(902, 1096, 1092, 886, 2.5, '#6fc9b4');
  seed(50);
  for (let i = 0; i < 70; i++) {
    const a = rr(-30, 470) * (R() < 0.7 ? 0.75 : 1),
      h = rr(140, 470) * (1 - a / 760),
      b = rr(-60, 60);
    pen(a, 1320, a + b + 40, 1300 - h, rr(4, 10), K, rr(-30, 30));
    if (R() < 0.35) pen(a + b + 34, 1310 - h, a + b + 46, 1250 - h, rr(9, 14), K);
    if (R() < 0.4) pen(a - 3, 1300, a + b + 34, 1310 - h, 2, '#4fae9f', rr(-26, 26));
  }
}

function nasibin(x) {
  const K = '#26101f',
    LX = 760,
    LY = 640,
    HY = 690,
    LIT = '#ffc9a8',
    tone = ramp([[0, '#3a1b36'], [0.3, '#7a3f5e'], [0.55, '#c0737c'], [0.8, '#f0ae9a'], [1, '#ffe6c8']]);
  field(0, HY + 10, (a, y) => {
    const d = Math.hypot((a - LX) * 0.8, (y - LY) * 1.1) / 760,
      c = fbm(a / 330, y / 210, 3, 3),
      b = fbm(a / 210 + c * 2, y / 150 + c * 2, 14, 5),
      under = smooth(0.47, 0.53, b + (1 - y / HY) * 0.06) * (0.22 + 0.25 * fbm(a / 60, y / 40 + c, 9, 3)),
      edge = smooth(0.5, 0.62, fbm(a / 210 + c * 2 + 0.12, y / 150 + c * 2 + 0.2, 14, 5));
    return tone(stepped(cl(0.98 - d * 0.85 + (edge - 0.4) * 0.22 - under * 0.6), 7, 0.85));
  });
  seed(4);
  for (let i = 0; i < 26; i++) {
    const y = rr(420, 650),
      a = rr(-200, 900);
    pen(a, y, a + rr(200, 560), y + rr(-16, 10), rr(2, 10), R() < 0.5 ? '#a85f72' : '#ffd9bb', rr(-6, 6));
  }
  manhwa.ridge(HY, 230, 31, '#a85f72', '#8d4c66', HY + 20);
  manhwa.ridge(HY + 16, 120, 47, '#7a3f5e', '#5d2c4b', HY + 20);
  field(HY, TALL, (a, y) => {
    const k = (y - HY) / 610,
      z = 1 / (k + 0.12),
      n = fbm((a * z) / 330, z * 7, 61, 4) - 0.5,
      d = Math.abs(a - LX + k * 200) / (420 + k * 700);
    return tone(stepped(cl(0.78 - k * 0.6 - d * 0.3 + n * 0.42), 6, 0.85));
  });
  seed(22);
  for (let i = 0; i < 170; i++) {
    const k = Math.pow(R(), 1.6),
      y = HY + 6 + k * 560,
      a = rr(-60, W),
      l = 16 + k * 120;
    pen(a - l, y, a + l, y + rr(-3, 3) - k * 6, 1 + k * 4, R() < 0.7 ? '#5d2c4b' : '#f0ae9a', rr(-5, 5));
  }
  wall({ x0: 470, x1: 905, y: HY + 22, h: 62, n: 9, dark: '#4a2140', mid: '#7a3f5e', lit: '#f0ae9a', line: K, shine: '#fff0d8', side: 1 }, 12);
  x.fillStyle = '#ffe6c8';
  x.beginPath();
  x.moveTo(690, HY + 22);
  x.bezierCurveTo(620, 760, 840, 790, 740, 850);
  x.bezierCurveTo(600, 930, 420, 980, 470, 1300);
  x.lineTo(820, 1300);
  x.bezierCurveTo(700, 1010, 900, 920, 880, 850);
  x.bezierCurveTo(870, 790, 680, 770, 712, HY + 22);
  x.fill();
  seed(24);
  for (let i = 0; i < 46; i++) {
    const k = Math.pow(R(), 0.7),
      y = 800 + k * 480,
      a = L(790, 630, k);
    pen(a - 20 - k * 60 + rr(-20, 20), y, a + 20 + k * 60 + rr(-20, 20), y + rr(-5, 5), 1 + k * 3, '#c0737c');
  }
  const column = (a, y, h, w, s) => {
    seed(s);
    poly([[a - w, y], [a + w, y], [a - w * 1.5 - h * 0.7, y + h * 0.4], [a - w * 3.5 - h * 0.7, y + h * 0.38]], 'rgba(38,16,31,.55)');
    const top = [];
    for (let i = 0; i <= 8; i++) top.push([a - w + (2 * w * i) / 8, y - h + rr(-w * 0.7, w * 0.7) * (i % 8 ? 1 : 0.15)]);
    const p = [[a - w, y], ...top, [a + w, y]];
    poly(p, '#7a3f5e');
    inside(p, () => {
      poly([[a + w * 0.25, y], [a + w * 0.25, y - h * 1.2], [a + w, y - h * 1.2], [a + w, y]], LIT);
      poly([[a - w, y], [a - w, y - h * 1.2], [a - w * 0.4, y - h * 1.2], [a - w * 0.4, y]], '#3a1b36');
      for (let i = 0; i < 6; i++) pen(a - w + w * 0.36 * i, y - h * 1.1, a - w + w * 0.36 * i, y, Math.max(1.4, w * 0.07), K);
      for (let i = 0; i < h / 26; i++) {
        const q = y - R() * h;
        pen(a + rr(-w, w * 0.4), q, a + rr(0, w), q + rr(-6, 6), rr(1, 3.4), K);
      }
      for (let q = y - h * 0.33; q > y - h; q -= h * 0.33) pen(a - w, q, a + w, q + 3, 3.4, K);
    });
    for (let m = 0; m < 2; m++) ink([...p, p[0]], Math.max(2.4, w * 0.11), K);
    const base = [[a - w * 1.5, y + w * 0.5], [a - w * 1.4, y - w * 0.3], [a + w * 1.4, y - w * 0.3], [a + w * 1.5, y + w * 0.5]];
    poly(base, '#5d2c4b');
    poly([[a + w * 0.5, y + w * 0.5], [a + w * 0.45, y - w * 0.3], base[2], base[3]], LIT);
    ink([...base, base[0]], Math.max(2.4, w * 0.1), K);
  };
  [[965, 790, 150, 17], [1030, 812, 92, 18], [300, 800, 170, 18], [900, 1010, 420, 46], [200, 1080, 640, 62]].forEach((each, i) => column(...each, 71 + i));
  seed(80);
  const drum = [[640, 1130], [770, 1100], [812, 1140], [806, 1196], [676, 1232], [634, 1186]];
  poly([[600, 1240], [640, 1180], [806, 1196], [700, 1262]], 'rgba(38,16,31,.55)');
  poly(drum, '#7a3f5e');
  oval(790, 1150, 29, 53, K, -0.25);
  oval(790, 1150, 24, 48, LIT, -0.25);
  for (let i = 0; i < 6; i++) pen(640 + i * 2, 1140 + i * 14, 770, 1106 + i * 16, 2.4, K);
  ink([[770, 1100], [640, 1130], [634, 1186], [676, 1232], [800, 1198]], 6, K);
  seed(90);
  for (let i = 0; i < 60; i++) {
    const a = rr(0, W),
      y = rr(1080, 1290);
    pen(a, y, a + rr(-14, 14), y - rr(20, 80), rr(1.5, 4), K, rr(-6, 6));
  }
  glow(LX, LY, 560, '255,220,180', 0.35);
}

function ammuriyah(x) {
  const K = '#0c1420',
    tone = ramp([[0, '#1a2738'], [0.3, '#4a6178'], [0.55, '#8ba3b5'], [0.8, '#cfdde4'], [1, '#ffffff']]);
  field(0, TALL, (a, y) => {
    const c = fbm(a / 300, y / 180, 3, 3),
      b = fbm(a / 240 + c * 2.4, y / 110 + c * 1.8, 17, 5),
      d = Math.hypot(a - 250, y - 330) / 800;
    return tone(stepped(cl(0.86 - d * 0.5 - smooth(0.45, 0.62, b) * 0.42), 7, 0.85));
  });
  seed(4);
  for (let i = 0; i < 40; i++) {
    const y = rr(140, 620),
      a = rr(-200, 900);
    pen(a, y, a + rr(160, 480), y - rr(10, 70), rr(2, 12), R() < 0.6 ? '#6f8799' : '#ffffff', rr(-14, 14));
  }
  manhwa.ridge(800, 190, 5, '#8ba3b5', '#6f8799', 1100, 200);
  const crag = [[330, 1000], [372, 900], [430, 842], [452, 760], [520, 690], [560, 600], [1100, 560], [1100, 1060]];
  poly(crag, '#22324a');
  seed(15);
  inside(crag, () => {
    for (let i = 0; i < 120; i++) {
      const a = rr(340, 1090),
        y = rr(590, 1040),
        w = rr(26, 90),
        h = rr(40, 150);
      poly([[a, y], [a + w * 0.5, y - h * 0.25], [a + w, y + h * 0.1], [a + w * 0.7, y + h], [a + w * 0.15, y + h * 0.7]], R() < 0.5 ? '#141e2e' : '#33475f');
      poly([[a, y], [a + w * 0.5, y - h * 0.25], [a + w * 0.42, y + h * 0.2], [a + w * 0.15, y + h * 0.7]], '#6f8799');
      pen(a - 4, y, a + w * 0.5, y - h * 0.25, rr(3, 8), '#ffffff');
      pen(a + w * 0.5, y - h * 0.25, a + w + 6, y + h * 0.1, rr(3, 9), '#ffffff');
    }
    for (let i = 0; i < 150; i++) {
      const a = rr(340, 1090),
        y = rr(590, 1020);
      pen(a, y, a + rr(-26, 10), y + rr(24, 110), rr(1.5, 6), K);
    }
  });
  ink(crag.slice(0, 7), 8, K);
  wall({ x0: 575, x1: 1190, y: 612, h: 172, n: 5, dark: '#141e2e', mid: '#33475f', lit: '#a9bdca', line: K, shine: '#ffffff', side: -1, slim: 0.85 }, 13);
  seed(17);
  for (let i = 0; i < 40; i++) {
    const a = rr(570, 1080),
      y = 612 - (a - 570) * 0.07;
    pen(a, y + rr(-4, 8), a + rr(30, 90), y + rr(-6, 6), rr(5, 11), '#ffffff');
  }
  const snow = [[-9, TALL + 9], [-9, 985]];
  for (let a = 0; a <= W + 9; a += 12) snow.push([a, 975 + 30 * Math.sin(a / 170) + 24 * fbm(a / 70, 1, 9, 3)]);
  snow.push([W + 9, TALL + 9]);
  poly(snow, '#eef4f6');
  seed(19);
  inside(snow, () => {
    for (let i = 0; i < 60; i++) {
      const a = rr(-100, W),
        y = rr(1000, 1300);
      pen(a, y, a + rr(120, 360), y + rr(-20, 24), rr(4, 20), R() < 0.6 ? '#c3d3dc' : '#ffffff', rr(-16, 16));
    }
  });
  x.fillStyle = '#8ba3b5';
  x.beginPath();
  x.moveTo(180, 1310);
  x.bezierCurveTo(260, 1180, 560, 1150, 520, 1080);
  x.bezierCurveTo(480, 1030, 380, 1040, 400, 1000);
  x.bezierCurveTo(430, 930, 500, 930, 520, 860);
  x.bezierCurveTo(535, 800, 600, 780, 620, 700);
  x.lineTo(634, 704);
  x.bezierCurveTo(620, 800, 560, 810, 552, 870);
  x.bezierCurveTo(540, 950, 450, 960, 440, 1000);
  x.bezierCurveTo(440, 1030, 590, 1030, 600, 1090);
  x.bezierCurveTo(610, 1180, 430, 1200, 390, 1310);
  x.fill();
  seed(33);
  const posts = [[600, 1118, 96], [710, 1140, 120], [830, 1168, 150], [970, 1204, 186]];
  for (let i = 0; i < 3; i++)
    for (const q of [0.3, 0.7]) {
      const [a, b, h] = posts[i],
        [c, d, g] = posts[i + 1];
      poly([[a, b - h * q - 7], [c, d - g * q - 9], [c, d - g * q + 9], [a, b - h * q + 7]], '#33475f');
      ink([[a, b - h * q - 7], [c, d - g * q - 9]], 3.4, K);
      ink([[a, b - h * q + 7], [c, d - g * q + 9]], 4, K);
      pen(a, b - h * q - 9, c, d - g * q - 12, 5, '#ffffff');
    }
  for (const [a, y, h] of posts) {
    const w = h * 0.075,
      p = [[a - w, y], [a - w * 0.8, y - h], [a + w * 0.3, y - h * 1.08], [a + w, y - h * 0.95], [a + w, y]];
    poly(p, '#22324a');
    poly([[a - w, y], [a - w * 0.8, y - h], [a - w * 0.2, y - h], [a - w * 0.3, y]], '#8ba3b5');
    for (let i = 0; i < 7; i++) pen(a + rr(-w, w), y - h * rr(0.5, 0.95), a + rr(-w, w), y - h * rr(0, 0.4), rr(1, 3), K);
    ink([...p, p[0]], 4, K);
    pen(a - w * 1.5, y - h * 1.03, a + w * 1.5, y - h * 1.03, h * 0.06, '#ffffff');
  }
  seed(40);
  for (let i = 0; i < 210; i++) {
    const a = rr(-20, W + 100),
      y = rr(120, 1240),
      k = Math.pow(R(), 3),
      l = 8 + k * 60;
    x.globalAlpha = rr(0.5, 1);
    pen(a, y, a - l, y + l * 0.45, 1.6 + k * 6, '#ffffff');
  }
  x.globalAlpha = 1;
}

function wadi(x) {
  const K = '#1b0f0c',
    HY = 760,
    sky = ramp([[0, '#124a52'], [0.4, '#2f8a86'], [0.7, '#94c9ae'], [1, '#fbf0cc']]),
    sand = ramp([[0, K], [0.3, '#6b3320'], [0.55, '#b9632f'], [0.8, '#eaa559'], [1, '#ffe2a6']]);
  field(0, HY, (a, y) => {
    const w = fbm(a / 340, y / 120, 3, 3),
      c = fbm(a / 340 + w * 2, y / 70 + w, 39, 5);
    return sky(stepped(cl(0.16 + (y / HY) * 0.8 + (w - 0.5) * 0.3 + (smooth(0.52, 0.6, c) - 0.3) * 0.2), 7));
  });
  field(HY - 40, TALL, (a, y) => {
    const k = (y - HY + 40) / 580,
      n = fbm(a / (120 + k * 260), y / (10 + k * 34), 71, 4) - 0.5;
    return sand(stepped(cl(0.95 - k * 0.5 + n * 0.42), 6));
  });
  const cliff = (points, s, lit) => {
    seed(s);
    poly(points, lit ? '#c9743a' : '#6b3320');
    const [x0, y0, x1, y1] = [Math.min(...points.map((q) => q[0])), Math.min(...points.map((q) => q[1])), Math.max(...points.map((q) => q[0])), Math.max(...points.map((q) => q[1]))];
    inside(points, () => {
      for (let i = 0; i < 90; i++) {
        const a = rr(x0, x1),
          w = rr(14, 60),
          y = rr(y0, y1);
        poly([[a, y], [a + w, y + rr(-16, 16)], [a + w * rr(0.7, 1.1), y1 + 20], [a - 6, y1 + 20]], lit ? (R() < 0.5 ? '#eaa559' : '#a8542a') : R() < 0.5 ? '#4a2118' : '#8a4527');
      }
      for (let i = 0; i < 14; i++) {
        const y = L(y0, y1, i / 14) + rr(-10, 10);
        pen(x0 - 20, y, x1 + 20, y + rr(-24, 24), rr(2, 6), K, rr(-10, 10));
        pen(x0 - 20, y + 9, x1 + 20, y + 9 + rr(-24, 24), rr(2, 7), lit ? '#ffe2a6' : '#b9632f', rr(-10, 10));
      }
      for (let i = 0; i < 90; i++) {
        const a = rr(x0, x1),
          y = rr(y0, y1);
        pen(a, y, a + rr(-12, 12), y + rr(40, 170), rr(2, 9), K, rr(-6, 6));
      }
    });
    ink(points, 8, K);
  };
  cliff([[330, 790], [350, 560], [420, 540], [450, 480], [560, 470], [580, 560], [660, 590], [690, 790]], 11, true);
  cliff([[-20, 860], [-20, 180], [90, 170], [130, 260], [220, 280], [250, 430], [330, 470], [350, 640], [420, 700], [430, 800]], 12, false);
  cliff([[1100, 900], [1100, 250], [960, 262], [930, 350], [850, 372], [820, 520], [730, 560], [710, 690], [640, 740], [640, 800]], 13, true);
  const tones = { dark: '#0f2a22', mid: '#2b5a3c', lit: '#c9b65a', line: K };
  [[455, 800, 120, 8], [505, 806, 150, -6], [560, 802, 130, 10], [610, 808, 165, -10], [410, 812, 150, -8], [668, 812, 150, 8], [720, 830, 200, 14], [350, 836, 210, -12]].forEach(([a, y, h, lean], i) => palm(a, y, h, lean, 30 + i, tones, 1));
  seed(20);
  const trail = [[500, 822], [560, 822], [650, 930], [800, 1060], [960, TALL], [330, TALL], [400, 1060], [470, 930]];
  poly(trail, '#ffe2a6');
  hatch(trail, 0.03, 24, 80, 3, '#b9632f', 0.7, 0.45);
  const post = [[196, 1240], [204, 890], [222, 872], [246, 884], [252, 1240]];
  poly([[200, 1236], [250, 1236], [40, TALL], [-60, TALL]], 'rgba(27,15,12,.6)');
  poly(post, '#6b3320');
  poly([[230, 1240], [230, 876], [246, 884], [252, 1240]], '#eaa559');
  hatch(post, 1.5, 22, 60, 2.6, K, 0.9, 0.6);
  ink([...post, post[0]], 7, K);
  const rope = (points, w) => {
    for (const [c, k] of [[K, 1], ['#eaa559', 0.62]]) {
      x.strokeStyle = c;
      x.lineWidth = w * k;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(...points[0]);
      x.bezierCurveTo(...points[1], ...points[2], ...points[3]);
      x.stroke();
    }
    for (let i = 1; i < 26; i++) {
      const t = i / 26,
        u = 1 - t,
        at = [0, 1].map((k) => u ** 3 * points[0][k] + 3 * u * u * t * points[1][k] + 3 * u * t * t * points[2][k] + t ** 3 * points[3][k]);
      pen(at[0] - w * 0.28, at[1] + w * 0.24, at[0] + w * 0.28, at[1] - w * 0.24, 2.4, K);
    }
  };
  for (const y of [948, 968, 988]) rope([[188, y], [205, y + 16], [240, y + 16], [262, y - 2]], 22);
  rope([[256, 984], [330, 1180], [420, 1240], [560, 1160]], 22);
  rope([[560, 1160], [650, 1100], [690, 1190], [600, 1214]], 22);
  seed(33);
  for (let i = 0; i < 70; i++) {
    const a = rr(-20, W),
      y = rr(1100, 1290),
      s = rr(6, 26);
    poly([[a - s, y], [a - s * 0.5, y - s * 0.8], [a + s * 0.5, y - s * 0.7], [a + s, y], [a, y + s * 0.2]], '#6b3320');
    poly([[a + s * 0.1, y - s * 0.76], [a + s * 0.5, y - s * 0.7], [a + s, y], [a + s * 0.3, y]], '#eaa559');
  }
}

function madinah(x) {
  const LX = 300,
    LY = 470,
    HY = 650,
    BOTTOM = TALL + 200,
    sky = ramp([[0, '#1d2a33'], [0.28, '#43535a'], [0.5, '#8d8880'], [0.72, '#d8bd96'], [0.88, '#f3dfb4'], [1, '#fdf4da']]),
    ground = ramp([[0, '#18222a'], [0.35, '#4b5558'], [0.65, '#a39482'], [0.88, '#ead2a4'], [1, '#fff6df']]),
    far = { dark: '#39434a', mid: '#5f625f', lit: '#e6c794', line: '#141018' },
    near = { dark: '#141a21', mid: '#33474f', lit: '#e9bd84', line: '#141018' };
  field(0, HY + 20, (a, y) => {
    const d = Math.hypot((a - LX) / 1.15, (y - LY) * 1.05) / 1000,
      w = fbm(a / 330, y / 170, 3, 3) * 1.6,
      c = fbm(a / 300 + w, y / 115 + w * 0.5, 11, 6),
      streak = fbm(a / 60 + w * 3, y / 34, 21, 3);
    return sky(cl(1.02 - d * 1.05 - smooth(0.42, 0.68, c) * 0.42 + (streak - 0.5) * 0.07));
  });
  const hills = (y, h, s, c0, c1, line) => {
    const p = [[-10, HY + 20]];
    for (let a = -10; a <= W + 10; a += 9) p.push([a, y - h * fbm(a / 260, 1, s, 5)]);
    p.push([W + 10, HY + 20]);
    const g = x.createLinearGradient(LX, 0, W, 0);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    poly(p, g);
    seed(s);
    hatch(p, 1.9, 15, 40, 1.4, line, 0.3, 0.5);
  };
  hills(HY - 20, 190, 41, '#dcbf96', '#8d7f7c', '#6e6266');
  hills(HY + 10, 130, 57, '#c7a37c', '#6d6268', '#4a4149');
  field(HY, TALL, (a, y) => {
    const k = (y - HY) / (BOTTOM - HY),
      z = 1 / (k + 0.06),
      d = Math.abs((a - LX) / (200 + k * 900)),
      n = fbm((a * z) / 260, z * 9, 71, 4),
      c = fbm((a * z) / 60 + n * 2, z * 32, 81, 3);
    return ground(cl(0.98 - k * 0.62 - d * 0.38 + (n - 0.5) * 0.3 + (c - 0.5) * 0.22));
  });
  seed(14);
  const crust = Array.from({ length: 40 }, (_, j) =>
    Array.from({ length: 64 }, (_, i) => {
      const u = (i - 32) * 0.17 + rr(-0.085, 0.085) + (j % 2) * 0.085,
        k = 1 / (0.33 + j * 0.075 + rr(-0.036, 0.036) + j * j * 0.006);
      return [LX + 90 + u * k * 560, HY + k * 300];
    }),
  );
  for (let j = 0; j < 39; j++)
    for (let i = 0; i < 63; i++) {
      const a = crust[j][i],
        w = cl(4.6 - j * 0.22, 0.7, 4.6) * rr(0.4, 1.2);
      for (const q of [crust[j][i + 1], crust[j + 1][i + (j % 2)]]) {
        if (R() > 0.88) continue;
        ink([a, [(a[0] + q[0]) / 2 + rr(-6, 6), (a[1] + q[1]) / 2 + rr(-3, 3)], q], w, '#2c2329', 0.75);
        x.globalAlpha = 0.55;
        pen(a[0], a[1] - w * 1.6, q[0], q[1] - w * 1.6, w * 0.55, '#fff3d2');
        x.globalAlpha = 1;
      }
    }
  const house = (a, y, w, h, deep, s) => {
    seed(s);
    const front = [[a, y], [a + rr(-2, 2), y - h], [a + w, y - h * rr(0.97, 1.02)], [a + w, y]],
      side = [[a, y], [a - deep, y - h * 0.05], [a - deep, y - h * 0.95], [a, y - h]];
    poly(front, '#4a4046');
    poly(side, '#f0d2a0');
    dabs(front, 60, ['#7c6861', '#2d2830', '#6a5a58'], h * 0.3, 0.45, 0.1);
    dabs(side, 24, ['#fff2d0', '#c99f70'], h * 0.25, 0.5, 1.4);
    hatch(front, 1.1, 9, 24, 1.2, '#1a161d', 0.55, 0.6);
    ink([...front, front[0]], 2.6);
    ink(side.slice(1), 2);
    const door = a + w * rr(0.3, 0.6);
    poly([[door, y], [door, y - h * 0.5], [door + w * 0.16, y - h * 0.5], [door + w * 0.16, y]], '#17131a');
  };
  [[560, 38, 150, 62, 26], [742, 50, 190, 88, 34], [470, 32, 70, 44, 16], [950, 42, 170, 66, 20]].forEach(([a, y, w, h, deep], i) => house(a, HY + y, w, h, deep, 4 + i));
  [[505, 34, 150, -8], [610, 36, 190, 10], [668, 38, 150, -6], [735, 44, 240, 14], [835, 46, 200, -12], [900, 48, 290, 18], [985, 46, 215, -8], [1050, 50, 270, 10], [60, 30, 130, 6], [120, 32, 170, -8], [178, 28, 120, 5]].forEach(([a, y, h, lean], i) =>
    palm(a, HY + y, h, lean, 30 + i, far),
  );
  field(HY - 230, HY + 200, (a, y) => {
    const d = Math.hypot((a - LX) / 620, (y - HY) / 150);
    return [250, 228, 182, cl(0.8 - d * 0.72) * (0.75 + 0.5 * fbm(a / 150, y / 40, 90, 3))];
  });
  const rock = (a, y, w, h, s, dir) => {
    seed(s);
    oval(a + w * 0.25 * dir, y + h * 0.24, w * 1.3, h * 0.24, 'rgba(12,16,22,.5)');
    const p = [];
    for (let i = 0; i < 9; i++) {
      const t = Math.PI + (Math.PI * i) / 8;
      p.push([a + Math.cos(t) * w * rr(0.8, 1.08), y + Math.sin(t) * h * rr(0.72, 1.1)]);
    }
    p.push([a + w * 0.95, y + h * 0.25], [a - w * 0.95, y + h * 0.25]);
    poly(p, '#1a1d23');
    const m = [a + rr(-0.25, 0.15) * w, y - h * rr(0.35, 0.55)],
      lit = dir > 0 ? p.slice(0, 5) : p.slice(4, 9).reverse();
    poly([...lit, m], '#4a4546');
    poly([lit[0], lit[1], lit[2], [L(m[0], lit[1][0], 0.35), L(m[1], lit[1][1], 0.35)]], '#a98663');
    dabs(p, 34, ['#39404a', '#14171d', '#5d5350'], w * 0.4, 0.5, 0.9);
    poly([m, ...(dir > 0 ? p.slice(4, 10) : [...p.slice(0, 5), p[10]])], 'rgba(20,16,23,.62)');
    hatch(p, dir > 0 ? 1.15 : 2, Math.max(6, h * 0.075), w * 0.34, Math.max(1, w * 0.011), '#0e0b10', 0.8, 0.55);
    for (const q of [p[4], [a + rr(-0.3, 0.3) * w, y + h * 0.2], lit[1]]) ink([m, q], w * 0.017);
    ink(p.slice(0, 9), Math.max(2, w * 0.024), '#0e0b10');
    for (let i = 0; i < 4; i++) pen(lit[i][0], lit[i][1] + 3, lit[i + 1][0], lit[i + 1][1] + 3, Math.max(1.2, w * 0.012), '#ffe0ac');
  };
  seed(200);
  const field0 = Array.from({ length: 120 }, (_, i) => {
    const k = Math.pow(R(), 1.5),
      left = R() < 0.36;
    return [k, left ? rr(-60, L(215, 40, k)) : rr(L(560, 900, Math.pow(k, 0.8)), W + 60), left ? -1 : 1, rr(0.8, 1.15), rr(0.55, 0.95), 1000 + i * 7];
  }).sort((a, b) => a[0] - b[0]);
  for (const [k, a, dir, wide, high, s] of field0) rock(a, HY + 70 + k * 760, (26 + k * 175) * wide, (26 + k * 175) * high, s, dir);
  palm(850, 1370, 850, -90, 77, near);
  seed(300);
  for (let i = 0; i < 120; i++) {
    const a = rr(-50, W),
      y = rr(260, 1260),
      l = rr(8, 46);
    x.globalAlpha = rr(0.25, 0.8);
    pen(a, y, a + l, y - l * 0.35, rr(0.8, 3), R() < 0.6 ? '#ffe9bd' : '#2a2229');
  }
  x.globalAlpha = 1;
  glow(LX, LY + 60, 820, '255,214,150', 0.34);
}

const DOOR = { K: '#0c100c', LIGHT: '#fff6c4', frame: [[430, 190], [700, 160], [700, 592], [430, 620]], hinge: 748 };
const doorTone = ramp([[0, DOOR.K], [0.35, '#1f281c'], [0.65, '#434a2c'], [0.88, '#8a8648'], [1, '#d9cc7c']]);

function room(x) {
  const { K, frame } = DOOR;
  field(0, TALL, (a, y) => {
    const dx = Math.max(430 - a, 0, a - 700),
      dy = Math.max(180 - y, 0, y - 610),
      d = Math.hypot(dx, dy * 1.1) / 520,
      v = 0.7 - d * 0.75 + (fbm(a / 140, y / 90, 5, 5) - 0.5) * 0.34 + (fbm(a / 14, y / 14, 8, 3) - 0.5) * 0.09;
    return doorTone(stepped(cl(v, 0, 0.8), 6, 0.6));
  });
  seed(4);
  for (let y = 30; y < 600; y += 78)
    for (let a = -60 + (((y / 78) | 0) % 2) * 100; a < 1100; a += 200) {
      if ((a > 230 && a < 730 && y > 110) || R() < 0.2) continue;
      pen(a + rr(-6, 6), y + rr(-6, 6), a + 200, y + rr(-6, 6), rr(1.4, 3.6), R() < 0.6 ? K : '#5e6338', rr(-3, 3));
      if (R() < 0.6) pen(a, y, a + rr(-4, 4), y + 78, rr(1.2, 3), K);
    }
  inside([[0, 640], [W, 590], [W, TALL], [0, TALL]], () =>
    field(580, TALL, (a, y) => {
      const n = fbm(a / 160, y / 34, 15, 5) - 0.5;
      return doorTone(stepped(cl(0.34 - ((y - 590) / 700) * 0.2 + n * 0.36), 6, 0.6));
    }),
  );
  inside(frame, () => {
    field(150, 630, (a, y) => {
      const n = fbm(a / 90, y / 50, 25, 4) - 0.5;
      return mixed(hex('#fff8d2'), hex('#e8d98e'), cl(Math.abs((y - 155) / 465 - 0.62) * 0.9 + n * 0.35));
    });
    const hill = (base, h, s, slope, c, line) => {
      const p = [[425, 650]];
      for (let a = 425; a <= 705; a += 5) p.push([a, base + (a - 430) * slope - h * fbm(a / 95, 1, s, 5)]);
      p.push([705, 650]);
      poly(p, c);
      seed(s);
      hatch(p, 1.2, 13, 32, 1.4, line, 0.65, 0.5);
    };
    hill(486, 130, 61, -0.05, '#d3c983', '#a39f5e');
    hill(528, 80, 66, -0.1, '#a9a662', '#7f7f45');
    x.fillStyle = '#fff8d8';
    x.beginPath();
    x.moveTo(588, 486);
    x.bezierCurveTo(530, 506, 560, 524, 598, 536);
    x.bezierCurveTo(646, 556, 560, 580, 500, 640);
    x.lineTo(640, 640);
    x.bezierCurveTo(640, 594, 710, 566, 646, 532);
    x.bezierCurveTo(600, 516, 566, 502, 596, 486);
    x.fill();
  });
  poly([[430, 190], [372, 162], [372, 646], [430, 620]], '#4c4e2a');
  poly([[700, 160], [748, 134], [748, 612], [700, 592]], K);
  poly([[372, 162], [430, 190], [700, 160], [748, 134], [748, 70], [350, 110]], '#1b2217');
  seed(9);
  for (let m = 0; m < 3; m++) {
    pen(372 + rr(-3, 3), 100, 372 + rr(-3, 3), 654, rr(4, 8), K);
    pen(748, 80, 748 + rr(-3, 3), 616, rr(5, 9), K);
    pen(340, 112 + rr(-4, 4), 770, 68 + rr(-4, 4), rr(5, 9), K);
  }
  grain(TALL);
}

function planks(p, line, straps) {
  const { K } = DOOR,
    [[x0, y0], [x1, y1], [, y2], [, y3]] = p;
  poly(p, '#141a13');
  for (let i = 0; i < 6; i++) {
    const t = i / 6,
      a = L(x0, x1, t),
      top = L(y0, y1, t),
      foot = L(y3, y2, t);
    for (let m = 0; m < 2; m++) pen(a + rr(-2, 2), top, a + rr(-2, 2), foot, rr(3, 5), K);
    pen(a + 6, top + 6, a + 6, foot - 8, 3, line);
  }
  for (const t of straps) {
    const a = L(y0, y3, t),
      b = L(y1, y2, t),
      strap = [[x0, a], [x1, b], [x1, b + 36], [x0, a + 34]];
    poly(strap, '#2a3122');
    ink([...strap, strap[0]], 4, K);
    pen(x0 + 4, a + 3, x1 - 4, b + 3, 3, '#a7a45c');
    for (let i = 0; i < 4; i++) oval(L(x0, x1, 0.14 + i * 0.24), L(a, b, 0.14 + i * 0.24) + 18, 6, 6, '#c2bb6e');
  }
  ink([...p, p[0]], 8, K);
}

function leaf() {
  seed(12);
  planks(DOOR.frame, '#4c5130', [0.14, 0.48, 0.8]);
  pen(431, 196, 431, 616, 4, '#d9cc7c');
  pen(434, 617, 698, 590, 4, '#fff6c4');
}

function swung() {
  seed(11);
  planks([[DOOR.hinge, 100], [985, 30], [985, 676], [DOOR.hinge, 612]], '#6d7040', [0.14, 0.48, 0.8]);
}

function daylight(x) {
  const beam = [[430, 620], [700, 590], [930, TALL], [10, TALL]],
    g = x.createLinearGradient(0, 590, 0, TALL);
  g.addColorStop(0, '#fff6c4');
  g.addColorStop(0.4, '#e3d483');
  g.addColorStop(1, '#8f8a49');
  poly([[430, 190], [372, 162], [372, 646], [430, 620]], '#f4e79c');
  pen(432, 191, 700, 161, 7, '#fffbe6');
  poly(beam, g);
  dabs(beam, 130, ['#fffbe0', '#c6b868', '#a8a058'], 120, 0.4, 0.02);
  seed(16);
  inside(beam, () => {
    for (let i = 0; i < 9; i++) for (let m = 0; m < 2; m++) pen(-40, 646 + i * i * 11 + rr(-3, 3), 1120, 598 + i * i * 11 + rr(-3, 3), 1.5 + i * 0.45, '#4c4e2a', rr(-4, 4));
    for (let i = -3; i <= 4; i++) pen(565 + i * 66, 600, 565 + i * 230 + rr(-20, 20), TALL + 10, 3.4, '#4c4e2a');
  });
  for (let i = 0; i < 22; i++) {
    const t = R(),
      a = L(430, 10, t),
      y = L(620, TALL, t);
    pen(a + 10, y, a - rr(20, 90), y + rr(-4, 8), rr(1, 5), R() < 0.5 ? '#e3d483' : '#8f8a49');
  }
  seed(30);
  for (let i = 0; i < 11; i++) {
    const a = rr(430, 690),
      w = rr(12, 60),
      shaft = x.createLinearGradient(0, 200, 0, 1050);
    shaft.addColorStop(0, 'rgba(250,236,160,.22)');
    shaft.addColorStop(1, 'rgba(200,190,110,0)');
    poly([[a, 190], [Math.min(700, a + w), 190], [L(565, a + w, 3.1) + 20, 1100], [L(565, a, 3.1), 1100]], shaft);
  }
  seed(41);
  for (let i = 0; i < 110; i++) {
    x.globalAlpha = rr(0.3, 0.95);
    const r = Math.pow(R(), 3) * 5 + 1;
    oval(rr(120, 960), rr(200, 1180), r, r, '#fff6c4');
  }
  x.globalAlpha = 1;
}

const IRON = { x: 590, y: 900, size: 0.82, hinge: [322, 1517] };
const atIron = ([a, y]) => [IRON.x + (a - 590) * IRON.size, IRON.y + (y - 1455) * IRON.size];

function forged(paint) {
  return (x) => {
    x.save();
    x.translate(IRON.x, IRON.y);
    x.scale(IRON.size, IRON.size);
    x.translate(-590, -1455);
    paint(x);
    x.restore();
  };
}

function band(cx, cy, rx, ry, turn, a0, a1, h, outer) {
  const { K } = DOOR,
    n = 40,
    top = [],
    foot = [];
  for (let i = 0; i <= n; i++) {
    const a = L(a0, a1, i / n),
      u = Math.cos(a) * rx,
      v = Math.sin(a) * ry,
      p = [cx + u * Math.cos(turn) - v * Math.sin(turn), cy + u * Math.sin(turn) + v * Math.cos(turn)];
    top.push(p);
    foot.unshift([p[0], p[1] + h]);
  }
  const whole = [...top, ...foot];
  poly(whole, '#1b2019');
  inside(whole, () => {
    for (let i = 0; i < n; i++) {
      const a = L(a0, a1, (i + 0.5) / n),
        facing = outer ? Math.sin(a) * -0.2 + Math.cos(a) * 0.55 : -Math.sin(a) * 0.8 - Math.cos(a) * 0.1,
        [p, q] = [top[i], top[i + 1]];
      poly([p, q, [q[0] + 1, q[1] + h], [p[0], p[1] + h]], facing > 0.42 ? '#8b8a5a' : facing > 0.05 ? '#4b5140' : '#20271f');
    }
    hatch(whole, 1.4, 17, h * 0.4, 2, K, 0.6, 0.3);
    dabs(whole, 40, ['#6d6c46', '#11160f', '#7d5a34'], 34, 0.5, 0.1);
  });
  for (let k = 0; k < 2; k++) {
    ink(top.filter((_, i) => i % 4 === 0), 7, K);
    ink(foot.filter((_, i) => i % 4 === 0), 8, K);
  }
  for (let i = 1; i < n - 1; i++) {
    const w = 2.5 + 5 * Math.sin((Math.PI * i) / n) * (0.7 + 0.3 * Math.sin(i * 1.7));
    poly([[top[i][0], top[i][1] + 7 - w / 2], [top[i + 1][0], top[i + 1][1] + 7 - w / 2], [top[i + 1][0], top[i + 1][1] + 7 + w / 2], [top[i][0], top[i][1] + 7 + w / 2]], '#fff3b4');
  }
  ink([top[0], foot[n]], 8, K);
  ink([top[n], foot[0]], 8, K);
}

function rivet(a, y, r) {
  oval(a, y, r + 9, r + 9, DOOR.K);
  oval(a, y, r, r, '#3a4230');
  oval(a + 4, y - 7, r * 0.72, r * 0.72, '#6d6c46');
  oval(a + 6, y - r * 0.5, r * 0.5, r * 0.2, '#fff6c4', 0.1);
}

const iron = forged((x) => {
  const { K } = DOOR;
  oval(630, 1650, 350, 130, 'rgba(12,16,12,.6)');
  seed(22);
  band(590, 1455, 262, 120, -0.06, 3, 6.35, 92, false);
  const links = Array.from({ length: 8 }, (_, i) => [296 - (7 - i) * 62, 1486 - (7 - i) * 63]);
  for (const [a, y] of links) oval(a + 20, y + 48, 70, 26, 'rgba(12,16,12,.6)', 0.6);
  links.forEach(([a, y], i) => {
    x.save();
    x.translate(a, y);
    x.rotate(0.8);
    x.scale(1, i % 2 ? 0.36 : 0.74);
    const ring = (w, c, from = 0, to = TAU) => {
      x.lineWidth = w;
      x.strokeStyle = c;
      x.beginPath();
      x.ellipse(0, 0, 66, 42, 0, from, to);
      x.stroke();
    };
    ring(46, K);
    ring(30, '#30372a');
    ring(12, '#7d7b48', 3.1, 5.4);
    x.translate(0, -7);
    ring(6, '#fff3b4', 3.7, 5.2);
    x.restore();
  });
});

const jaw = forged(() => {
  seed(23);
  band(560, 1547, 300, 150, 0.12, 3.02, 0.35, 96, true);
});

const pin = forged(() => {
  rivet(IRON.hinge[0], IRON.hinge[1], 46);
  rivet(852, 1489, 38);
});

function tornEdges() {
  seed(60);
  torn(70, 150, 1);
  torn(1262, 1180, -1, TALL);
}
