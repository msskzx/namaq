const page = (d, s = 78, o = {}) => ({ d, s, ...o });
const PALE = { ink: '#f7ecd4', au: '#ecc27a' };
const STORY = {
  title: ['على سفينة'],
  sub: 'صحيح البخاري ٢٤٩٣',
  ref: 'صحيح البخاري ٢٤٩٣',
  isnad: 1,
  hold: 3,
  fps: 15,
  flat: 1,
  colors: { ink: '#33201a', gold: '#7e3a1e' },
  pages: { 0: page(6, 66), 1: page(7.5), 2: page(6, 84), 3: page(9.5), 4: page(7.5, 80, PALE), 5: page(6.5, 84, PALE), 6: page(6, 84) },
  shots: [
    { n: 'sea' },
    { n: 'hold', from: [4, -0.6], fade: 1.2 },
    { n: 'sink', from: [5, -0.6], fade: 1.2 },
    { n: 'safe', from: [6, -0.6], fade: 1.4 },
  ],
};
const WOOD = ['#b87a42', '#9a5c30', '#7b4526'],
  SEA = ['#6f97a0', '#4f7f8f', '#3b6a80', '#2c5169'],
  LEVEL = 1480;
const HULL = smooth([[-420, -330], [-250, -236], [0, -206], [230, -236], [450, -380]]),
  KEEL = smooth([[450, -380], [408, -170], [290, 40], [90, 140], [-120, 146], [-290, 74], [-392, -110], [-420, -330]]);
