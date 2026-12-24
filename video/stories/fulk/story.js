const page = (d, s, o) => ({ d, s, f: 'Hf', ...o });
const STORY = {
  title: ['في موج كالجبال'],
  sub: 'سورة هود، الآيات ٤٢ إلى ٤٤',
  ref: 'سورة هود، الآيات ٤٢ إلى ٤٤',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة\nو«تفسير السعدي»',
  hold: 2.4,
  fps: 15,
  flat: 1,
  colors: { ink: '#fff7e6', gold: '#ffdfae' },
  pages: { 0: page(9, 90), 1: page(10, 74), 2: page(11, 72), 3: page(8, 88), 4: page(10, 76), 5: page(10, 84) },
  shots: [
    { n: 'waves' },
    { n: 'apart', from: [1, -0.5], fade: 1.3 },
    { n: 'covered', from: [3, -0.5], fade: 1.2 },
    { n: 'swallow', from: [4, -0.5], fade: 1.3 },
    { n: 'judi', from: [5, -0.5], fade: 1.4 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const { ARK } = LIVE.fulk;
const hand = (seed) => {
  const r = rng(seed);
  return (a, b) => a + (b - a) * r();
};
const air = (stops, light) => (x) => {
  const g = x.createLinearGradient(0, 0, 0, 1400);
  stops.forEach(([p, c]) => g.addColorStop(p, c));
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  if (!light) return;
  const [cx, cy, reach, c] = light,
    l = x.createRadialGradient(cx, cy, 10, cx, cy, reach);
  l.addColorStop(0, c + 'e0');
  l.addColorStop(0.5, c + '55');
  l.addColorStop(1, c + '00');
  x.fillStyle = l;
  x.fillRect(0, 0, W, H);
};
const STORM = [[0, '#0d141d'], [0.45, '#1b2935'], [0.68, '#33464f'], [0.84, '#7d8478'], [1, '#d9c08a']];
const cloudBank = (rows, seed) => {
  const U = hand(seed);
  return (x) => {
    for (const [y, amp, colour, tilt] of rows) {
      const edge = [];
      for (let a = -300; a < W + 300; a += U(110, 230)) edge.push([a, y + tilt * a + U(-14, 14)]);
      x.filter = 'blur(12px)';
      x.fillStyle = colour;
      x.beginPath();
      x.moveTo(-340, 480);
      x.lineTo(...edge[0]);
      edge.slice(1).forEach(([a, b], i) => {
        const [p, q] = edge[i];
        x.quadraticCurveTo((p + a) / 2, Math.max(q, b) + amp * U(0.7, 1.3), a, b);
      });
      x.lineTo(W + 340, 480);
      x.fill();
      x.filter = 'none';
    }
    const fade = x.createLinearGradient(0, 440, 0, 800);
    fade.addColorStop(0, '#000');
    fade.addColorStop(1, '#0000');
    x.globalCompositeOperation = 'destination-out';
    x.fillStyle = fade;
    x.fillRect(-340, 430, W + 700, 370);
    x.globalCompositeOperation = 'source-over';
  };
};
const FOAM = ['#ece6d0', '#cfd6ca', '#a3b9b7'];
const crest = (x, U, { at: [cx, cy], left, right, foot, tones: [mid, lit, dark], k = 1 }) => {
  const steep = (t) => Math.pow(t, 1.7),
    tall = foot - cy;
  const back = (t) => [cx - left * steep(t) + 18 * k * Math.sin(t * 9) * t, cy + tall * Math.pow(steep(t), 0.68)],
    face = (t) => [cx + right * steep(t) + (t < 0.25 ? Math.sin((t / 0.25) * Math.PI) * 16 * k : 0), cy + tall * Math.pow(steep(t), 0.74)];
  const edge = (f) => Array.from({ length: 35 }, (_, i) => f(i / 34)).map(([a, b], i) => [a + U(-4, 4), b + (i ? U(-7, 7) : 0)]);
  const A = edge(back),
    B = edge(face);
  x.save();
  path(x, [...[...A].reverse(), ...B, [B[34][0], H + 200], [A[34][0], H + 200]]);
  x.fillStyle = mid;
  x.fill();
  x.clip();
  x.fillStyle = dark;
  x.beginPath();
  x.moveTo(cx - 4, cy);
  B.forEach((p) => x.lineTo(...p));
  x.lineTo(cx + right * 0.35, foot + 60);
  x.quadraticCurveTo(cx + right * 0.02, cy + tall * 0.62, cx + right * 0.1, cy + tall * 0.25);
  x.quadraticCurveTo(cx + 6, cy + tall * 0.08, cx - 4, cy);
  x.fill();
  for (let i = 0; i < 46; i++) {
    const [a, b] = back(U(0.02, 0.98)),
      d = U(60, 300) * k;
    x.strokeStyle = U(0, 1) < 0.6 ? lit : dark;
    x.globalAlpha = U(0.25, 0.8);
    x.lineWidth = U(3, 13) * k;
    x.beginPath();
    x.moveTo(a + U(0, 20), b + U(6, 40));
    x.quadraticCurveTo(a + d * 0.35, b + d * 0.55, a + d * 0.9 + U(0, 60), b + d * U(0.9, 1.3));
    x.stroke();
  }
  for (let i = 0; i < 20; i++) {
    const [a, b] = face(U(0.05, 0.95));
    x.strokeStyle = lit;
    x.globalAlpha = U(0.15, 0.45);
    x.lineWidth = U(2, 7) * k;
    x.beginPath();
    x.moveTo(a - U(6, 40), b + U(16, 60));
    x.quadraticCurveTo(a - 60, b + 80, a - U(40, 120), b + U(110, 220));
    x.stroke();
  }
  x.restore();
  for (const [P, share] of [[A, 0.72], [B, 0.6]]) {
    const n = Math.floor(P.length * share);
    for (let i = 0; i < n; i++) {
      const f = 1 - i / n,
        [a, b] = P[i],
        [c, d] = P[Math.min(i + 2, P.length - 1)];
      for (let j = 0; j < 4; j++) {
        x.strokeStyle = FOAM[Math.floor(U(0, 2.99))];
        x.globalAlpha = (0.08 + 0.85 * f) * U(0.5, 1);
        x.lineWidth = U(2, 11) * k * (0.12 + f * f);
        path(x, [[a + U(-6, 6), b + U(-4, 16) * k], [c + U(-6, 6), d + U(-4, 18) * k]], false);
        x.stroke();
      }
    }
  }
  x.globalAlpha = 1;
};
const swell = (x, U, y, amp, [mid, lit, dark]) => {
  x.fillStyle = mid;
  path(x, [...Array.from({ length: 60 }, (_, i) => [-300 + i * 29, y + Math.sin(i * 0.34 + y) * amp + Math.sin(i * 0.8) * amp * 0.3]), [W + 320, H + 200], [-320, H + 200]]);
  x.fill();
  x.save();
  x.clip();
  for (let i = 0; i < 70; i++) {
    const a = U(-300, W + 300),
      b = y + U(0, 500);
    x.strokeStyle = U(0, 1) < 0.5 ? lit : dark;
    x.globalAlpha = U(0.2, 0.6);
    x.lineWidth = U(4, 14);
    x.beginPath();
    x.moveTo(a, b);
    x.quadraticCurveTo(a + 90, b + U(-30, 10), a + U(150, 280), b + U(-6, 30));
    x.stroke();
  }
  x.restore();
};
const finer = (scale, layer, seed) => ({ ...oiled(layer, seed), scale });
const TONES = [
  ['#2a4550', '#43656f', '#1d323c'],
  ['#1f3a45', '#385c67', '#152a33'],
  ['#132830', '#294b56', '#0c1b21'],
];
const sea = (tone, low, crests, seed) => {
  const top = Math.min(low - 40, ...crests.map(({ at }) => at[1])) - 20;
  return finer(
    0.85,
    layerOf(
      (x) => {
        const U = hand(seed);
        swell(x, U, low, 26, TONES[tone]);
        crests.forEach((each) => crest(x, U, { tones: TONES[tone], ...each }));
      },
      W + 600,
      H + 130 - top,
      -300,
      top,
    ),
    seed,
  );
};
const spray = (crests, seed) =>
  layerOf((x) => {
    const U = hand(seed);
    for (const { at: [cx, cy], k = 1 } of crests)
      for (let i = 0; i < 34; i++) {
        x.fillStyle = FOAM[0];
        x.globalAlpha = U(0.3, 0.9);
        x.beginPath();
        x.arc(cx + U(-30, 120) * k, cy - U(-6, 56) * k, U(1.2, 4.6) * k, 0, TAU);
        x.fill();
      }
  });
const FAR = [{ at: [150, 1010], left: 470, right: 420, foot: 1370, k: 0.8 }, { at: [1000, 960], left: 440, right: 420, foot: 1410 }],
  MIDDLE = [{ at: [310, 1370], left: 520, right: 470, foot: 1660 }, { at: [900, 1430], left: 560, right: 440, foot: 1740, k: 1.05 }],
  NEAR = [{ at: [120, 1590], left: 420, right: 640, foot: 1960, k: 1.15 }, { at: [770, 1690], left: 640, right: 560, foot: 2040, k: 1.2 }],
  BETWEEN = [{ at: [430, 940], left: 690, right: 640, foot: 1720, k: 1.5 }];
const ark = () =>
  finer(
    1,
    layerOf(
      (x) => {
        x.translate(...ARK);
        const hull = x.createLinearGradient(-150, 0, 170, 0);
        [[0, '#3a2418'], [0.55, '#7a4a2a'], [1, '#c08648']].forEach(([p, c]) => hull.addColorStop(p, c));
        x.fillStyle = hull;
        x.beginPath();
        x.moveTo(-176, -46);
        x.quadraticCurveTo(-120, 58, -40, 66);
        x.lineTo(70, 66);
        x.quadraticCurveTo(140, 50, 188, -58);
        x.quadraticCurveTo(100, -14, 0, -14);
        x.quadraticCurveTo(-100, -14, -176, -46);
        x.fill();
        x.strokeStyle = '#2a1810';
        x.lineWidth = 3;
        for (const d of [10, 26, 42]) {
          x.beginPath();
          x.moveTo(-150 + d * 1.4, -34 + d);
          x.quadraticCurveTo(0, d + 2, 164 - d * 1.1, -40 + d);
          x.stroke();
        }
        const flat = (colour, P) => {
          x.fillStyle = colour;
          path(x, P);
          x.fill();
        };
        flat('#4b2e1d', [[-88, -74], [88, -74], [88, -12], [-88, -12]]);
        flat('#a87342', [[30, -74], [88, -74], [88, -12], [30, -12]]);
        for (const q of [-62, -22, 10]) flat('#24150d', [[q, -54], [q + 14, -54], [q + 14, -34], [q, -34]]);
        flat('#5f3b23', [[-108, -70], [-74, -104], [78, -104], [110, -72]]);
        flat('#d09a58', [[46, -104], [78, -104], [110, -72], [58, -71]]);
      },
      420,
      220,
      ARK[0] - 210,
      ARK[1] - 130,
    ),
    41,
  );
const rocks = (x, U, P, [base, lit, dark], foot) => {
  x.save();
  path(x, [[P[0][0], foot], ...P, [P[P.length - 1][0], foot]]);
  x.fillStyle = base;
  x.fill();
  x.clip();
  P.slice(1).forEach(([c, d], i) => {
    const [a, b] = P[i];
    for (let n = 0; n < 5; n++) {
      const f = U(0, 0.6),
        p = a + (c - a) * f,
        q = b + (d - b) * f,
        w = (c - a) * U(0.3, 0.7),
        h = U(90, 420);
      x.fillStyle = d < b ? dark : lit;
      x.globalAlpha = U(0.25, 0.7);
      path(x, [[p, q], [p + w, q + ((d - b) * w) / (c - a)], [p + w * U(0.6, 1.5), q + h], [p + w * U(-0.6, 0.3), q + h * U(0.7, 1.1)]]);
      x.fill();
    }
  });
  x.restore();
};
const range = (U, y, amp, step) => {
  const P = [];
  for (let a = -60; a < W + 60 + step; a += step * U(0.6, 1.4)) P.push([a, y - amp * U(0, 1)]);
  return P;
};
const WET = ['#4a4038', '#7d6650', '#2b2625'],
  PALE = ['#4b5862', '#76828a', '#36424c'];
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const FARS = once(() => sea(0, 1330, FAR, 3)),
  MIDDLES = once(() => sea(1, 1610, MIDDLE, 5)),
  NEARS = once(() => sea(2, 1850, NEAR, 7)),
  SPRAYS = [once(() => spray(FAR, 11)), once(() => spray(MIDDLE, 13)), once(() => spray(NEAR, 17))],
  CLOUDS = once(() => oiled(layerOf(cloudBank([[1030, 40, '#46555c', -0.08], [930, 54, '#2b3a45', -0.07], [800, 60, '#1c2833', -0.05]], 4), W + 600, 760, -300, 440), 19)),
  DARK = once(() => oiled(layerOf(air(STORM, [620, 1230, 380, '#f0d79c'])), 23)),
  SHIP = once(ark),
  MOUNTAIN = once(() =>
    oiled(
      layerOf((x) => rocks(x, hand(29), [[40, 1500], [150, 1290], [230, 1240], [330, 1050], [400, 990], [470, 1070], [560, 1130], [640, 1290], [780, 1480], [960, 1700]], WET, 1760), W + 200, 800, 0, 960),
      29,
    ),
  );
const water = () => ({ w0: FARS(), s0: SPRAYS[0](), w1: MIDDLES(), s1: SPRAYS[1](), w2: NEARS(), s2: SPRAYS[2]() });
const LAYERS = {
  waves: () => ({ sky: DARK(), clouds: CLOUDS(), ark: SHIP(), ...water() }),
  apart: () => ({ sky: DARK(), clouds: CLOUDS(), ark: SHIP(), ...water(), mountain: MOUNTAIN() }),
  covered: () => ({ sky: DARK(), clouds: CLOUDS(), ark: SHIP(), ...water(), mountain: MOUNTAIN(), wall: sea(0, 1560, BETWEEN, 31), spray: spray(BETWEEN, 37) }),
  swallow() {
    const U = hand(43);
    return {
      sky: oiled(layerOf(air([[0, '#131d29'], [0.5, '#27394a'], [0.75, '#5d6d75'], [1, '#d3b687']], [780, 1220, 560, '#edd09a'])), 43),
      clouds: CLOUDS(),
      hills: oiled(layerOf((x) => {
        rocks(x, U, range(U, 1290, 120, 90), PALE, 1560);
        rocks(x, U, [[-40, 1260], [70, 1170], [160, 1200], [290, 1060], [380, 1150], [520, 1260], [700, 1370], [1120, 1420]], WET, 1700);
      }, W, 700, 0, 1000), 47),
      land: oiled(layerOf((x) => {
        x.fillStyle = '#4f4238';
        x.beginPath();
        x.moveTo(-20, 1500);
        x.quadraticCurveTo(400, 1410, 1100, 1480);
        x.lineTo(1100, H);
        x.lineTo(-20, H);
        x.fill();
        x.save();
        x.clip();
        for (let i = 0; i < 170; i++) {
          const a = U(-160, W),
            b = 1440 + Math.pow(U(0, 1), 1.2) * 480;
          x.strokeStyle = ['#6f5c47', '#35302d', '#86704f', '#41372f', '#4d6267'][Math.floor(U(0, 4.99))];
          x.globalAlpha = U(0.2, 0.6);
          x.lineWidth = U(4, 16);
          x.beginPath();
          x.moveTo(a, b);
          x.quadraticCurveTo(a + 120, b - U(6, 26), a + U(160, 340), b + U(-8, 16));
          x.stroke();
        }
        x.restore();
      }, W, 520, 0, 1400), 53),
      w0: FARS(),
      w1: MIDDLES(),
      w2: NEARS(),
    };
  },
  judi() {
    const U = hand(59);
    return {
      sky: oiled(layerOf(air([[0, '#16222e'], [0.45, '#2c4252'], [0.72, '#6f7f80'], [1, '#e6b978']], [230, 1240, 560, '#f8dda0'])), 59),
      hills: oiled(layerOf((x) => rocks(x, U, range(U, 1350, 90, 80), PALE, 1640), W, 440, 0, 1220), 61),
      judi: finer(0.85, layerOf((x) => rocks(x, U, [[230, 1660], [340, 1500], [410, 1510], [500, 1340], [556, 1272], [840, 1262], [905, 1330], [960, 1310], [1030, 1180], [1140, 1090]], ['#4d4038', '#a37a50', '#2f2a2a'], H), W, 860, 0, 1060), 67),
      ark: SHIP(),
      stones: oiled(layerOf((x) => rocks(x, U, [[520, 1440], [560, 1290], [640, 1272], [760, 1282], [860, 1266], [920, 1440]], ['#5a4a3e', '#a37a50', '#3a312d'], 1520), W, 300, 0, 1240), 71),
      water: oiled(layerOf((x) => {
        x.fillStyle = '#33525c';
        x.fillRect(-300, 1610, W + 600, 400);
        for (let i = 0; i < 230; i++) {
          const b = 1614 + Math.pow(U(0, 1), 1.3) * 330,
            a = U(-300, W + 200),
            near = Math.abs(a + 80 - 230) < 200;
          x.strokeStyle = near && U(0, 1) < 0.7 ? ['#e8c88e', '#c9a56d'][Math.floor(U(0, 1.99))] : ['#4d7079', '#24404a', '#5f8386', '#1c343d'][Math.floor(U(0, 3.99))];
          x.globalAlpha = U(0.3, 0.8);
          x.lineWidth = (U(3, 12) * (b - 1400)) / 400;
          path(x, [[a, b], [a + U(70, 260), b + U(-3, 5)]], false);
          x.stroke();
        }
        x.globalAlpha = 1;
      }, W + 600, 330, -300, 1600), 73),
    };
  },
};
const SCENES = live(LAYERS, LIVE.fulk.frames);
