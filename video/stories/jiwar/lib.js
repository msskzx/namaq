const { seed, R, rr, L, smooth, fbm, ramp, field, stepped, pen, poly, oval, ink, inside, hatch, dabs, glow, TALL } = manhwa;

function lane(x) {
  const K = '#101a1c';
  const stone = ramp([[0, '#13282c'], [0.28, '#2c4f50'], [0.5, '#7c8068'], [0.74, '#e3bd86'], [1, '#fff0c8']]);
  const sky = ramp([[0, '#6f9a94'], [0.5, '#d8cf9f'], [1, '#fff6d6']]);
  const lit = (side, h, t) => (side > 0 ? h < 0.12 - t * 0.55 : side < 0 ? false : h > 0.25 && t < 0.62);
  const on = manhwa.alley({ at: [470, 640], far: 96, up: 1.5, down: 1.15, sky: (a, y) => sky(stepped(cl(0.2 + y / 560 + (fbm(a / 120, y / 50, 5, 4) - 0.5) * 0.4), 6)), wall: stone, ground: stone, lit, line: [K, '#a07d55'], s: 11 });
  const end = [[374, 752], [374, 496], [566, 496], [566, 752]];
  poly(end, '#f0d199');
  inside(end, () => manhwa.courses(374, 566, 510, 750, 26, 48, () => '#a07d55'));
  poly([[440, 752], [440, 610], [506, 610], [506, 752]], K);
  poly([[448, 752], [448, 620], [470, 620], [470, 752]], '#7a4a34');
  ink([...end, end[0]], 5, K);
  const door = (side, k0, k1, top) => {
    const p = [on(side, k0, 1.13), on(side, k0, top), on(side, k1, top), on(side, k1, 1.13)];
    poly(p, K);
    const q = (u, v) => {
      const k = L(k0 * 1.05, k1 * 0.96, u);
      return on(side, k, L(top + 0.05, 1.12, v));
    };
    for (let i = 0; i < 5; i++) {
      const r = [q(i / 5, 0), q((i + 0.92) / 5, 0), q((i + 0.92) / 5, 1), q(i / 5, 1)];
      poly(r, i % 2 ? '#6a4636' : '#7a5340');
      hatch(r, 1.55, 12, 90, 3, K, 0.7, 0.5);
    }
    for (const v of [0.18, 0.72]) {
      const r = [q(0, v), q(1, v), q(1, v + 0.07), q(0, v + 0.07)];
      poly(r, '#3a2a26');
      ink([...r, r[0]], 4, K);
      for (let i = 0; i < 5; i++) oval(...q(0.1 + i * 0.2, v + 0.035), 7, 7, '#e3bd86');
    }
    ink([...p, p[0]], 7, K);
  };
  door(-1, 236, 392, -0.12);
  door(1, 330, 480, -0.02);
  for (const [side, k, h] of [[-1, 200, -0.72], [-1, 262, -0.72], [-1, 340, -0.72], [1, 210, -0.9], [1, 280, -0.9], [1, 372, -0.9]]) {
    const [a, y] = on(side, k, h),
      r = k * 0.045,
      l = -side * k * 0.24;
    poly([[a, y - r], [a + l, y - r * 0.6], [a + l, y + r * 1.4], [a, y + r]], side > 0 ? '#a07d55' : '#2c4f50');
    oval(a + l, y + r * 0.4, r * 0.6, r, side > 0 ? '#fff0c8' : '#7c8068');
    ink([[a, y - r], [a + l, y - r * 0.6]], 4, K);
    ink([[a, y + r], [a + l, y + r * 1.4]], 4, K);
    pen(a, y + r, a + l * 0.4, y + r * 9, 7, K);
  }
  seed(31);
  manhwa.jar(850, 1130, 76, '#8a5a3c', '#e3bd86', K);
  manhwa.jar(950, 1166, 52, '#6a4636', '#c99a68', K);
  glow(470, 600, 480, '255,236,190', 0.32);
}

