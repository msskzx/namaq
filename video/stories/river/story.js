const page = (d, s = 84, o = {}) => ({ d, s, ...o });
const STORY = {
  title: ['نهر بباب أحدكم'],
  sub: 'صحيح البخاري ٥٢٨',
  ref: 'صحيح البخاري ٥٢٨',
  isnad: 1,
  hold: 3,
  fps: 15,
  flat: 1,
  colors: { ink: '#33271f', gold: '#8a4a22' },
  pages: { 0: page(7.5, 56), 1: page(6.5), 2: page(12, 92), 3: page(6), 4: page(6.5), 5: page(8, 80) },
  shots: [
    { n: 'door' },
    { n: 'cloth', from: [3, -0.6], fade: 1.2 },
    { n: 'door', from: [5, -0.6], fade: 1.3 },
  ],
};
const BANK = 1400;
/** The five times of prayer: where the light stands, its colour, and how dark the land is under it. */
const TIMES = [
  { x: 960, y: 1190, sky: 'dawn', disc: 'low', dark: 0.3 },
  { x: 610, y: 800, sky: 'day', disc: 'high', dark: 0 },
  { x: 330, y: 890, sky: 'day', disc: 'high', dark: 0.04 },
  { x: 130, y: 1330, sky: 'sunset', disc: 'low', dark: 0.24 },
  { x: 560, y: 830, sky: 'night', disc: 'moon', dark: 0.56 },
];
const heaven = (C) =>
  pencilled(W, BANK + 40, 0, 0, (x) => {
    const g = x.createLinearGradient(0, 0, 0, BANK);
    C.forEach((c, i) => g.addColorStop(i / (C.length - 1), c));
    x.fillStyle = g;
    x.fillRect(0, 0, W, BANK + 40);
  }, 0.1);
const orb = (colour, edge, R, rays) =>
  pencilled(320, 320, 160, 160, (x) => {
    area(x, Array.from({ length: 50 }, (_, i) => [Math.cos((i / 50) * TAU) * R, Math.sin((i / 50) * TAU) * R]), colour, 0, 3, edge);
    if (rays) for (let i = 0; i < 20; i++) scribe(x, [[Math.cos((i / 20) * TAU) * (R + 16), Math.sin((i / 20) * TAU) * (R + 16)], [Math.cos((i / 20) * TAU) * (R + (i % 2 ? 34 : 50)), Math.sin((i / 20) * TAU) * (R + (i % 2 ? 34 : 50))]], 4, edge, 0.8);
  }, -0.25);
const crescent = () =>
  pencilled(200, 200, 100, 100, (x) => {
    const P = [];
    for (let i = 0; i <= 30; i++) P.push([Math.cos(-1.9 + (i / 30) * 3.8) * 58, Math.sin(-1.9 + (i / 30) * 3.8) * 58]);
    for (let i = 30; i >= 0; i--) P.push([-20 + Math.cos(-1.55 + (i / 30) * 3.1) * 46 + 1, Math.sin(-1.55 + (i / 30) * 3.1) * 53]);
    x.rotate(-0.5);
    area(x, P, '#f5e2a8', 0, 3, '#c9a550');
  }, -0.3);