const inside = (P, k) => P.map(([a, b]) => [a * k, b * k + (1 - k) * -120]);
const planks = (x) => {
  x.save();
  trace(x, [...HULL, ...KEEL], true);
  x.clip();
  for (let i = 1; i < 9; i++) line(x, HULL.map(([a, b]) => [a, b + i * 41 - Math.abs(a) * i * 0.012]), 3, '#5f3219', 0.8);
  const r = rng(4);
  for (let i = 0; i < 70; i++) {
    x.fillStyle = '#5f3219';
    x.beginPath();
    x.arc(-400 + r() * 830, -250 + Math.floor(r() * 9) * 41 + 14, 3.4, 0, TAU);
    x.fill();
  }
  x.restore();
};
const jar = (x, a, b, s, colour = '#b5622f') => {
  const P = [[-16, -92], [-18, -78], [-42, -56], [-44, -30], [-22, 0], [22, 0], [44, -30], [42, -56], [18, -78], [16, -92]].map(([u, v]) => [a + u * s, b + v * s]);
  fill(x, smooth([...P, P[0]], 6), colour, { edge: 3 });
  line(x, [[a - 40 * s, b - 50 * s], [a, b - 44 * s], [a + 40 * s, b - 50 * s]], 3, '#ecd9ae', 0.9);
  line(x, [[a - 43 * s, b - 38 * s], [a, b - 32 * s], [a + 43 * s, b - 38 * s]], 2, '#ecd9ae', 0.7);
  line(x, [[a - 19 * s, b - 92 * s], [a + 19 * s, b - 92 * s]], 6 * s, CONTOUR);
};
const sack = (x, a, b, s, c = '#cdb283') => {
  fill(x, smooth([[a - 44 * s, b], [a - 50 * s, b - 40 * s], [a - 14 * s, b - 70 * s], [a - 20 * s, b - 88 * s], [a + 18 * s, b - 90 * s], [a + 14 * s, b - 70 * s], [a + 50 * s, b - 38 * s], [a + 44 * s, b], [a - 44 * s, b]], 6), c, { edge: 3 });
  line(x, [[a - 16 * s, b - 71 * s], [a + 15 * s, b - 71 * s]], 5 * s);
};
const ship = () => ({
  body: painted(1000, 640, 510, 420, (x) => {
    fill(x, [...HULL, ...KEEL], WOOD[0], { to: WOOD[2], edge: 6 });
    planks(x);
    line(x, HULL.map(([a, b]) => [a, b + 12]), 20, '#8e3b26');
    line(x, HULL.map(([a, b]) => [a, b + 12]), 3, '#ecd29a', 0.9);
    line(x, HULL, 5);
    for (let i = 0; i < 9; i++) line(x, [[-340 + i * 84, -246 + Math.abs(i - 4) * 8 + 20], [-340 + i * 84, -306 + Math.abs(i - 4) * 8]], 8, '#7b4526');
    line(x, smooth([[-420, -360], [-250, -300], [0, -274], [230, -300], [440, -420]]), 7, '#7b4526');
  }),
  cut: painted(1000, 640, 510, 420, (x) => {
    const P = inside([...HULL, ...KEEL], 0.9);
    fill(x, P, '#6d4329', { to: '#2f2320', edge: 5 });
    x.save();
    trace(x, P, true);
    x.clip();
    for (let i = -5; i <= 5; i++) line(x, smooth([[i * 78, -340], [i * 82, -60], [i * 58, 140]], 8), 12, '#4c2d1e', 0.9);
    fill(x, [[-460, -14], [460, -14], [460, 10], [-460, 10]], '#b87a42', { edge: 4 });
    for (const a of [-150, 40, 230]) line(x, [[a, -12], [a, -236]], 13, '#9a5c30');
    sack(x, -262, -14, 0.86);
    sack(x, -200, -14, 0.7, '#a9935f');
    fill(x, [[88, -14], [88, -84], [186, -84], [186, -14]], '#8e3b26', { edge: 3 });
    line(x, [[88, -56], [186, -56]], 3, '#ecd29a');
    line(x, [[137, -84], [137, -14]], 3, '#ecd29a');
    jar(x, -96, -14, 0.72, '#4f7f8f');
    jar(x, 290, -14, 0.72);
    fill(x, [[-30, -16], [20, -16], [20, 12], [-30, 12]], '#1f1715', { edge: 3 });
    for (const a of [-22, 12]) line(x, [[a, -60], [a - 14, 122]], 6, '#cf9a5a');
    for (let i = 0; i < 7; i++) line(x, [[-24 - i * 2, -38 + i * 25], [11 - i * 2, -38 + i * 25]], 5, '#cf9a5a');
    jar(x, -170, 116, 0.8);
    jar(x, -236, 92, 0.66, '#9c7a4a');
    sack(x, 108, 118, 0.74);
    sack(x, 172, 100, 0.66, '#a9935f');
    x.restore();
    line(x, [...P, P[0]], 5);
  }),
  rig: painted(1000, 900, 510, 880, (x) => {
    line(x, [[-8, -190], [4, -850]], 24, CONTOUR);
    line(x, [[-8, -190], [4, -850]], 17, '#9a5c30');
    for (const a of [-390, 420]) line(x, [[4, -830], [a, a < 0 ? -330 : -380]], 3.5, CONTOUR, 0.85);
  }),
  sail: painted(900, 780, 440, 740, (x) => {
    const top = [330, -716],
      low = [-360, -300],
      foot = [270, -150];
    const P = [...smooth([low, [-60, -470], top], 20), ...smooth([top, [404, -430], foot], 20), ...smooth([foot, [-40, -190], low], 20)];
    fill(x, P, '#f0e2bf', { to: '#d8bd87', edge: 5 });
    x.save();
    trace(x, P, true);
    x.clip();
    for (let i = 0; i < 7; i++) line(x, smooth([[-250 + i * 100, -420 - i * 46], [-190 + i * 104, -300 - i * 14], [-220 + i * 90, -130]], 10), 2.6, '#a8814f', 0.75);
    line(x, smooth([[-420, -250], [-20, -350], [440, -330]], 10), 34, '#a6452c');
    line(x, smooth([[-420, -204], [-20, -304], [440, -280]], 10), 8, '#a6452c');
    x.restore();
    line(x, [low, top].map(([a, b], i) => [a + (i ? 34 : -44), b + (i ? -22 : 28)]), 15, CONTOUR);
    line(x, [low, top].map(([a, b], i) => [a + (i ? 34 : -44), b + (i ? -22 : 28)]), 9, '#9a5c30');
  }),
});
let SHIP;
const heaven = (top, bottom, worn, low = LEVEL) =>
  painted(W, H, 0, 0, (x) => {
    const g = x.createLinearGradient(0, 0, 0, low);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  }, worn);