function road(x) {
  const K = '#160d10',
    HY = 470;
  manhwa.air(HY + 60, ramp([[0, '#152e3a'], [0.35, '#2f5a62'], [0.62, '#7f9a86'], [0.85, '#e8c98a'], [1, '#fff0c4']]), { s: 21, from: 0.05, to: 1, cloud: 0.55, sun: [330, 0.3], across: 340, tall: 80 });
  manhwa.ridge(HY + 6, 190, 71, '#56707a', '#34505c', HY + 90, 240);
  manhwa.ridge(HY + 40, 120, 38, '#4a3a44', '#2a2230', HY + 110, 190);
  const mid = (k) => 380 + 210 * Math.sin(k * 3.4 + 0.3) * (0.15 + k) + 60 * k,
    half = (k) => 5 + 135 * Math.pow(k, 1.5);
  const rust = ramp([[0, '#2a1216'], [0.3, '#6e2c22'], [0.55, '#b2562f'], [0.8, '#e39a55'], [1, '#ffdf9f']]);
  const at = manhwa.land({ from: HY + 40, mid, half, left: rust, right: rust, bed: ramp([[0, '#a85a38'], [0.5, '#eab06c'], [1, '#fff0c4']]), s: 61 });
  const cliff = (s, w, h, sd) => {
    seed(sd);
    const e = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      e.push([s < 0 ? -9 + t * w : W + 9 - t * w, HY + 70 + t * 60 - Math.pow(1 - t, 1.2) * h - (fbm(t * 7, 2, sd, 4) - 0.5) * 90 * (1 - t)]);
    }
    const p = [...e, [s < 0 ? -9 : W + 9, HY + 330]];
    poly(p, s < 0 ? '#5a2420' : '#8d4028');
    inside(p, () => {
      for (let i = 0; i < 26; i++) {
        const a = s < 0 ? rr(0, w) : W - rr(0, w),
          y = HY - h + rr(0, h + 180);
        poly([[a, y], [a + rr(30, 90), y + rr(-10, 20)], [a + rr(20, 70), y + rr(90, 220)], [a - rr(0, 30), y + rr(80, 200)]], s < 0 ? '#3a161a' : R() < 0.5 ? '#d9804a' : '#6e2c22');
      }
    });
    hatch(p, s < 0 ? 1.2 : 1.9, 15, 90, 3.4, K, 0.8, 0.55);
    ink(e, 6, K);
  };
  cliff(-1, 330, 260, 9);
  cliff(1, 420, 330, 10);
  seed(3);
  manhwa.stones(40, (t) => { const k = Math.pow(t, 0.8), s = R() < 0.5 ? -1 : 1; return [mid(k) + s * (half(k) + rr(0.05, 1) * (60 + 520 * k)), at(k), k]; }, (k) => 6 + k * 46, ['#4a1a1c', '#e8a868', K]);
  for (let i = 0; i < 60; i++) {
    const k = Math.pow(R(), 0.7),
      a = mid(k) + rr(-1, 1) * half(k) * 0.9,
      l = 20 + k * 90;
    pen(a, at(k), a + rr(-l, l) * 0.4, at(k) + l * 0.5, 1 + k * 4, '#a85a38', rr(-4, 4));
  }
  const bush = ['#33402a', '#5b6a34', '#1a2216', '#8d9a4a', '#d9c878', K];
  manhwa.acacia(700, at(0.09), 74, 5, bush);
  manhwa.acacia(200, at(0.16), 110, 6, bush);
  manhwa.acacia(880, at(0.4), 300, 8, bush);
  glow(330, HY - 10, 480, '255,226,160', 0.42);
}