const frond = (x, a, b, q, l, w, C) => {
  const S = along([[a, b], [a + Math.cos(q) * l * 0.55, b + Math.sin(q) * l * 0.55 - l * 0.16], [a + Math.cos(q) * l, b + Math.sin(q) * l * 0.62 + l * 0.3 * Math.abs(Math.cos(q))]], 14);
  S.forEach(([c, d], i) => {
    if (!i) return;
    const n = Math.atan2(d - S[i - 1][1], c - S[i - 1][0]),
      z = w * Math.sin(Math.PI * Math.pow(i / S.length, 0.65));
    for (const k of [-1, 1]) scribe(x, [[c, d], [c + Math.cos(n + k * 0.95) * z, d + Math.sin(n + k * 0.95) * z]], 5, C[(i + (k > 0)) % C.length], 0.9);
  });
  scribe(x, S, 4, C[0], 0.9);
};
const palm = (s, lean) => {
  const top = [lean, -470 * s];
  return {
    trunk: pencilled(420, 560, 210, 540, (x) => {
      const T = along([[0, 10], [lean * 0.2, -220 * s], top], 16);
      const side = (d) => T.map(([a, b], i) => [a + d * lerp(24, 15, i / T.length) * s, b]);
      area(x, [...side(-1), ...side(1).reverse()], '#a9774d', '#7d5236', 3);
      T.forEach(([a, b], i) => i % 2 && scribe(x, along([[a - 20 * s, b + 5], [a, b + 12], [a + 20 * s, b + 2]], 4), 3, '#5b3a28', 0.7));
    }),
    crown: pencilled(560, 480, 280, 230, (x) => {
      for (let i = 0; i < 13; i++) frond(x, 0, 0, -Math.PI / 2 + (i - 6) * 0.35, (170 + ((i * 47) % 40)) * s, 42 * s, i % 2 ? ['#5d7f3c', '#7fa04c', '#466b38'] : ['#3f6238', '#5d7f3c', '#8fae58']);
      for (const a of [-26, 0, 28]) for (let i = 0; i < 7; i++) area(x, Array.from({ length: 12 }, (_, k) => [a * s + Math.sin(i * 2) * 10 + Math.cos((k / 12) * TAU) * 8, 24 + i * 8 + Math.sin((k / 12) * TAU) * 10]), '#b5642e');
    }),
    top,
  };
};
const HOUSE = (x) => {
  area(x, [[470, 1000], [1000, 1000], [1000, BANK + 6], [470, BANK + 6]], '#e3c292', '#cda06c', 4);
  area(x, [[1000, 1000], [1100, 1026], [1100, BANK + 6], [1000, BANK + 6]], '#b98a5c', '#9c7049', 4);
  area(x, [[452, 966], [1016, 966], [1016, 1004], [452, 1004]], '#d2a873', '#b98a5c', 4);
  for (let i = 0; i < 6; i++) area(x, [[500 + i * 92, 1020], [524 + i * 92, 1020], [524 + i * 92, 1038], [500 + i * 92, 1038]], '#7d5236', 0, 3);
  const r = rng(12);
  for (let i = 0; i < 26; i++) {
    const a = 484 + r() * 460,
      b = 1060 + r() * 310;
    scribe(x, [[a, b], [a + 26 + r() * 36, b + (r() - 0.5) * 5]], 2.4, '#a97a4c', 0.55);
  }
  const arch = (a, b, w, h, c, to) => {
    const P = [[a - w / 2, b], [a - w / 2, b - h + w / 2]];
    for (let i = 0; i <= 16; i++) P.push([a - Math.cos((i / 16) * Math.PI) * (w / 2), b - h + w / 2 - Math.sin((i / 16) * Math.PI) * (w / 2)]);
    P.push([a + w / 2, b]);
    area(x, P, c, to, 4);
  };
  arch(700, BANK + 4, 196, 318, '#8f5c38', '#7d4c2e');
  arch(700, BANK + 4, 156, 294, '#3d6f78', '#2d565f');
  for (let i = 1; i < 5; i++) scribe(x, [[622 + i * 31, BANK], [622 + i * 31, 1150 + Math.abs(i - 2.5) * 16]], 3, '#1f4047', 0.8);
  scribe(x, [[624, 1300], [776, 1300]], 5, '#1f4047', 0.8);
  scribe(x, [[624, 1208], [776, 1208]], 5, '#1f4047', 0.8);
  area(x, Array.from({ length: 16 }, (_, i) => [756 + Math.cos((i / 16) * TAU) * 7, 1262 + Math.sin((i / 16) * TAU) * 7]), '#e0b052', 0, 2);
  arch(890, 1230, 74, 104, '#4a3428', '#33241c');
  for (let i = 1; i < 4; i++) scribe(x, [[853 + i * 18.5, 1230], [853 + i * 18.5, 1136]], 3, '#b98a5c', 0.9);
};
const reeds = (x, a, b, n, tall, seed) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const c = a + (r() - 0.5) * n * 9,
      l = tall * (0.55 + r() * 0.5),
      k = (r() - 0.5) * 70;
    scribe(x, along([[c, b], [c + k * 0.3, b - l * 0.6], [c + k, b - l]], 7), 6, ['#4f7a3d', '#6f9648', '#8fae58', '#3f6238'][(r() * 4) | 0], 0.95);
  }
};
const flowing = (seed, n, C) =>
  pencilled(W * 2, 420, 0, 0, (x) => {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const u = r(),
        b = 16 + Math.pow(u, 1.2) * 380,
        l = 50 + u * 170 * (0.5 + r()),
        a = r() * W;
      for (const k of [0, W]) scribe(x, along([[a + k, b], [a + k + l * 0.3, b - 5 - u * 6], [a + k + l * 0.7, b + 4 + u * 5], [a + k + l, b]], 6), 3 + u * 4, C[i % C.length], 0.75);
    }
  }, -0.25);
