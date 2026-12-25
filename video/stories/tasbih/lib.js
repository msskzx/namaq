const { seed, R, rr, L, smooth, fbm, ramp, field, stepped, pen, poly, oval, ink, inside, hatch, dabs, glow, TALL } = manhwa;
const K = '#070b18',
  CX = 520,
  wall = ramp([[0, K], [0.25, '#13214a'], [0.5, '#2b4680'], [0.75, '#6f93bd'], [1, '#dcebf2']]);

function room(x) {
  field(0, TALL, (a, y) => {
    const n = fbm(a / 120, y / 80, 6, 5) - 0.5, d = Math.hypot(a - 230, y - 520) / 560;
    return wall(stepped(cl(0.24 + n * 0.3 + cl(0.3 - d * 0.3)), 7));
  });
  seed(4);
  manhwa.courses(-60, W, 70, 860, 72, 160, () => K);
  poly([[742, 180], [948, 172], [952, 400], [746, 404]], K);
  field(196, 388, (a, y) => ramp([[0, '#2b4680'], [0.5, '#6f93bd'], [1, '#f4f8ee']])(stepped(cl(1.15 - Math.hypot(a - 850, y - 270) / 130), 5)), 764, 932);
  oval(856, 268, 46, 46, '#fffdf0');
  for (const a of [790, 828, 868, 907]) pen(a, 186, a, 398, 7, K);
  ink([[742, 180], [948, 172], [952, 400], [746, 404], [742, 180]], 9, K); pen(736, 408, 962, 402, 11, '#dcebf2');
  const floor = [[-10, 850], [W + 10, 830], [W + 10, TALL], [-10, TALL]];
  poly(floor, '#13214a');
  field(836, TALL, (a, y) => wall(stepped(cl((a > 180 && a < 760 && y > 860 ? 0.58 : 0.24) + (fbm(a / 200, y / 16, 22, 4) - 0.5) * 0.5), 6)));
  ink([[-10, 850], [W + 10, 830]], 7, K);
  const n0 = [[120, 640], [120, 470], [150, 410], [215, 380], [280, 410], [310, 470], [310, 640]];
  poly(n0, K); poly([[136, 632], [136, 474], [162, 424], [215, 398], [268, 424], [294, 474], [294, 632]], '#a4532c');
  poly([[166, 632], [166, 500], [215, 430], [276, 490], [276, 632]], '#f0a24a');
  poly([[104, 632], [326, 632], [334, 658], [96, 660]], '#ffd48a'); ink([[104, 632], [326, 632], [334, 658], [96, 660], [104, 632]], 6, K);
  poly([[160, 600], [272, 596], [252, 632], [184, 632]], K); poly([[172, 606], [254, 603], [240, 624], [190, 625]], '#8d4a3b');
  poly([[90, 1060], [200, 930], [880, 920], [1010, 1060], [900, 1210], [160, 1215]], '#3a2a3c');
  const mat = [[90, 1060], [200, 930], [880, 920], [1010, 1060], [900, 1210], [160, 1215]];
  hatch(mat, 0.02, 17, 90, 5, '#a4774a', 0.9, 0.7); hatch(mat, 1.35, 30, 60, 3.4, K, 0.8, 0.6); ink([...mat, mat[0]], 6, K);
  oval(CX, 1102, 440, 118, K);
  seed(8);
  const flour = []; for (let i = 0; i < 60; i++) { const t = (i / 60) * TAU, r = 0.99 + (fbm(Math.cos(t) * 3 + 9, Math.sin(t) * 3 + 9, 44, 4) - 0.5) * 0.34; flour.push([CX + Math.cos(t) * 432 * r, 1090 + Math.sin(t) * 118 * r]); }
  poly(flour, '#a9bed6'); poly(flour.map(([a, y]) => [a - 12, y - 10]), '#f1f3ea');
  dabs(flour, 160, ['#a9bed6', '#ffffff', '#7e9cc0'], 26, 0.7, 0.1);
  side(985, 372, 104, 70, 21);
  oval(CX, 985, 372, 104, '#6f93bd');
  seed(24);
  for (let i = 0; i < 90; i++) {
    const u = rr(0, TAU),
      r = rr(0.8, 0.97),
      q = u + rr(0.05, 0.2);
    pen(CX + Math.cos(u) * 372 * r, 985 + Math.sin(u) * 104 * r, CX + Math.cos(q) * 372 * r, 985 + Math.sin(q) * 104 * r, rr(1.4, 4), R() < 0.7 ? '#2b4680' : K, 3);
  }
  for (let i = 0; i < 90; i++) {
    const u = rr(0.05, 0.95) * Math.PI,
      r = rr(0.86, 0.99),
      a = CX + Math.cos(u) * 372 * r,
      y = 985 + Math.sin(u) * 104 * r;
    pen(a, y, a + rr(-14, 14), y + rr(6, 26), rr(3, 8), '#f1f3ea');
  }
  manhwa.ink(Array.from({ length: 41 }, (_, i) => [CX + Math.cos((i / 40) * TAU) * 372, 985 + Math.sin((i / 40) * TAU) * 104]), 7, K);
}
function side(cy, rx, ry, t, s) {
  const body = [];
  for (let i = 0; i <= 40; i++) {
    const u = (i / 40) * Math.PI;
    body.push([CX + Math.cos(u) * rx, cy + t + Math.sin(u) * ry]);
  }
  body.push([CX - rx, cy], [CX + rx, cy]);
  poly(body, '#1a2c58');
  inside(body, () => {
    poly([[CX - rx, cy - 40], [CX - rx * 0.62, cy - 40], [CX - rx * 0.62, cy + t + ry], [CX - rx, cy + t + ry]], '#e08f4c');
    poly([[CX - rx * 0.62, cy], [CX - rx * 0.4, cy], [CX - rx * 0.4, cy + t + ry], [CX - rx * 0.62, cy + t + ry]], '#6a4a5e');
    poly([[CX + rx * 0.28, cy], [CX + rx * 0.66, cy], [CX + rx * 0.66, cy + t + ry], [CX + rx * 0.28, cy + t + ry]], '#6f93bd');
    seed(s);
    for (let i = 0; i < 120; i++) {
      const a = CX + rr(-rx, rx),
        y = cy + rr(0, t + ry);
      pen(a, y, a + rr(-8, 8), y + rr(14, 50), rr(1.4, 5), K, rr(-3, 3));
    }
  });
  ink([...body, body[0]], 8, K);
}
const upper = () => side(852, 312, 88, 92, 33);
function face() {
  const cy = 700,
    r = 312;
  oval(CX, cy, r, r, '#6f93bd');
  seed(36);
  for (let i = 0; i < 26; i++) {
    const u = (i / 26) * TAU + rr(-0.05, 0.05);
    pen(CX + Math.cos(u) * r * 0.36, cy + Math.sin(u) * r * 0.36, CX + Math.cos(u + 0.34) * r * 0.95, cy + Math.sin(u + 0.34) * r * 0.95, rr(5, 11), i % 3 ? '#2b4680' : K, 12);
  }
  for (const [u, q, k] of [[0.7, 0.62, 58], [2.6, 0.7, 44], [4.4, 0.6, 66], [5.6, 0.74, 36]]) {
    const a = CX + Math.cos(u) * r * q,
      y = cy + Math.sin(u) * r * q;
    poly(manhwa.curve([[-1, 0], [-0.3, -0.8], [0.7, -0.5], [1, 0.3], [0.1, 0.8], [-1, 0]], 6).map(([p, v]) => [a + p * k, y + v * k]), '#2b4680');
  }
  for (let i = 0; i < 120; i++) {
    const u = rr(0, TAU),
      q = Math.sqrt(R()) * r * 0.95;
    oval(CX + Math.cos(u) * q, cy + Math.sin(u) * q, rr(2, 6), rr(2, 6), K);
  }
  ink(Array.from({ length: 49 }, (_, i) => [CX + Math.cos((i / 48) * TAU) * (r - 3), cy + Math.sin((i / 48) * TAU) * (r - 3)]), 13, K);
}
function sheen() {
  const top = Array.from({ length: 60 }, (_, i) => [CX + Math.cos((i / 60) * TAU) * 308, 852 + Math.sin((i / 60) * TAU) * 84]);
  inside(top, () => {
    poly([[CX - 312, 764], [CX - 156, 764], [CX - 225, 940], [CX - 312, 940]], 'rgba(255,170,90,.72)');
    poly([[CX + 31, 764], [CX + 250, 764], [CX + 140, 940], [CX - 94, 940]], 'rgba(232,244,250,.5)');
  });
  ink(top.slice(0, 31), 7, K);
}
function eye() {
  seed(51);
  oval(CX, 850, 62, 24, K);
  oval(CX + 4, 856, 46, 15, '#2a1a24');
  for (let i = 0; i < 26; i++) oval(CX + rr(-36, 36), 856 + rr(-7, 7), 6, 4, R() < 0.6 ? '#f0c37c' : '#a4774a');
}
function peg() {
  const hx = 738, peg = [[hx - 20, 846], [hx - 24, 640], [hx + 20, 636], [hx + 20, 846]];
  poly(peg, '#5e3a34'); poly([[hx - 20, 846], [hx - 24, 640], [hx - 9, 639], [hx - 6, 846]], '#ffb877'); poly([[hx + 8, 846], [hx + 8, 638], [hx + 20, 636], [hx + 20, 846]], '#9fbcd8');
  hatch(peg, 1.55, 9, 50, 2.4, K, 0.8, 0.5); ink([...peg, peg[0]], 6, K); oval(hx - 2, 638, 23, 9, '#dcebf2'); oval(hx, 850, 32, 11, K);
}