function hearth(x) {
  const K = '#07060c';
  const night = ramp([[0, '#07060c'], [0.35, '#141a34'], [0.65, '#2b3560'], [1, '#6a6a94']]);
  manhwa.air(620, night, { s: 31, from: 0.05, to: 0.72, cloud: 0.5, across: 300, tall: 70 });
  manhwa.ridge(560, 180, 83, '#121630', '#07060c', 760, 260);
  const heat = ramp([[0, '#07060c'], [0.22, '#2a0d1c'], [0.45, '#76202a'], [0.68, '#d9502c'], [0.86, '#ff9f52'], [1, '#ffe9b4']]);
  field(690, TALL, (a, y) => {
    const d = Math.hypot((a - 590) / 1.5, (y - 985) * 1.5) / 420;
    return heat(stepped(cl(0.92 - d * 0.86 + (fbm(a / 130, y / 26, 14, 5) - 0.5) * 0.42), 7));
  });
  seed(12);
  const roof = [[-20, 250], [330, 330], [420, 372], [150, 400], [-20, 420]];
  poly([[-20, 380], [140, 390], [96, 1010], [-20, 1050]], '#1c1226');
  hatch([[-20, 380], [140, 390], [96, 1010], [-20, 1050]], 1.5, 14, 120, 4, '#76202a', 0.7, 0.4);
  poly(roof, '#241630');
  hatch(roof, 0.25, 12, 90, 3.4, K, 0.9, 0.6);
  ink([[-20, 250], [330, 330], [420, 372]], 8, K);
  pen(140, 392, 420, 374, 5, '#ff9f52');
  poly([[392, 370], [414, 368], [402, 940], [382, 940]], K);
  pen(410, 380, 400, 930, 6, '#d9502c');
  pen(420, 372, 860, 800, 4, K);
  for (const [a, y, r] of [[452, 1010, 62], [720, 1015, 70], [580, 1060, 66]]) {
    const p = [[a - r, y + r * 0.5], [a - r * 0.9, y - r * 0.3], [a - r * 0.2, y - r * 0.75], [a + r * 0.7, y - r * 0.5], [a + r, y + r * 0.45]];
    poly(p, '#2a1220');
    poly([[a - r * 0.2, y - r * 0.75], [a + r * 0.7, y - r * 0.5], [a + r * 0.3, y - r * 0.2], [a - r * 0.5, y - r * 0.3]], '#ff9f52');
    ink([...p, p[0]], 6, K);
  }
  const tongue = (a, y, w, h, bend, c) => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(a - w, y);
    x.bezierCurveTo(a - w * 1.2, y - h * 0.4, a + bend - w * 0.2, y - h * 0.5, a + bend, y - h);
    x.bezierCurveTo(a + bend + w * 0.1, y - h * 0.6, a + w * 1.3, y - h * 0.4, a + w, y);
    x.fill();
  };
  for (const [k, c] of [[1.12, K], [1, '#b3140f'], [0.8, '#f2371a'], [0.56, '#ff9a3d'], [0.32, '#fff1cc']]) for (const [a, w, h, b] of [[480, 40, 190, -34], [540, 52, 150, 10], [600, 56, 170, -12], [664, 46, 200, 30], [720, 34, 160, 40]]) tongue(a, 1046, w * k, h * k, b, c);
  const pot = [];
  for (let i = 0; i <= 12; i++) {
    const t = (i / 12) * Math.PI;
    pot.push([590 + Math.cos(t) * 216, 770 + Math.pow(Math.sin(t), 0.8) * 180]);
  }
  pot.push([392, 700], [788, 700]);
  poly(pot, '#1a0f1c');
  inside(pot, () => {
    poly([[380, 860], [800, 850], [760, 980], [420, 980]], '#76202a');
    poly([[430, 905], [750, 900], [700, 980], [470, 980]], '#d9502c');
    hatch(pot, 0.15, 13, 70, 4, K, 0.8, 0.5);
    poly([[380, 700], [412, 700], [424, 800], [470, 900], [420, 900], [370, 800]], '#3a4270');
  });
  ink([...pot, pot[0]], 9, K);
  poly([[368, 690], [812, 684], [806, 724], [376, 730]], '#3a2038');
  pen(372, 692, 808, 687, 8, '#8d86b8');
  ink([[368, 690], [812, 684], [806, 724], [376, 730], [368, 690]], 7, K);
  oval(590, 688, 214, 26, K);
  for (const s of [-1, 1]) {
    x.lineWidth = 20;
    x.strokeStyle = K;
    x.beginPath();
    x.ellipse(590 + s * 236, 742, 30, 40, 0, 0, TAU);
    x.stroke();
    x.lineWidth = 7;
    x.strokeStyle = '#d9502c';
    x.stroke();
  }
  seed(22);
  for (let i = 0; i < 26; i++) {
    const y = 660 - i * 17,
      a = 590 + Math.sin(i * 0.55) * (20 + i * 5);
    dabs([[a - 90, y - 30], [a + 90, y - 30], [a + 90, y + 30], [a - 90, y + 30]], 7, ['#6a6a94', '#8d86b8', '#3a4270'], 70, 0.3 * (1 - i / 28), -1.2);
  }
  const bowl = [[196, 1010], [486, 1004], [430, 1120], [380, 1146], [296, 1148], [246, 1122]];
  poly(bowl, '#6e3a24');
  inside(bowl, () => {
    poly([[390, 1000], [490, 1000], [440, 1150], [360, 1150]], '#ff9f52');
    hatch(bowl, 0.1, 12, 60, 3.4, K, 0.8, 0.5);
  });
  oval(341, 1007, 146, 34, K);
  oval(341, 1010, 132, 27, '#c9834a');
  dabs([[215, 990], [465, 990], [465, 1034], [215, 1034]], 60, ['#ffe9b4', '#ff9f52', '#8a4a2a'], 24, 0.8, 0.1);
  ink([...bowl, bowl[0]], 7, K);
  for (let i = 0; i < 34; i++) {
    const a = 600 + rr(-240, 300),
      y = rr(300, 960);
    pen(a, y, a + rr(4, 18), y - rr(10, 34), rr(2, 6), R() < 0.3 ? '#ffe9b4' : '#f2371a');
  }
  glow(590, 960, 620, '255,120,60', 0.4);
}