const wind = (clock, i, k = 1) => (Math.sin(clock * 0.8 + i * 1.7) * 0.6 + Math.sin(clock * 0.43 + i) * 0.4) * 0.03 * k;
const river = (x, L, clock) => {
  show(x, L.water, 0, BANK + 66);
  L.streams.forEach((l, i) => {
    const go = (clock * (26 + i * 16)) % W;
    x.save();
    x.beginPath();
    x.rect(0, BANK + 74, W, H);
    x.clip();
    show(x, l, go - W, BANK + 78 + Math.sin(clock * 0.5 + i) * 3);
    x.restore();
  });
};
const WATERS = () => ({
  water: pencilled(W, H - BANK - 60, 0, 0, (x) => area(x, [[-10, -10], [W + 10, -10], [W + 10, 700], [-10, 700]], '#7db4c2', '#2f6f8f')),
  streams: [flowing(3, 46, ['#eaf4f0', '#4f93a8']), flowing(5, 40, ['#cfe6e6', '#2b6480'])],
});
const SCENES = {
  door() {
    const SKY = { dawn: heaven(['#8fa9c0', '#b9bfc4', '#e9cdb0', '#f0b98c']), day: heaven(['#9cc7d6', '#b9d8dc', '#d9e6da', '#f0ead0']), sunset: heaven(['#8f9fb8', '#d0a79c', '#e99c68', '#e57f45']), night: heaven(['#92a1c6', '#7c8dba', '#6276ab', '#52679c']) },
      DISC = { low: orb('#f0923f', '#c9662a', 62, 1), high: orb('#f8d25a', '#d99a2f', 58, 1), moon: crescent() },
      land = pencilled(W, H, 0, 0, (x) => {
        area(x, along([[-20, 1330], [160, 1262], [330, 1300], [520, 1240], [760, 1290], [1100, 1250]], 10).concat([[1100, 1420], [-20, 1420]]), '#a9b58a', '#8f9f6c');
        HOUSE(x);
        area(x, along([[-20, BANK - 10], [300, BANK - 2], [700, BANK + 4], [1100, BANK - 4]], 10).concat([[1100, BANK + 84], [-20, BANK + 74]]), '#d9b47e', '#b98f5c');
        area(x, [[606, BANK + 2], [794, BANK + 2], [822, BANK + 44], [578, BANK + 44]], '#d9c6a4', '#bfa57e', 3);
        area(x, [[578, BANK + 44], [822, BANK + 44], [852, BANK + 90], [548, BANK + 90]], '#c9b48e', '#a88d66', 3);
        for (const [a, b, s, c] of [[888, BANK + 36, 1, '#b5642e'], [958, BANK + 44, 0.8, '#c98a4a']])
          area(x, along([[-14, -84], [-16, -70], [-40, -48], [-40, -22], [-18, 0], [18, 0], [40, -22], [40, -48], [16, -70], [14, -84], [-14, -84]].map(([u, v]) => [a + u * s, b + v * s]), 5), c, '#8a4722', 3);
      }),
      P = palm(0.88, 50),
      Q = palm(0.76, -34),
      grass = [pencilled(W, 340, 0, 260, (x) => { reeds(x, 90, 70, 26, 210, 4); reeds(x, 380, 60, 12, 110, 8); reeds(x, 1010, 70, 18, 170, 6); })],
      stars = pencilled(W, 1200, 0, 0, (x) => {
        const r = rng(4);
        for (let i = 0; i < 70; i++) {
          const a = r() * W,
            b = 20 + r() * 1100,
            s = 2 + r() * 5;
          scribe(x, [[a - s, b], [a + s, b]], 3, '#fdf6da', 0.95);
          scribe(x, [[a, b - s], [a, b + s]], 3, '#fdf6da', 0.95);
        }
      }, -0.4),
      SEALS = [
        ['#8fa9c0', '#f0b98c'],
        ['#8fc4d8', '#cfe4dc', 0, -14, '#f8d25a'],
        ['#a5cdd6', '#ecdcae', 26, 6, '#f8c94e'],
        ['#c08f96', '#ee7f3f'],
        ['#33447a', '#6478ac', 4, -12],
      ].map(([top, low, a, b, disc]) =>
        pencilled(170, 170, 85, 85, (x) => {
          const O = Array.from({ length: 48 }, (_, i) => [Math.cos((i / 48) * TAU) * 66, Math.sin((i / 48) * TAU) * 66]);
          x.save();
          x.beginPath();
          O.forEach((p) => x.lineTo(...p));
          x.clip();
          area(x, O, top, low);
          if (disc) area(x, Array.from({ length: 24 }, (_, i) => [a + Math.cos((i / 24) * TAU) * 19, b + Math.sin((i / 24) * TAU) * 19]), disc, 0, 2, '#d99a2f');
          else if (a) x.drawImage(DISC.moon.c, a - 46, b - 46, 92, 92);
          area(x, along([[-70, 30], [-20, 18], [30, 32], [70, 22]], 6).concat([[70, 70], [-70, 70]]), a === 4 ? '#3d5470' : '#93a873');
          x.restore();
          scribe(x, [...O, O[0]], 4, '#8a4a22', 0.9);
        }, -0.2),
      ),
      L = WATERS();
    return (x, t, d, clock = t) => {
      const last = STORY.shots.at(-1).a,
        step = (STORY.P[3].a - STORY.P[2].a - 1) / 4.5,
        five = clock >= last - 0.01,
        k = five ? cl((clock - last) / 1.4) : cl((clock - STORY.P[2].a - 1.2) / step, 0, 4),
        now = Math.min(4, Math.floor(k)),
        go = five ? 0 : ease(((k - now) - 0.45) / 0.55),
        A = TIMES[five ? 1 : now],
        B = TIMES[five ? 1 : Math.min(4, now + 1)];
      show(x, SKY[A.sky]);
      if (B.sky !== A.sky) show(x, SKY[B.sky], 0, 0, go);
      if (!five) {
        const night = A.disc === 'moon' ? 1 : B.disc === 'moon' ? go : 0;
        show(x, stars, 0, 0, night * 0.9);
        const lowA = A.disc === 'low' ? 1 : 0,
          lowB = B.disc === 'low' ? 1 : 0,
          low = lerp(lowA, lowB, go),
          a = lerp(A.x, B.disc === 'moon' ? A.x : B.x, go),
          b = lerp(A.y, B.disc === 'moon' ? 1450 : B.y, go);
        if (A.disc !== 'moon') {
          show(x, DISC.high, a, b);
          show(x, DISC.low, a, b, low);
        }
        show(x, DISC.moon, 560, lerp(880, 830, night), night);
      } else
        SEALS.forEach((l, i) => {
          const q = ease((clock - last - 0.8 - i * 0.55) / 0.9);
          show(x, l, 815 - i * 152, 735 + (1 - q) * 18, q);
        });
      show(x, Q.trunk, 330, BANK + 10);
      show(x, Q.crown, 330 + Q.top[0], BANK + 10 + Q.top[1], 1, wind(clock, 3));
      show(x, land);
      river(x, L, clock);
      show(x, P.trunk, 190, BANK + 50);
      show(x, P.crown, 190 + P.top[0], BANK + 50 + P.top[1], 1, wind(clock, 1));
      show(x, grass[0], 0, BANK + 30, 1, wind(clock, 5, 1.6));
      const dark = lerp(A.dark, B.dark, go);
      if (dark > 0) {
        const g = x.createLinearGradient(0, 950, 0, 1300);
        g.addColorStop(0, 'rgba(38,48,92,0)');
        g.addColorStop(1, `rgba(38,48,92,${dark})`);
        x.fillStyle = g;
        x.fillRect(0, 950, W, H - 950);
      }
    };
  },
  cloth() {
    const L = WATERS(),
      back = pencilled(W, H, 0, 0, (x) => {
        area(x, [[-10, -10], [W + 10, -10], [W + 10, 1300], [-10, 1300]], '#b5d5dc', '#f0ead0');
        area(x, along([[-20, 1270], [200, 1206], [470, 1256], [760, 1190], [1100, 1240]], 10).concat([[1100, 1420], [-20, 1420]]), '#a9b58a', '#8f9f6c');
        area(x, along([[-20, BANK - 60], [500, BANK - 44], [1100, BANK - 66]], 10).concat([[1100, BANK + 84], [-20, BANK + 74]]), '#d9b47e', '#b98f5c');
      }),
      posts = pencilled(W, H, 0, 0, (x) => {
        for (const [a, k] of [[96, -8], [944, 8]]) area(x, [[a - 13 + k, 770], [a + 13 + k, 770], [a + 17, BANK + 44], [a - 17, BANK + 44]], '#a9774d', '#7d5236', 3);
        scribe(x, along([[90, 806], [520, 846], [950, 806]], 16), 6, '#7d5236', 0.95);
      }),
      THOBE = [[-52, 0], [-96, 14], [-320, 176], [-262, 268], [-140, 190], [-150, 330], [-184, 560], [0, 590], [184, 560], [150, 330], [140, 190], [262, 268], [320, 176], [96, 14], [52, 0], [28, 34], [0, 44], [-28, 34], [-52, 0]],
      robe = pencilled(760, 700, 380, 40, (x) => {
        area(x, THOBE, '#fdf8ea', '#ebe1cb', 5, '#7d6e5a');
        for (const p of [[[-134, 200], [-96, 320], [-120, 556]], [[134, 200], [96, 320], [120, 556]], [[-40, 250], [-30, 400], [-56, 572]], [[36, 280], [44, 430], [40, 574]], [[-236, 150], [-190, 180], [-150, 184]], [[236, 150], [190, 180], [150, 184]]]) scribe(x, along(p, 10), 4, '#b9ab91', 0.8);
        scribe(x, [[0, 44], [0, 190]], 4, '#a6452c', 0.9);
        scribe(x, along([[-52, 0], [-28, 36], [0, 46], [28, 36], [52, 0]], 6), 7, '#a6452c', 0.9);
        for (const k of [-1, 1]) scribe(x, [[k * 318, 180], [k * 262, 266]], 7, '#a6452c', 0.9);
        scribe(x, along([[-182, 544], [0, 574], [182, 544]], 10), 7, '#a6452c', 0.9);
      }, -0.2),
      stain = pencilled(760, 700, 380, 40, (x) => {
        x.beginPath();
        THOBE.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
        x.clip();
        const r = rng(6);
        for (const [a, b, s] of [[-70, 500, 78], [70, 420, 62], [-56, 280, 48], [128, 540, 50], [-262, 210, 38], [30, 180, 30]])
          for (let i = 0; i < 34; i++) {
            const q = r() * TAU,
              m = Math.sqrt(r()) * s;
            scribe(x, [[a + Math.cos(q) * m - 16, b + Math.sin(q) * m * 0.8 + 11], [a + Math.cos(q) * m + 16, b + Math.sin(q) * m * 0.8 - 11]], 7, r() < 0.5 ? '#a07a4c' : '#83603a', 0.6);
          }
      }),
      grass = pencilled(W, 340, 0, 260, (x) => { reeds(x, 60, 70, 20, 170, 4); reeds(x, 1030, 70, 16, 190, 6); });
    return (x, t, d, clock = t) => {
      const wash = ease((clock - STORY.P[4].a + 0.2) / 3.2),
        lean = wind(clock, 2, 0.9);
      show(x, back);
      show(x, posts);
      show(x, robe, 520, 846, 1, lean);
      show(x, stain, 520, 846, 1 - wash, lean);
      river(x, L, clock);
      show(x, grass, 0, BANK + 30, 1, wind(clock, 5, 1.6));
    };
  },
};