function path(x) {
  const N = '#160f1e';
  const stone = ramp([[0, '#241c3a'], [0.28, '#4c4470'], [0.5, '#94707e'], [0.74, '#ecb87e'], [1, '#fff2cc']]),
    above = ramp([[0, '#3f7ea2'], [0.5, '#a6cfc4'], [1, '#fff4d4']]);
  const lit = (part, h, t) => (part < 0 ? h < 0.2 - t * 0.5 : part > 0 ? false : h < -0.1 && t < 0.7);
  const on = manhwa.alley({ at: [600, 640], far: 84, up: 1.35, down: 1.12, sky: (a, y) => above(stepped(cl(0.12 + y / 640 + (smooth(0.48, 0.58, fbm(a / 170, y / 60, 5, 4)) - 0.3) * 0.4), 6)), wall: stone, ground: stone, lit, line: [N, '#b07c56'], s: 23, high: 0.27 });
  const end = [[516, 736], [516, 526], [684, 526], [684, 736]];
  poly(end, '#94707e');
  inside(end, () => manhwa.courses(516, 684, 540, 734, 26, 48, () => N));
  poly([[566, 736], [566, 620], [630, 620], [630, 736]], N);
  poly([[572, 736], [572, 628], [598, 628], [598, 736]], '#8d5040');
  ink([...end, end[0]], 5, N);
  const door = (part, k0, k1, top, tones) => {
    const p = [on(part, k0, 1.1), on(part, k0, top), on(part, k1, top), on(part, k1, 1.1)];
    poly(p, N);
    const q = (u, v) => on(part, L(k0 * 1.05, k1 * 0.96, u), L(top + 0.05, 1.09, v));
    for (let i = 0; i < 4; i++) {
      const r = [q(i / 4, 0), q((i + 0.92) / 4, 0), q((i + 0.92) / 4, 1), q(i / 4, 1)];
      poly(r, tones[i % 2]);
      hatch(r, 1.55, 12, 90, 3, N, 0.7, 0.5);
    }
    for (const v of [0.16, 0.74]) {
      const r = [q(0, v), q(1, v), q(1, v + 0.06), q(0, v + 0.06)];
      poly(r, '#2c2036');
      ink([...r, r[0]], 4, N);
      for (let i = 0; i < 4; i++) oval(...q(0.12 + i * 0.25, v + 0.03), 7, 7, '#ecb87e');
    }
    ink([...p, p[0]], 7, N);
  };
  door(-1, 250, 390, -0.05, ['#a8643e', '#bf7a48']);
  door(1, 190, 262, -0.1, ['#4c3248', '#5a3c52']);
  for (const [part, k, h] of [[-1, 220, -0.8], [-1, 300, -0.8], [-1, 410, -0.8], [1, 200, -0.72], [1, 270, -0.72], [1, 360, -0.72]]) {
    const [a, y] = on(part, k, h),
      r = k * 0.042,
      l = -part * k * 0.22;
    poly([[a, y - r], [a + l, y - r * 0.6], [a + l, y + r * 1.4], [a, y + r]], part < 0 ? '#b07c56' : '#4c4470');
    oval(a + l, y + r * 0.4, r * 0.6, r, part < 0 ? '#fff2cc' : '#94707e');
    ink([[a, y - r], [a + l, y - r * 0.6]], 4, N);
    ink([[a, y + r], [a + l, y + r * 1.4]], 4, N);
  }
  manhwa.jar(150, 1130, 78, '#a8643e', '#ffd9a0', N);
  glow(600, 560, 460, '255,240,205', 0.3);
}
function cloth() {
  const N = '#160f1e',
    p = manhwa.curve([[250, 250], [420, 292], [600, 306], [760, 292], [905, 246]], 8),
    foot = p.map(([a, y], i) => [a * 0.98 + 14, y + 132 + 20 * Math.sin(i * 0.8)]);
  const whole = [...p, ...foot.reverse()];
  poly(whole, '#a03a3c');
  seed(9);
  inside(whole, () => {
    for (let i = 0; i < 15; i++) poly([[250 + i * 46, 230], [268 + i * 46, 230], [262 + i * 45, 470], [240 + i * 45, 470]], i % 2 ? '#d9694a' : '#5c2440');
    for (const y of [40, 100]) pen(240, 256 + y, 920, 256 + y, 14, '#ffe2b0', 60);
    hatch(whole, 1.5, 14, 60, 3, N, 0.7, 0.4);
  });
  ink([...whole, whole[0]], 6, N);
  ink([[60, 150], [250, 250]], 5, N);
  ink([[905, 246], [1040, 190]], 5, N);
}