function makkah(x) {
  const K = '#120a20';
  manhwa.air(420, ramp([[0, '#2a1c50'], [0.3, '#5c3a7e'], [0.6, '#b8628c'], [0.82, '#f2a07c'], [1, '#ffe0a6']]), { s: 41, from: 0.02, to: 0.95, cloud: 0.5, sun: [760, 0.25] });
  manhwa.ridge(330, 230, 15, '#7a4a80', '#573466', 560, 260);
  manhwa.ridge(420, 210, 94, '#4a2c60', '#2c1a44', 640, 300);
  const ground = ramp([[0, '#1c1034'], [0.3, '#472a5a'], [0.55, '#8c4c6e'], [0.8, '#dc8a72'], [1, '#ffd49a']]);
  field(490, TALL, (a, y) => ground(stepped(cl(0.32 + smooth(300, 0, Math.abs(y - 800)) * 0.3 + (fbm(a / 150, y / 40, 12, 5) - 0.5) * 0.5), 6)));
  const slope = (s, sd, w, y0, y1) => {
    const e = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      e.push([s < 0 ? -9 + t * w : W + 9 - t * w, L(y0, y1, Math.pow(t, 0.8)) - (fbm(t * 6, 3, sd, 4) - 0.5) * 100 * (1 - t)]);
    }
    const p = [...e, [s < 0 ? -9 : W + 9, y1 + 80]];
    poly(p, s < 0 ? '#8c4c6e' : '#2c1a44');
    seed(sd);
    dabs(p, 90, s < 0 ? ['#dc8a72', '#ffd49a', '#472a5a'] : ['#472a5a', '#1c1034', '#573466'], 90, 0.8, s < 0 ? 0.8 : 2.3);
    hatch(p, s < 0 ? 0.9 : 2.2, 16, 80, 3.4, K, 0.8, 0.5);
    ink(e, 6, K);
  };
  slope(-1, 71, 420, 300, 640);
  slope(1, 72, 470, 250, 650);
  const rows = [];
  seed(41);
  for (let r = 0; r < 13; r++) {
    const k = r / 12,
      y = 530 + Math.pow(k, 1.35) * 830,
      size = 42 + k * 165;
    for (let a = 150 - k * 260 + rr(-30, 30); a < 950 + k * 260; ) {
      const w = size * rr(0.75, 1.35);
      rows.push([a, y + rr(-8, 8), w, size * rr(0.4, 0.75), size * rr(0.3, 0.48)]);
      a += w + size * rr(0.04, 0.3);
    }
  }
  const open = ([a, y, w, h, d]) => a + w > 300 && a < 800 && y > 716 && y - h - d < 930;
  const build = (r, i) => {
    const sunny = r[0] < 640;
    manhwa.house(r, { lean: (r[0] + r[2] / 2 - 540) * 0.08, front: ['#3a2354', '#472a5a', '#2c1a44'][i % 3], top: sunny ? '#dc8a72' : '#8c4c6e', side: '#f2a07c', court: sunny ? '#8c4c6e' : '#573466', line: K, rim: '#ffd49a', door: r[2] > 90 }, 200 + i);
    if (r[2] > 70 && i % 4 === 1) {
      const a = r[0] + r[2] * 0.62,
        y = r[1] - r[3] * 0.3;
      poly([[a, y], [a, y - r[3] * 0.3], [a + r[2] * 0.12, y - r[3] * 0.3], [a + r[2] * 0.12, y]], '#ffe0a6');
      glow(a + r[2] * 0.06, y - r[3] * 0.15, r[2] * 0.7, '255,200,120', 0.4);
    }
  };
  rows.forEach((r, i) => !open(r) && r[1] <= 830 && build(r, i));
  poly([[250, 940], [470, 868], [560, 896], [380, 962]], '#472a5a');
  manhwa.house([452, 900, 168, 196, 74], { lean: -34, front: '#2c1a44', top: '#ffd49a', side: '#dc8a72', court: '#f2a07c', line: K, rim: '#ffe0a6', holes: false }, 8);
  rows.forEach((r, i) => !open(r) && r[1] > 830 && build(r, i));
  glow(760, 330, 520, '255,206,150', 0.34);
}