const WIDE = 1400;
const swell = (y, tall, C, seed, foam = '#efe5cd') =>
  painted(WIDE, H - y + 140, 160, 80 - y, (x) => {
    const r = rng(seed),
      P = [];
    const n = Math.round(1500 / (tall * 5.2)),
      step = 1500 / n;
    for (let i = 0; i < n; i++) {
      const a = -200 + i * step;
      for (let k = 0; k < 12; k++) {
        const u = k / 12;
        P.push([a + u * step, y - tall * Math.pow(Math.sin(Math.PI * u), 0.8) * (0.8 + 0.3 * Math.sin(i * 2.3 + seed))]);
      }
    }
    fill(x, [...P, [1300, H + 80], [-200, H + 80]], C[0], { to: C[1], edge: 0 });
    line(x, P, 7, foam, 0.9);
    line(x, P.map(([a, b]) => [a, b + 15]), 3, foam, 0.55);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 3; k++) {
        const a = -200 + (i + 0.2 + r() * 0.4) * step,
          b = y + 34 + k * tall * 0.9 + r() * 10,
          l = step * (0.25 + r() * 0.3);
        line(x, smooth([[a, b], [a + l / 2, b - tall * 0.24], [a + l, b]], 6), 3, foam, 0.42 - k * 0.09);
      }
  });
const sun = (colour, R = 74) =>
  painted(300, 300, 150, 150, (x) => {
    fill(x, Array.from({ length: 60 }, (_, i) => [Math.cos((i / 60) * TAU) * R, Math.sin((i / 60) * TAU) * R]), colour, { edge: 4, contour: '#a5552b' });
    for (let i = 0; i < 24; i++) {
      const q = (i / 24) * TAU,
        far = R + (i % 2 ? 40 : 58);
      line(x, [[Math.cos(q) * (R + 14), Math.sin(q) * (R + 14)], [Math.cos(q) * far, Math.sin(q) * far]], 6, '#c9833a', 0.85);
    }
  });
const bank = (a, b, s, colour, seed) =>
  painted(620, 260, 310, 200, (x) => {
    const r = rng(seed),
      P = [[-260, 30]];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8,
        c = -250 + u * 500,
        tall = Math.sin(u * Math.PI) * 96 + 14 + r() * 24;
      for (let k = 0; k <= 8; k++) P.push([c + Math.cos(Math.PI - (k / 8) * Math.PI) * 44, 20 - tall - Math.sin((k / 8) * Math.PI) * 34]);
    }
    P.push([260, 30]);
    fill(x, P, colour, { edge: 4, contour: '#8a6a55' });
  });
