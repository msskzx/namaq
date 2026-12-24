const page = (d, s = 84, o = {}) => ({ d, s, ...o });
const PALE = { ink: '#f3ead8', au: '#f3d6a8' };
const STORY = {
  title: ['عابر سبيل'],
  sub: 'صحيح البخاري ٦٤١٦',
  ref: 'صحيح البخاري ٦٤١٦',
  isnad: 1,
  hold: 3.4,
  fps: 15,
  flat: 1,
  colors: { ink: '#2b2a33', gold: '#8a4a2a' },
  pages: { 0: page(7.5, 56), 1: page(8, 76), 2: page(7.5, 84, PALE), 3: page(6.5, 90), 4: page(6.5, 96), 5: page(6.5, 96, PALE) },
  shots: [
    { n: 'road' },
    { n: 'dusk', from: [2, -0.7], fade: 1.6 },
    { n: 'dawn', from: [3, -0.7], fade: 1.6 },
    { n: 'tree', from: [4, -0.7], fade: 1.4 },
    { n: 'eve', from: [5, -0.7], fade: 1.8 },
  ],
};
const LAND = 1290;
/** Tones of the plate at each hour: the sky from top to bottom, three ranges from far to near, the ground, and the way. */
const HOURS = {
  day: { sky: ['#d9dccf', '#e6e0cd', '#efe3c8', '#eed6b0'], hills: ['#c3bfae', '#9da298', '#737d7c'], ground: ['#a3946f', '#5f5a49'], way: '#e2d0a8', leaf: '#4c5a4a', wood: '#3b3a3b', disc: '#fff6dd', at: [250, 900] },
  dusk: { sky: ['#232a40', '#34395a', '#6a5470', '#c07a5c'], hills: ['#5c4c66', '#3e3c58', '#292c44'], ground: ['#2d2f42', '#171a29'], way: '#5a5468', leaf: '#1a2030', wood: '#151826', ink: 0.3, disc: '#f0b276', at: [250, 1190] },
  dawn: { sky: ['#cfd6d8', '#e2d9cf', '#f0d3b8', '#f1bb8d'], hills: ['#d0a79a', '#a48a8c', '#76707c'], ground: ['#8b7d6f', '#4d4a4c'], way: '#dcc2a2', leaf: '#4a5450', wood: '#38363d', disc: '#ffeccb', at: [250, 1010] },
  eve: { sky: ['#2c3148', '#514a63', '#94636a', '#d58d62'], hills: ['#75596c', '#4f4660', '#33324a'], ground: ['#3c3745', '#1e1f2d'], way: '#7a6869', leaf: '#262837', wood: '#1c1d2a', ink: 0.4, disc: '#f6be84', at: [250, 1080] },
};
const crest = (base, tall, seed) => {
  const r = rng(seed),
    k = Array.from({ length: 5 }, () => r() * TAU);
  return (a) => base - tall * (0.5 + 0.34 * Math.sin(a * 0.0034 + k[0]) + 0.2 * Math.sin(a * 0.0083 + k[1]) + 0.09 * Math.sin(a * 0.021 + k[2]) + 0.04 * Math.sin(a * 0.057 + k[3]));
};
const ridgeOf = (y, C, low = H) =>
  plate(W + 160, H, 80, 0, (x) => {
    const P = Array.from({ length: 125 }, (_, i) => [-80 + i * 10, y(-80 + i * 10)]);
    shape(x, [...P, [W + 80, H], [-80, H]], wash(x, Math.min(...P.map((p) => p[1])), low, C));
  });