function room(x) {
  const K = '#061114';
  const wall = ramp([[0, '#061114'], [0.25, '#0e2f33'], [0.48, '#23585a'], [0.68, '#a4793f'], [0.86, '#f2b75e'], [1, '#fff0bc']]);
  const near = (a, y) => Math.hypot((a - 800) / 1.1, y - 760) / 520;
  field(0, 880, (a, y) => wall(stepped(cl(0.98 - near(a, y) * 0.72 + (fbm(a / 120, y / 80, 6, 5) - 0.5) * 0.36), 7)));
  seed(4);
  manhwa.courses(-60, W, 60, 850, 74, 150, (a, y) => (near(a, y) < 0.75 ? '#76501f' : K));
  field(850, TALL, (a, y) => wall(stepped(cl(0.92 - Math.hypot((a - 800) / 1.5, (y - 1010) * 1.6) / 560 + (fbm(a / 200, y / 16, 22, 4) - 0.5) * 0.42), 7)));
  ink([[-10, 862], [W + 10, 846]], 7, K);
  const frame = [[150, 866], [150, 330], [470, 322], [470, 860]];
  poly(frame, K);
  for (let i = 0; i < 5; i++) {
    const a = 172 + i * 56,
      p = [[a, 862], [a, 350], [a + 52, 349], [a + 52, 861]];
    poly(p, ['#4a3a26', '#57452c', '#6a5432', '#7a6036', '#8d6c3a'][i]);
    seed(60 + i);
    for (let m = 0; m < 22; m++) {
      const q = a + rr(4, 48),
        y = rr(352, 820);
      pen(q, y, q + rr(-3, 3), y + rr(40, 160), rr(1, 3.2), R() < 0.7 ? '#2a2018' : K, rr(-4, 4));
    }
    ink([...p, p[0]], 4.5, K);
  }
  for (const y of [420, 760]) {
    const p = [[172, y], [452, y - 4], [452, y + 40], [172, y + 44]];
    poly(p, '#3a2c1c');
    pen(176, y + 4, 448, y, 5, '#f2b75e');
    ink([...p, p[0]], 5, K);
    for (let i = 0; i < 5; i++) oval(198 + i * 56, y + 20, 8, 8, '#d99a4a');
  }
  const bar = [[140, 590], [480, 582], [482, 624], [140, 632]];
  poly(bar, '#a4793f');
  pen(146, 594, 476, 587, 7, '#fff0bc');
  hatch(bar, 0, 9, 70, 2.6, K, 0.7, 0.4);
  ink([...bar, bar[0]], 7, K);
  poly([[470, 862], [470, 322], [506, 316], [506, 870]], '#f2b75e');
  ink([[470, 862], [470, 322], [506, 316], [506, 870], [470, 862]], 6, K);
  const mat = [[330, 960], [720, 948], [840, 1130], [270, 1146]];
  poly(mat, '#7a3a2c');
  inside(mat, () => {
    for (let i = -12; i < 16; i++) pen(520 + i * 28, 940, 545 + i * 40, 1160, 5, i % 2 ? '#e8a955' : '#3a1c1e');
    for (let y = 955; y < 1150; y += 22) pen(250, y + 4, 860, y - 4, 4, '#3a1c1e');
    for (const y of [978, 1112]) pen(270, y + 4, 850, y - 6, 9, '#fff0bc');
  });
  ink([...mat, mat[0]], 6, K);
  for (let i = 0; i < 26; i++) {
    pen(330 + i * 15.6, 958 - i * 0.4, 328 + i * 15.6 + rr(-3, 3), 940, 4, '#e8a955');
    pen(270 + i * 22.8, 1146 - i * 0.6, 268 + i * 23 + rr(-3, 3), 1168, 5, '#e8a955');
  }
  poly([[766, 1010], [850, 1006], [838, 780], [782, 780]], K);
  poly([[782, 1006], [808, 1005], [806, 782], [792, 782]], '#a4793f');
  poly([[720, 1018], [896, 1012], [872, 986], [744, 990]], '#3a2c1c');
  ink([[720, 1018], [896, 1012], [872, 986], [744, 990], [720, 1018]], 6, K);
  manhwa.lamp(810, 786, 1.1, [K, '#8d5a2c']);
  manhwa.flame(812, 752, 0.95, [K, '#e8762c', '#ffc65a', '#fffbe4']);
  glow(810, 690, 460, '255,190,100', 0.55);
}