const drift = (clock, i, wide) => Math.sin(clock * (0.34 + i * 0.05) + i * 1.9) * wide;
const heave = (clock, i, tall) => Math.sin(clock * (0.62 + i * 0.04) + i * 1.3) * tall;
const afloat = (x, a, b, s, clock, { tilt = 0, cut = 0, sway = 1 } = {}) => {
  x.save();
  x.translate(a, b + heave(clock, 0, 7 * sway));
  x.rotate(tilt + Math.sin(clock * 0.55) * 0.016 * sway);
  x.scale(s, s);
  x.save();
  x.transform(1, 0, 0, 0.82, 0, -36);
  place(x, SHIP.rig);
  x.transform(1, 0, Math.sin(clock * 0.7) * 0.012, 1, 0, 0);
  place(x, SHIP.sail);
  x.restore();
  place(x, SHIP.body);
  place(x, SHIP.cut, 0, 0, 0, 1, cut);
  x.restore();
};
const overlay = (x) => x.drawImage(WALL, 0, 0);
const SCENES = {
  sea() {
    SHIP ??= ship();
    const sky = heaven('#a9c0b9', '#efdcae'),
      disc = sun('#e2a146'),
      puffs = [bank(0, 0, 1, '#f3e8cf', 3), bank(0, 0, 1, '#ead8b6', 8)],
      back = [swell(LEVEL - 40, 13, [SEA[0], SEA[1]], 2), swell(LEVEL + 10, 18, [SEA[1], SEA[2]], 5)],
      front = [swell(LEVEL + 74, 24, [SEA[2], SEA[3]], 7), swell(LEVEL + 190, 34, [SEA[3], '#21405a'], 9)],
      depth = painted(W, H, 0, 0, (x) => {
        x.fillStyle = '#3b6a80';
        x.fillRect(0, LEVEL + 30, W, 500);
        for (let i = 0; i < 60; i++) {
          const a = (i * 397) % W,
            b = LEVEL + 60 + ((i * 211) % 420);
          line(x, smooth([[a - 60, b], [a, b - 9], [a + 60, b]], 6), 3, '#a9c4c0', 0.3);
        }
      }),
      pail = painted(120, 160, 60, 20, (x) => {
        line(x, smooth([[-32, 48], [0, 4], [32, 48]], 8), 5);
        fill(x, [[-36, 46], [36, 46], [27, 116], [-27, 116]], '#9a5c30', { edge: 4 });
        line(x, [[-33, 66], [33, 66]], 5, '#e0b06a');
        line(x, [[-29, 98], [29, 98]], 5, '#e0b06a');
      });
    const water = painted(120, 60, 60, 20, (x) => fill(x, smooth([[-32, 2], [0, -8], [32, 2], [0, 10], [-32, 2]], 6), '#9cc6cc', { edge: 3 }));
    return (x, _, __, t) => {
      const open = ease((t - STORY.P[2].a - 0.2) / 2.4),
        come = ease(t / (STORY.P[2].a + 0.5)),
        s = lerp(0.86, 1, ease((t - STORY.P[2].a) / 3)),
        a = lerp(620, 520, come),
        b = LEVEL + 20;
      place(x, sky);
      place(x, disc, 210, 1010);
      place(x, puffs[0], 860 - t * 2.4, 1130, 0, 0.9);
      place(x, puffs[1], 180 + t * 1.6, 1236, 0, 0.7);
      back.forEach((l, i) => place(x, l, drift(t, i, 26), heave(t, i, 5)));
      place(x, depth, 0, 0, 0, 1, open);
      afloat(x, a, b, s, t, { cut: open, sway: 1 - open * 0.6 });
      front.forEach((l, i) => place(x, l, drift(t, i + 2, 40), heave(t, i + 2, 8), 0, 1, i ? 1 - open * 0.5 : 1 - open));
      const u = t - STORY.P[3].a - 0.6;
      if (u > -0.6) {
        const over = a - 446 * s,
          rail = b - 368 * s,
          down = ease(u / 2.4) - ease((u - 3) / 2.4),
          across = ease((u - 5.4) / 1.4),
          under = ease((u - 6.8) / 2.2),
          c = lerp(over, a - 6 * s, across),
          d = lerp(rail + 26, LEVEL - 26, down) + under * 330 * s,
          full = ease((u - 2.6) / 0.6),
          top = rail - 60;
        x.globalAlpha = cl(u + 0.6);
        line(x, [[a - 380 * s, b - 300 * s], [over, top], [a - 6 * s, top - 6]], 12, CONTOUR);
        line(x, [[a - 380 * s, b - 300 * s], [over, top], [a - 6 * s, top - 6]], 7, '#9a5c30');
        line(x, [[c, top], [c, d + 4]], 4, '#5b3a24');
        x.globalAlpha = 1;
        place(x, pail, c, d, 0, 0.8 * s, cl(u + 0.6));
        place(x, water, c, d + 40 * s, 0, 0.8 * s, full);
      }
      overlay(x);
    };
  },
  hold() {
    const room = painted(W, H, 0, 0, (x) => {
        fill(x, [[0, 0], [W, 0], [W, H], [0, H]], '#4a2f22', { to: '#6d4329', edge: 0 });
        for (let j = 0; j < 15; j++) {
          const y = 780 + j * 62;
          line(x, smooth([[-20, y - 60], [540, y], [1100, y - 60]], 20), 4, '#2c1a14', 0.95);
          line(x, smooth([[-20, y - 54], [540, y + 6], [1100, y - 54]], 20), 2.4, '#b87a42', 0.4);
        }
        const r = rng(8);
        for (let i = 0; i < 90; i++) {
          const a = r() * W,
            b = 800 + r() * 760,
            l = 40 + r() * 120;
          line(x, smooth([[a, b], [a + l / 2, b + (r() - 0.5) * 9], [a + l, b]], 5), 1.8, '#a4683a', 0.45);
        }
        for (const a of [70, 390, 700, 1010]) {
          fill(x, smooth([[a - 34, 700], [a - 30, 1100], [a - 44, 1590]], 10).concat(smooth([[a + 44, 1590], [a + 34, 1100], [a + 34, 700]], 10)), '#82502f', { edge: 5 });
          for (let i = 0; i < 6; i++) {
            x.fillStyle = '#2c1a14';
            x.beginPath();
            x.arc(a, 800 + i * 124, 7, 0, TAU);
            x.fill();
          }
        }
        fill(x, [[0, 640], [W, 640], [W, 716], [0, 716]], '#8f5a34', { edge: 5 });
        fill(x, [[0, 1580], [W, 1580], [W, H], [0, H]], '#8a5733', { to: '#4c2d1e', edge: 5 });
        for (let i = -6; i < 8; i++) line(x, [[540 + i * 90, 1582], [540 + i * 210, H]], 4, '#3a2219', 0.9);
        jar(x, 210, 1690, 2.2);
        jar(x, 330, 1730, 1.7, '#4f7f8f');
        sack(x, 930, 1700, 1.9);
      }, 0.35),
      mark = painted(300, 300, 150, 150, (x) => {
        const r = rng(3);
        for (let i = 0; i < 3; i++) line(x, smooth(Array.from({ length: 19 }, (_, k) => [Math.cos((k / 18) * TAU + i) * (92 + i * 3 + r() * 5), Math.sin((k / 18) * TAU + i) * (86 + i * 2 + r() * 5)]), 5), 4, '#f0dcae', 0.7);
      }, 0.4),
      adze = painted(420, 520, 210, 260, (x) => {
        line(x, smooth([[-120, 220], [-20, 20], [60, -190]], 12), 32, CONTOUR);
        line(x, smooth([[-120, 220], [-20, 20], [60, -190]], 12), 23, '#cf9a5a');
        fill(x, smooth([[30, -226], [94, -214], [160, -168], [190, -92], [150, -110], [100, -146], [36, -164], [30, -226]], 8), '#8b9a9c', { edge: 5 });
        line(x, smooth([[150, -160], [178, -126], [188, -96]], 6), 5, '#dfe6df');
      }),
      ray = (() => {
        const x = cv(W, H),
          g = x.createLinearGradient(0, 700, 0, 1720);
        g.addColorStop(0, 'rgba(255,226,160,.5)');
        g.addColorStop(1, 'rgba(255,226,160,0)');
        x.fillStyle = g;
        x.filter = 'blur(14px)';
        trace(x, [[560, 700], [740, 700], [900, 1720], [380, 1720]], true);
        x.fill();
        return x.c;
      })();
    return (x, t, d) => {
      const z = 1 + 0.05 * ease(t / (d + 1));
      x.save();
      x.translate(560, 1240);
      x.scale(z, z);
      x.rotate(Math.sin(t * 0.55) * 0.008);
      x.translate(-560, -1240);
      place(x, room, 0, 0, 0, 1);
      place(x, mark, 546, 1180, 0, 1, ease((t - 2.4) / 2.2) * 0.9);
      place(x, adze, 690, 1500, 0.1);
      x.globalAlpha = 0.9 + 0.1 * Math.sin(t * 0.9);
      x.drawImage(ray, 0, 0);
      x.globalAlpha = 1;
      x.restore();
      overlay(x);
    };
  },
  sink() {
    SHIP ??= ship();
    const sky = heaven('#2c3f52', '#8b8478', 0.4),
      puffs = [bank(0, 0, 1, '#56626a', 3), bank(0, 0, 1, '#48545f', 8), bank(0, 0, 1, '#616b6e', 5)],
      DEEP = ['#456677', '#33526a', '#274459', '#1b3349'],
      back = [swell(LEVEL - 60, 20, [DEEP[0], DEEP[1]], 2, '#cfd3c6')],
      front = [swell(LEVEL + 20, 30, [DEEP[1], DEEP[2]], 5, '#cfd3c6'), swell(LEVEL + 160, 42, [DEEP[2], DEEP[3]], 9, '#cfd3c6')];
    return (x, t, d) => {
      const u = ease(t / (d + 0.6));
      place(x, sky);
      place(x, puffs[1], 760 - t * 5, 960, 0, 1.3);
      place(x, puffs[0], 240 - t * 4, 1040, 0, 1.2);
      place(x, puffs[2], 900 - t * 3, 1170, 0, 0.9);
      back.forEach((l, i) => place(x, l, drift(t, i, 40), heave(t, i, 10)));
      afloat(x, 540, LEVEL + lerp(90, 420, u), 0.86, t, { tilt: lerp(0.06, 0.34, u) });
      front.forEach((l, i) => place(x, l, drift(t, i + 1, 56), heave(t, i + 1, 12)));
      overlay(x);
    };
  },
  safe() {
    SHIP ??= ship();
    const sky = heaven('#9fc0c4', '#f6e2b0'),
      disc = sun('#eab24f', 80),
      puffs = [bank(0, 0, 1, '#f7eed8', 3), bank(0, 0, 1, '#f1e2c0', 8)],
      coast = painted(W, H, 0, 0, (x) => {
        fill(x, smooth([[-60, LEVEL - 10], [120, LEVEL - 130], [330, LEVEL - 96], [520, LEVEL - 160], [760, LEVEL - 80], [960, LEVEL - 120], [1140, LEVEL - 10]], 14), '#b99a7c', { edge: 4, contour: '#8a6a55' });
        fill(x, smooth([[-60, LEVEL + 20], [60, LEVEL - 62], [260, LEVEL - 40], [420, LEVEL + 20]], 14), '#8f9a62', { edge: 4 });
        for (const [a, b, s] of [[70, LEVEL - 50, 0.8], [170, LEVEL - 44, 1], [270, LEVEL - 32, 0.74]]) {
          line(x, smooth([[a, b], [a + 8 * s, b - 90 * s], [a + 26 * s, b - 180 * s]], 8), 15 * s, '#6d4329');
          for (let i = 0; i < 9; i++) {
            const q = -Math.PI / 2 + (i - 4) * 0.46,
              c = a + 26 * s,
              e = b - 180 * s;
            line(x, smooth([[c, e], [c + Math.cos(q) * 56 * s, e + Math.sin(q) * 50 * s - 10 * s], [c + Math.cos(q) * 96 * s, e + Math.sin(q) * 52 * s + 40 * s]], 6), 11 * s, i % 2 ? '#5f7a45' : '#7c8a4c');
          }
        }
      }),
      back = [swell(LEVEL - 14, 12, ['#7fa9ac', SEA[0]], 2), swell(LEVEL + 24, 16, [SEA[0], SEA[1]], 5)],
      front = [swell(LEVEL + 84, 20, [SEA[1], SEA[2]], 7), swell(LEVEL + 200, 28, [SEA[2], SEA[3]], 9)];
    return (x, t, d) => {
      const u = ease(t / (d + 2));
      place(x, sky);
      place(x, disc, 830, lerp(1120, 1020, u));
      place(x, puffs[0], 300 + t * 2, 1070, 0, 0.9);
      place(x, puffs[1], 720 - t * 2, 1220, 0, 0.6);
      place(x, coast);
      back.forEach((l, i) => place(x, l, drift(t, i, 24), heave(t, i, 4)));
      afloat(x, lerp(700, 590, u), LEVEL + 34, 0.86, t);
      front.forEach((l, i) => place(x, l, drift(t, i + 2, 34), heave(t, i + 2, 6)));
      overlay(x);
    };
  },
};