const way = (u) => [470 + 150 * Math.sin(u * 3.4 + 0.4) * (0.35 + u) - 60 * u, lerp(LAND + 6, H + 60, u * u * 0.55 + u * 0.45), 5 + 235 * u * u + 26 * u];
const boughs = (seed, s) => {
  const r = rng(seed),
    WOOD = [],
    TIPS = [];
  const grow = (a, b, q, l, w, n) => {
    const c = a + Math.cos(q) * l,
      d = b + Math.sin(q) * l,
      m = [(a + c) / 2 + (r() - 0.5) * l * 0.24, (b + d) / 2 + (r() - 0.5) * l * 0.14];
    WOOD.push([a, b, ...m, c, d, w]);
    if (n < 3) TIPS.push([c, d, n]);
    if (!n) return;
    const kids = n > 3 ? 3 : 2;
    for (let i = 0; i < kids; i++) grow(c, d, lerp(q, -Math.PI / 2, 0.12) + (i - (kids - 1) / 2) * (0.62 + r() * 0.3), l * (0.68 + r() * 0.14), w * 0.62, n - 1);
  };
  grow(0, 0, -Math.PI / 2 + 0.07, 190 * s, 40 * s, 5);
  return { WOOD, TIPS };
};
const treeOf = (hour, s, seed) => {
  const { WOOD, TIPS } = boughs(seed, s),
    n = Math.ceil(700 * s);
  const tuft = (part) =>
    plate(2 * n, 2 * n, n, Math.ceil(1.6 * n), (x) => {
      const r = rng(seed + part);
      TIPS.forEach(([a, b], i) => {
        if (i % 3 !== part) return;
        for (let k = 0; k < 15; k++) {
          const q = r() * TAU,
            l = Math.sqrt(r()) * 70 * s,
            z = (9 + r() * 9) * s,
            m = r() * TAU;
          x.fillStyle = mix(hour.leaf, hour.sky[2], r() * 0.34);
          x.beginPath();
          x.ellipse(a + Math.cos(q) * l * 1.5, b + Math.sin(q) * l * 0.8, z * 1.5, z * 0.72, m, 0, TAU);
          x.fill();
        }
      });
    });
  return {
    wood: plate(2 * n, 2 * n, n, Math.ceil(1.6 * n), (x) => {
      x.strokeStyle = hour.wood;
      x.lineCap = 'round';
      for (const [a, b, m, k, c, d, w] of WOOD) {
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(a, b);
        x.quadraticCurveTo(m, k, c, d);
        x.stroke();
      }
      shape(x, [[-20 * s, -60 * s], [20 * s, -60 * s], [58 * s, 16 * s], [-54 * s, 16 * s]], hour.wood);
    }),
    leaves: [0, 1, 2].map(tuft),
    tips: TIPS,
  };
};
const packOf = (hour) =>
  plate(420, 420, 210, 380, (x) => {
    const k = hour.ink ?? 0.74,
      [A, B, C] = [mix(hour.wood, '#a9583a', k), mix(hour.wood, '#cf8a5c', k), hour.wood];
    x.lineCap = 'round';
    x.strokeStyle = C;
    x.lineWidth = 11;
    x.beginPath();
    x.moveTo(118, 0);
    x.lineTo(-24, -330);
    x.stroke();
    x.fillStyle = 'rgba(0,0,0,.24)';
    x.beginPath();
    x.ellipse(0, 6, 170, 15, 0, 0, TAU);
    x.fill();
    x.fillStyle = A;
    x.beginPath();
    x.ellipse(-52, -62, 98, 64, -0.08, 0, TAU);
    x.fill();
    x.fillStyle = B;
    x.beginPath();
    x.ellipse(-66, -80, 66, 32, -0.2, 0, TAU);
    x.fill();
    x.strokeStyle = A;
    x.lineWidth = 6;
    for (const a of [-112, -84, -40, -10]) {
      x.beginPath();
      x.moveTo(-54 + (a + 54) * 0.2, -108);
      x.quadraticCurveTo(a, -90, a * 1.05, -56);
      x.stroke();
    }
    shape(x, [[-70, -112], [-38, -112], [-20, -164], [-54, -146], [-92, -160]], A);
    x.strokeStyle = C;
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(-72, -114);
    x.lineTo(-36, -114);
    x.stroke();
    shape(x, [[52, -98], [72, -128], [96, -128], [116, -98], [134, -40], [112, 0], [54, 0], [34, -40]], mix(hour.wood, '#9a7a52', k));
    shape(x, [[72, -128], [96, -128], [92, -154], [76, -154]], C);
    x.beginPath();
    x.moveTo(74, -146);
    x.bezierCurveTo(20, -190, 20, -90, 40, -50);
    x.stroke();
  });