function court(x) {
  const K = '#0a0a1c', CX = 540, CY = 790;
  const sky = ramp([[0, '#0d1030'], [0.4, '#1f2560'], [0.75, '#3f4590'], [1, '#7a6fb4']]);
  field(0, 480, (a, y) => {
    const w = fbm(a / 300, y / 120, 3, 3), c = fbm(a / 260 + w * 2, y / 60 + w, 9, 5);
    return sky(stepped(cl(0.12 + (y / 420) * 0.62 + (smooth(0.48, 0.56, c) - 0.4) * 0.3), 7));
  });
  manhwa.ridge(330, 250, 23, '#2a2c68', '#171a48', 520, 210);
  manhwa.ridge(400, 190, 41, '#1a1c4c', '#0e1030', 560, 150);
  x.fillStyle = '#10123a'; x.fillRect(0, 400, W, TALL);
  const lit = (d) => ramp([[0, '#23265e'], [0.45, '#5a3f6e'], [0.72, '#c9724a'], [1, '#ffd08a']])(cl(d));
  const css = (c) => `rgb(${c.map((v) => v | 0)})`;
  const lived = (row, i) => {
    const [a, y, w, h] = row,
      lean = (a + w / 2 - CX) * 0.1,
      near = cl(1 - Math.hypot((a + w / 2 - CX) / 1.1, y - CY) / 420),
      away = y > CY + 60;
    manhwa.house(row, { lean, front: away ? '#0d0f2e' : css(lit(near * 0.95)), top: away ? css(lit(0.1 + near * 0.35)) : '#383c80', side: css(lit(near * 1.2)), court: away ? '#1c1f54' : '#262a68', line: K, rim: away && near > 0.1 ? '#ffbf78' : '#8f8fd6', door: !away && w > 90 }, 100 + i);
  };
  const rows = [];
  seed(77);
  for (let r = 0; r < 11; r++) {
    const k = r / 10, y = 440 + Math.pow(k, 1.35) * 990, size = 78 + k * 175;
    for (let a = -80 + rr(-50, 30); a < W + 40; ) {
      const w = size * rr(0.75, 1.3), h = size * rr(0.42, 0.72), d = size * rr(0.32, 0.5);
      rows.push([a, y + rr(-10, 10), w, h, d]);
      a += w + size * rr(0.03, 0.16);
    }
  }
  const yard = [250, 830, 560, 985];
  const hits = ([a, y, w, h, d]) => a + w > yard[0] - 26 && a < yard[1] + 26 && y > yard[2] + 10 && y - h - d < yard[3] + 34;
  rows.forEach((r, i) => !hits(r) && r[1] <= yard[2] + 20 && lived(r, i));
  const back = [[290, 690], [290, 548], [790, 548], [790, 690]], floor = [[290, 690], [790, 690], [850, 975], [230, 975]];
  poly(back, '#ffcf86');
  poly(floor, '#f0a862');
  field(690, 975, (a, y) => { const d = Math.hypot(a - 560, (y - 760) * 1.3) / 330; return ramp([[0, '#7a3f3c'], [0.4, '#d97f4c'], [0.75, '#ffc87e'], [1, '#fff0c4']])(stepped(cl(1.05 - d * 0.7 + (fbm(a / 60, y / 20, 5, 4) - 0.5) * 0.4), 5)); }, 230, 850);
  poly([[230, 975], [290, 690], [200, 690], [150, 975]], '#10123a');
  poly([[850, 975], [790, 690], [880, 690], [930, 975]], '#10123a');
  const left = [[230, 975], [290, 690], [290, 548], [230, 815]], right = [[850, 975], [790, 690], [790, 548], [850, 815]];
  poly(left, '#c9724a'); poly(right, '#e58f55');
  seed(5);
  for (const p of [back, left, right]) { dabs(p, 40, ['#fff0c4', '#d97f4c', '#b85f45'], 60, 0.5, 0.03); }
  for (let y = 575; y < 690; y += 24) for (let a = 292 + (((y / 24) | 0) % 2) * 26; a < 780; a += 52) { if (R() < 0.7) pen(a, y, a + 50, y + rr(-2, 2), 2, '#9a4f40'); if (R() < 0.6) pen(a, y, a, y + 24, 1.8, '#9a4f40'); }
  poly([[418, 690], [418, 584], [488, 584], [488, 690]], K);
  poly([[426, 690], [426, 592], [444, 592], [444, 690]], '#3a2140');
  const mat = [[470, 745], [690, 745], [728, 880], [446, 880]];
  poly(mat, '#8d4a3b');
  inside(mat, () => { for (let i = -20; i < 20; i++) { pen(580 + i * 14, 740, 580 + i * 20, 890, 3, i % 2 ? '#e9b063' : '#5e2c38'); } for (let y = 750; y < 890; y += 15) pen(430, y, 740, y, 2.4, '#5e2c38'); });
  ink([...mat, mat[0]], 5, K);
  poly([[640, 640], [702, 640], [702, 652], [640, 652]], K);
  poly([[650, 640], [656, 622], [690, 620], [694, 640]], '#5e2c38');
  glow(690, 600, 330, '255,206,120', 0.75);
  glow(560, 800, 560, '255,160,80', 0.34);
  poly([[270, 556], [276, 530], [804, 530], [810, 556]], '#7d7cc4');
  poly([[230, 815], [290, 548], [272, 532], [196, 815]], '#5e5fae');
  poly([[850, 815], [790, 548], [808, 532], [884, 815]], '#5e5fae');
  for (const l of [[[270, 556], [276, 530], [804, 530], [810, 556], [270, 556]], [[230, 975], [230, 815], [290, 548]], [[850, 975], [850, 815], [790, 548]], [[196, 975], [196, 815], [272, 532]], [[884, 975], [884, 815], [808, 532]], [[290, 548], [290, 690], [790, 690], [790, 548]], [[290, 690], [230, 975]], [[790, 690], [850, 975]]]) ink(l, 5, K);
  poly([[190, 1050], [190, 936], [890, 936], [890, 1050]], '#0d0f2e');
  poly([[190, 936], [196, 912], [884, 912], [890, 936]], '#6d6cba');
  hatch([[190, 1050], [190, 936], [890, 936], [890, 1050]], 1.5, 12, 40, 2.4, '#262a68', 0.9, 0.5);
  pen(196, 911, 884, 911, 6, '#ffd08a');
  ink([[190, 936], [890, 936]], 5, K);
  rows.forEach((r, i) => !hits(r) && r[1] > yard[2] + 20 && lived(r, i));
}