const plateOf = (name, { near = false, fall = false } = {}) => () => {
  const hour = HOURS[name],
    [da, db] = hour.at,
    SKY = plate(W, H, 0, 0, (x) => {
      x.fillStyle = wash(x, 0, LAND, hour.sky);
      x.fillRect(0, 0, W, H);
      lamp(x, da, db, 620, hour.disc, 0.55);
    }, 0.8),
    DISC = plate(200, 200, 100, 100, (x) => {
      x.fillStyle = hour.disc;
      x.beginPath();
      x.arc(0, 0, 66, 0, TAU);
      x.fill();
    }, 0.5),
    FAR = ridgeOf(crest(1240, 210, 5), [hour.hills[0], mix(hour.hills[0], hour.sky[3], 0.75)], 1330),
    MID = ridgeOf(crest(1290, 150, 11), [hour.hills[1], mix(hour.hills[1], hour.sky[3], 0.55)], 1370),
    CLOSE = ridgeOf(crest(1330, 90, 23), [hour.hills[2], mix(hour.hills[2], hour.ground[0], 0.6)], 1380),
    FIELD = plate(W, H, 0, 0, (x) => {
      const y = (a) => LAND + 14 * Math.sin(a * 0.005 + 1);
      shape(x, [...Array.from({ length: 56 }, (_, i) => [i * 20, y(i * 20)]), [W, H], [0, H]], wash(x, LAND, H, hour.ground));
      const U = Array.from({ length: 46 }, (_, i) => way(i / 45));
      shape(x, [...U.map(([a, b, w]) => [a - w, b]), ...U.reverse().map(([a, b, w]) => [a + w, b])], wash(x, LAND, H, [mix(hour.way, hour.sky[3], 0.3), hour.way, mix(hour.way, hour.ground[1], 0.35)]));
      const r = rng(9);
      for (let i = 0; i < 96; i++) {
        const u = r(),
          [m, b, w] = way(u),
          e = r() < 0.5 ? -1 : 1,
          a = m + e * (w + 14 + r() * 420),
          s = 0.3 + u * 1.3;
        x.strokeStyle = mix(hour.ground[0], hour.ground[1], 0.35 + u * 0.65);
        x.lineWidth = 2 + 2 * s;
        for (const q of [-0.5, -0.15, 0.2, 0.55]) {
          x.beginPath();
          x.moveTo(a, b);
          x.quadraticCurveTo(a + q * 12 * s, b - 18 * s, a + q * 40 * s, b - (24 + r() * 14) * s);
          x.stroke();
        }
      }
    }),
    TREE = treeOf(hour, near ? 1 : 0.7, 21),
    [ta, tb] = near ? [700, 1700] : [840, 1560],
    PACK = packOf(hour),
    MIST = plate(1500, 260, 750, 130, (x) => {
      x.scale(1, 0.16);
      lamp(x, 0, 0, 740, hour.sky[3], 0.62);
    }, 0.2),
    LEAF = plate(60, 60, 30, 30, (x) => {
      x.fillStyle = mix(hour.leaf, hour.disc, 0.4);
      x.beginPath();
      x.ellipse(0, 0, 21, 9, 0, 0, TAU);
      x.fill();
    }, 0.6),
    r = rng(17),
    LOOSE = fall ? Array.from({ length: 16 }, (_, i) => [TREE.tips[(r() * TREE.tips.length) | 0], i * 0.55 + r() * 0.5, r()]) : [],
    STARS = name === 'dusk' ? Array.from({ length: 40 }, () => [r() * W, 700 + r() * 330, 1.6 + r() * 2.4, r()]) : [];
  return (x, t, d, clock) => {
    const sink = name === 'dusk' || name === 'eve' ? ease(t / (d + 3)) * 110 : name === 'dawn' ? -ease(t / (d + 3)) * 90 : 0;
    put(x, SKY, 0, 0);
    STARS.forEach(([a, b, s, q], i) => {
      x.globalAlpha = 0.6 * ease((t - 1.2 - q * 3) / 2) * (0.75 + 0.25 * Math.sin(clock * 0.8 + i));
      x.fillStyle = '#f4ead6';
      x.beginPath();
      x.arc(a, b, s, 0, TAU);
      x.fill();
    });
    x.globalAlpha = 1;
    const come = name === 'day' && !near ? 1 : ease((t - 1.2) / 1.2),
      go = fall ? 0 : ease((t - d + 1.1) / 1);
    put(x, DISC, da, db + sink, { alpha: come * (1 - go) });
    put(x, FAR, 0, 0);
    put(x, MIST, 420 + Math.sin(clock * 0.11) * 90, 1200, { alpha: 0.8 });
    put(x, MID, 0, 0);
    put(x, MIST, 700 - Math.sin(clock * 0.13 + 1) * 110, 1262, { alpha: 0.7 });
    put(x, CLOSE, 0, 0);
    put(x, FIELD, 0, 0);
    put(x, TREE.wood, ta, tb);
    TREE.leaves.forEach((l, i) => put(x, l, ta, tb, { skew: -Math.sin(clock * (0.62 + i * 0.13) + i * 1.7) * 0.007 }));
    LOOSE.forEach(([[a, b], at, q], i) => {
      const u = (t - at) / 5.5;
      if (u <= 0) return;
      const v = Math.min(1, u),
        go = 1 - Math.pow(1 - v, 1.4);
      put(x, LEAF, ta + a + Math.sin(v * 7 + i) * 38 - go * (60 + q * 170), lerp(tb + b, tb + 20 + q * 130, v), { alpha: Math.min(1, u * 8), turn: v * 5 * (q - 0.3) + i });
    });
    if (!near) put(x, PACK, ta - 96, tb + 58, { s: 0.86 });
  };
};
const SCENES = {
  road: plateOf('day'),
  dusk: plateOf('dusk'),
  dawn: plateOf('dawn'),
  tree: plateOf('day', { near: true }),
  eve: plateOf('eve', { near: true, fall: true }),
};