function council(x) {
  const K = '#12130c';
  const wall = ramp([[0, '#12130c'], [0.25, '#33351c'], [0.5, '#74682e'], [0.74, '#d1a746'], [1, '#fff0ae']]);
  const sunny = (a, y) => a * 0.55 + y > 560 + (fbm(a / 40, y / 40, 15, 3) - 0.5) * 30 && a * 0.55 + y < 1240;
  field(0, 900, (a, y) => wall(stepped(cl((sunny(a, y) ? 0.84 : 0.27) + (fbm(a / 130, y / 80, 6, 5) - 0.5) * 0.36), 6)));
  seed(9);
  manhwa.courses(-80, W + 60, 40, 890, 84, 176, (a, y) => (sunny(a, y) ? '#94752f' : K));
  field(870, TALL, (a, y) => wall(stepped(cl((a < 640 - (y - 870) * 0.7 || a > 1190 - (y - 870) * 0.7 ? 0.74 : 0.3) + (fbm(a / 190, y / 18, 33, 4) - 0.5) * 0.5), 6)));
  ink([[-10, 880], [W + 10, 872]], 8, K);
  for (let i = 0; i < 4; i++) {
    const a = 80 + i * 250,
      p = [[a, 872], [a + 220, 870], [a + 250, 990], [a - 40, 996]];
    poly(p, ['#6a2f26', '#4a4a26', '#7a4a26', '#3a2a26'][i]);
    inside(p, () => {
      for (let m = -6; m < 14; m++) pen(a + m * 26, 866, a - 24 + m * 32, 1000, 5, m % 2 ? '#d1a746' : K);
      hatch(p, 0, 18, 80, 4, K, 0.7, 0.5);
    });
    ink([...p, p[0]], 6, K);
    const c = [[a + 20, 872], [a + 10, 800], [a + 50, 776], [a + 170, 774], [a + 206, 800], [a + 200, 872]];
    poly(c, ['#8d3a2c', '#5d5c2e', '#94602c', '#54342c'][i]);
    dabs(c, 40, ['#fff0ae', '#d1a746', K], 50, 0.5, 0.1);
    hatch(c, 1.2, 14, 50, 3.4, K, 0.8, 0.5);
    ink([...c, c[0]], 6, K);
  }
  const spears = [[250, 1010, 330, 330], [330, 1016, 372, 292], [420, 1010, 408, 344], [640, 1012, 700, 326], [724, 1018, 740, 296], [806, 1012, 786, 352]];
  for (const [a, y, b, z] of spears) {
    pen(b + 120, z + 40, b + 190, 872, 16, '#33351c');
    pen(a, y, a + 230, y + 60, 15, K);
  }
  for (const s of spears) manhwa.spear(...s, 8, [K, '#d1a746', '#fffbe0']);
  const shield = (cx, cy, r, turn) => {
    oval(cx + 34, cy + 20, r, r * 1.03, '#33351c', turn);
    oval(cx, cy, r, r * 1.03, K, turn);
    oval(cx - 3, cy - 3, r * 0.93, r * 0.96, '#7a4a26', turn);
    oval(cx - r * 0.2, cy - r * 0.2, r * 0.66, r * 0.7, '#a8743a', turn);
    x.lineWidth = 6;
    x.strokeStyle = K;
    for (const k of [0.72, 0.4]) {
      x.beginPath();
      x.ellipse(cx, cy, r * k, r * k * 1.03, turn, 0, TAU);
      x.stroke();
    }
    for (let i = 0; i < 10; i++) oval(cx + Math.cos((i / 10) * TAU) * r * 0.83, cy + Math.sin((i / 10) * TAU) * r * 0.85, 7, 7, '#fff0ae');
    oval(cx, cy, r * 0.17, r * 0.17, '#fff0ae');
    oval(cx + 4, cy + 4, r * 0.11, r * 0.11, '#94752f');
  };
  shield(540, 880, 112, 0.1);
  shield(912, 900, 96, -0.1);
  glow(260, 700, 620, '255,226,140', 0.26);
}

function knot(x) {
  const K = '#04100f';
  const back = ramp([[0, '#04100f'], [0.3, '#0d3230'], [0.55, '#1f5c55'], [0.78, '#5f9c86'], [1, '#d4ecc8']]);
  field(0, TALL, (a, y) => {
    const beam = smooth(230, 0, Math.abs(a * 0.7 + y * 0.72 - 860 + (fbm(a / 60, y / 60, 5, 3) - 0.5) * 50));
    return back(stepped(cl(0.2 + beam * 0.42 + (fbm(a / 170, y / 100, 8, 5) - 0.5) * 0.4), 7));
  });
  seed(6);
  hatch([[0, 0], [W, 0], [W, TALL], [0, TALL]], 2.35, 34, 130, 4, K, 0.45, 0.5);
  const cord = (points, w, from = 0, to = 1) => {
    const c = manhwa.curve(points),
      n = c.length,
      a = Math.floor(from * (n - 1)),
      b = Math.ceil(to * (n - 1)),
      part = c.slice(a, b + 1);
    const line = (width, colour) => {
      x.lineWidth = width;
      x.strokeStyle = colour;
      x.lineJoin = 'round';
      x.lineCap = 'butt';
      x.beginPath();
      part.forEach((p) => x.lineTo(...p));
      x.stroke();
    };
    line(w * 2 + 14, K);
    line(w * 2, '#9a7544');
    let gone = 0;
    for (let i = 1; i < part.length; i++) {
      const [x0, y0] = part[i - 1],
        [x1, y1] = part[i],
        l = Math.hypot(x1 - x0, y1 - y0) || 1,
        ux = (x1 - x0) / l,
        uy = (y1 - y0) / l;
      gone += l;
      if (gone < w * 0.62) continue;
      gone = 0;
      const q = (t, o) => [x1 + ux * t - uy * o, y1 + uy * t + ux * o],
        up = uy * 0.4 - ux > 0 ? 1 : -1;
      poly([q(-w * 0.5, -w * 0.96 * up), q(w * 0.1, -w * 0.96 * up), q(w * 0.55, 0), q(-w * 0.05, 0)], '#f4dca0');
      poly([q(-w * 0.05, 0), q(w * 0.55, 0), q(w * 0.9, w * 0.96 * up), q(w * 0.4, w * 0.96 * up)], '#5a3f28');
      pen(...q(-w * 0.6, -w), ...q(w * 0.6, w), 6, K, 5 * up);
      if (R() < 0.35) pen(...q(0, -w * up), ...q(rr(-16, 16), -w * up * rr(1.2, 1.5)), 2.4, '#f4dca0');
    }
  };
  const A = [[-60, 560], [160, 572], [380, 612], [560, 600], [700, 560], [800, 610], [810, 720], [720, 780], [560, 760], [380, 772], [160, 850], [-60, 880]];
  const B = A.map(([a, y]) => [1080 - a, y + 26]);
  cord(A, 46);
  cord(B, 46);
  cord(A, 46, 0.24, 0.42);
  cord(A, 46, 0.6, 0.78);
  cord(B, 46, 0.4, 0.55);
  glow(620, 520, 480, '220,245,210', 0.3);
}

function sky(x) {
  const K = '#0b1026';
  manhwa.air(980, ramp([[0, '#0a1030'], [0.3, '#1e3064'], [0.52, '#4b6a9c'], [0.72, '#a9b7bc'], [0.88, '#f6dca4'], [1, '#fffbe6']]), { s: 61, from: 0.04, to: 1.02, cloud: 0.42, sun: [560, 0.16], n: 9, across: 420, tall: 90 });
  manhwa.ridge(930, 170, 17, '#5a6a8c', '#3b4a72', 1080, 260);
  manhwa.ridge(985, 120, 63, '#2c3860', '#18204a', 1120, 220);
  x.fillStyle = '#131a40';
  x.fillRect(0, 1010, W, TALL);
  const rows = [];
  seed(19);
  for (let r = 0; r < 6; r++) {
    const k = r / 5,
      y = 1010 + Math.pow(k, 1.2) * 250,
      size = 48 + k * 90;
    for (let a = -40 + rr(-30, 20); a < W + 20; ) {
      const w = size * rr(0.8, 1.4);
      rows.push([a, y + rr(-6, 6), w, size * rr(0.4, 0.8), size * rr(0.28, 0.44)]);
      a += w + size * rr(0.02, 0.2);
    }
  }
  rows.forEach((r, i) => manhwa.house(r, { lean: (r[0] + r[2] / 2 - 560) * 0.05, front: '#18204a', top: '#6f7fa6', side: '#2c3860', court: '#3b4a72', line: K, rim: '#f6dca4', door: r[2] > 80 }, 300 + i));
  const [a, y] = [566, 1112];
  poly([[a - 60, y + 26], [a - 48, y - 22], [a + 52, y - 22], [a + 66, y + 26]], K);
  poly([[a - 50, y + 20], [a - 40, y - 16], [a + 44, y - 16], [a + 56, y + 20]], '#ffb760');
  poly([[a - 40, y - 16], [a - 40, y - 46], [a + 44, y - 46], [a + 44, y - 16]], '#ffe2a0');
  ink([[a - 40, y - 46], [a + 44, y - 46], [a + 44, y - 16], [a + 66, y + 26], [a - 60, y + 26], [a - 40, y - 16], [a - 40, y - 46]], 5, K);
  glow(a, y - 10, 190, '255,190,100', 0.7);
  glow(560, 900, 560, '255,240,200', 0.4);
}
