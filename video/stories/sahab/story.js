const page = (d, s) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['يزجي سحابا'],
  sub: 'سورة النور، الآية ٤٣',
  ref: 'سورة النور، الآية ٤٣',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2.4,
  fps: 15,
  flat: 1,
  tau: '#ffecc9',
  colors: { ink: '#fdf5e3', gold: '#ffd58c' },
  pages: { 0: page(8, 92), 1: page(9, 92), 2: page(9, 92), 3: page(11, 74), 4: page(9, 92) },
  shots: [
    { n: 'driven' },
    { n: 'heaped', from: [1, -0.5], fade: 1.2 },
    { n: 'rain', from: [2, -0.5], fade: 1.3 },
    { n: 'hail', from: [3, -0.5], fade: 1.3 },
    { n: 'lightning', from: [4, -0.5], fade: 1.4 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const FAIR = ['#fffaf0', '#dfe6e6', '#8fa9bd'],
  FULL = ['#f4efe4', '#a9bccb', '#4a6a8c'],
  HEAVY = ['#c9d3d8', '#6f8aa4', '#2b4568'],
  STORM = ['#93a4b8', '#48607f', '#1c2f50'];
const country = (far, near, field, river, seed) =>
  layerOf((x) => {
    land(x, wavy(1452, 26, seed), far, { line: 0, fade: 170 });
    land(x, wavy(1500, 30, seed + 2), near, { line: 3, fade: 200 });
    land(x, wavy(1590, 16, seed + 4), field, { line: 3.4, fade: 360 });
    const L = [],
      R = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40,
        a = 660 - Math.sin(t * 4.2) * 190 * (0.3 + t) - t * 90,
        b = 1592 + Math.pow(t, 1.25) * 340,
        w = 5 + t * 125;
      L.push([a - w, b]);
      R.push([a + w, b]);
    }
    const g = x.createLinearGradient(0, 1590, 0, 1920);
    river.forEach((c, i) => g.addColorStop(i / (river.length - 1), c));
    x.beginPath();
    [...L, ...R.reverse()].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
    x.closePath();
    x.fillStyle = g;
    x.fill();
    x.strokeStyle = KEY;
    x.lineWidth = 3;
    x.stroke();
    const r = rng(seed * 7);
    for (let i = 0; i < 46; i++) {
      const u = r(),
        b = 1606 + Math.pow(u, 1.3) * 270,
        a = r() * W,
        t = Math.pow((b - 1592) / 340, 0.8),
        c = 660 - Math.sin(t * 4.2) * 190 * (0.3 + t) - t * 90,
        s = 13 + u * 30;
      if (Math.abs(a - c) < 30 + t * 150 + s) continue;
      const leafs = [
        [-0.7, 0.1, 0.72],
        [0.7, 0.12, 0.68],
        [0, -0.3, 0.95],
      ];
      const disc = ([dx, dy, k], more) => {
        x.beginPath();
        x.arc(a + dx * s, b + dy * s, s * k + more, 0, TAU);
        x.fill();
      };
      x.fillStyle = KEY;
      leafs.forEach((l) => disc(l, 2.4));
      const q = x.createLinearGradient(0, b - s * 1.3, 0, b + s * 0.8);
      q.addColorStop(0, mix(field[0], '#fff6d8', 0.3));
      q.addColorStop(1, mix(field.at(-1), '#0f2a3a', 0.4));
      x.fillStyle = q;
      leafs.forEach((l) => disc(l, 0));
    }
    washi(x, seed + 9, [0, 1400, W, 520]);
  });
const HEAP = [
  [560, 1010, 420, 270, 5, -780, 60],
  [340, 1130, 520, 300, 12, -900, -40],
  [760, 1140, 540, 300, 13, 860, -70],
  [540, 1190, 480, 260, 18, 700, 110],
  [370, 1300, 620, 260, 16, -820, 30],
  [730, 1310, 620, 250, 5, 780, 20],
];
const LAYERS = {
  driven() {
    return {
      sky: bokashi([[0, '#1b3a66'], [0.3, '#2f5c8a'], [0.46, '#86abc0'], [0.62, '#f1dfc0'], [0.74, '#f0bd9a'], [1, '#f0bd9a']], 1),
      land: country(['#8fb0b4', '#d5d8c4'], ['#5f8f86', '#a8bf98'], ['#8fae6a', '#5b8a5c'], ['#e9e2cc', '#5f93b0', '#2f5c8a'], 1),
      c0: cloud(240, 960, 340, 170, FAIR, 3),
      c1: cloud(800, 1060, 420, 200, FAIR, 5),
      c2: cloud(420, 1210, 300, 140, FAIR, 7),
      c3: cloud(930, 1310, 260, 110, FAIR, 9),
      c4: cloud(120, 1360, 230, 90, FAIR, 2),
    };
  },
  heaped() {
    return {
      sky: bokashi([[0, '#18335c'], [0.32, '#2c547f'], [0.48, '#7a9cb2'], [0.64, '#dcd6c0'], [0.76, '#e5bd9c'], [1, '#e5bd9c']], 2),
      land: country(['#86a4ac', '#c9cfc0'], ['#55837f', '#9ab394'], ['#82a266', '#4f7c58'], ['#dcd8c6', '#568aa8', '#2a547f'], 1),
      ...Object.fromEntries(HEAP.map(([cx, base, w, h, seed], i) => [`h${i}`, cloud(cx, base, w, h, FULL, seed)])),
    };
  },
  rain() {
    return {
      sky: bokashi([[0, '#14294c'], [0.4, '#223f66'], [0.56, '#6c879c'], [0.74, '#b9c1b8'], [1, '#b9c1b8']], 3),
      land: country(['#6f8d9a', '#9db0ac'], ['#416a70', '#7b998a'], ['#668a5c', '#3d6550'], ['#b9c5c0', '#47789a', '#234a74'], 1),
      back: cloud(560, 1060, 1180, 260, HEAVY, 31),
      left: cloud(250, 1130, 760, 280, HEAVY, 33),
      right: cloud(880, 1120, 720, 270, HEAVY, 35),
    };
  },
  hail() {
    return {
      sky: bokashi([[0, '#1a3358'], [0.38, '#2b5078'], [0.52, '#7396ad'], [0.68, '#e6dcc0'], [0.78, '#efc79c'], [1, '#efc79c']], 4),
      land: country(['#86a4ac', '#cfd2bf'], ['#55837f', '#a2b894'], ['#86a666', '#4f7c58'], ['#dcd8c6', '#568aa8', '#2a547f'], 1),
      white: layerOf((x) => {
        const r = rng(41);
        for (let i = 0; i < 620; i++) {
          const a = r() * 470 * (0.4 + r() * 0.6),
            b = 1580 + r() * 320;
          x.fillStyle = r() < 0.8 ? '#fbf8ee' : '#b9cbd6';
          x.beginPath();
          x.ellipse(a, b, 2.6 + r() * 3.4, 2 + r() * 2.4, 0, 0, TAU);
          x.fill();
        }
      }),
      peak0: cloud(170, 1200, 720, 500, FULL, 51, 5),
      peak1: cloud(440, 1215, 580, 400, FULL, 53, 4),
      peak2: cloud(200, 1240, 640, 210, HEAVY, 55, 3),
    };
  },
  lightning() {
    return {
      sky: bokashi([[0, '#0b1730'], [0.4, '#152a4c'], [0.58, '#34506f'], [0.76, '#71808a'], [1, '#71808a']], 6),
      land: country(['#3c556e', '#5a7182'], ['#23425a', '#446070'], ['#33584f', '#1d3a40'], ['#74889a', '#2f5678', '#162f54'], 1),
      back: cloud(540, 1200, 1240, 290, STORM, 61),
      left: cloud(230, 1250, 780, 270, STORM, 63),
      right: cloud(900, 1240, 740, 260, STORM, 65),
      bolt: layerOf((x) => {
        const r = rng(8);
        const strike = (a, b, end, w) => {
          const P = [[a, b]];
          while (b < end) {
            a += (r() - 0.52) * 74;
            b += 24 + r() * 30;
            P.push([a, b]);
            if (w > 6 && r() < 0.24) strike(a, b, b + 90 + r() * 130, w * 0.45);
          }
          for (const [colour, k] of [
            ['#ffdf9a', 2.2],
            ['#fffdf2', 1],
          ]) {
            x.strokeStyle = colour;
            for (let i = 1; i < P.length; i++) {
              x.lineWidth = Math.max(1.5, w * k * (1 - (i / P.length) * 0.6));
              x.beginPath();
              x.moveTo(...P[i - 1]);
              x.lineTo(...P[i]);
              x.stroke();
            }
          }
        };
        strike(590, 1210, 1500, 9);
      }),
    };
  },
};
const scatter = rng(17),
  DROPS = Array.from({ length: 330 }, () => [scatter(), scatter(), 0.8 + scatter() * 0.5, scatter()]);
const downpour = (pen, clock, wind, amount, from, alpha) => {
  const near = [],
    far = [];
  for (const [u, phase, speed, first] of DROPS) {
    if (first > amount) continue;
    const down = (phase + clock * speed * 0.62) % 1,
      y = from + down * (1920 - from),
      x = u * 1300 - 110 - down * (120 - wind * 900),
      l = 70 + speed * 60,
      ends = first < 0.45 ? near : far;
    ends.push(x, y, x - l * (0.15 - wind), y + l);
  }
  pen.streaks(far, 2, [226, 236, 238], 0.5 * alpha);
  pen.streaks(near, 3.4, [244, 247, 240], 0.72 * alpha);
};
const flash = (clock) => {
  const u = clock % 4.2;
  return Math.pow(ease(u / 0.35), 1) * (1 - ease((u - 0.5) / 1.7));
};
const FRAMES = {
  driven(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('land');
    [
      ['c4', 7, 0.6],
      ['c3', 8, 1.2],
      ['c0', 15, 2.1],
      ['c2', 12, 3.2],
      ['c1', 19, 4],
    ].forEach(([name, speed, phase]) => pen.layer(name, 1, 90 - grown * speed + wind * speed * 40, Math.sin(clock * 0.5 + phase) * 5));
  },
  heaped(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('land');
    HEAP.forEach(([, , , , , dx, dy], i) => {
      const come = ease((grown - i * 0.55) / 4.6);
      pen.layer(`h${i}`, 1, dx * (1 - come) + Math.sin(clock * 0.4 + i) * 6 + wind * 120, 80 + dy * (1 - come) + Math.sin(clock * 0.5 + i * 1.3) * 4);
    });
  },
  rain(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('land');
    downpour(pen, clock, wind, ease((grown - 0.6) / 3), 1010, 1);
    pen.layer('back', 1, Math.sin(clock * 0.3) * 10 + wind * 90, 60);
    pen.layer('left', 1, -90 * (1 - ease(grown / 4)) + Math.sin(clock * 0.27) * 12 + wind * 140, 60);
    pen.layer('right', 1, 90 * (1 - ease(grown / 4)) - Math.sin(clock * 0.24) * 12 + wind * 140, 60);
  },
  hail(pen, { clock, grown, wind }) {
    pen.layer('sky');
    pen.layer('land');
    pen.layer('white', ease((grown - 3) / 6));
    const falling = ease((grown - 1) / 3);
    for (const [u, phase, speed, first] of DROPS) {
      if (first > falling * 0.75) continue;
      const down = (phase + clock * speed * 0.55) % 1;
      pen.dot(20 + u * 600 - down * (90 - wind * 700), 1180 + down * 600, 3.5 + first * 6, [252, 250, 242], 0.95);
    }
    const drift = Math.sin(clock * 0.25) * 10 + wind * 110;
    pen.layer('peak0', 1, drift);
    pen.layer('peak1', 1, drift * 1.4);
    pen.layer('peak2', 1, drift * 0.7);
  },
  lightning(pen, { clock, grown, wind }) {
    const lit = flash(clock) * ease(grown / 1.5);
    pen.layer('sky');
    pen.glow(600, 1230, 800, [[255, 236, 190], [190, 200, 230], [90, 120, 180]], [0.75 * lit, 0.32 * lit, 0], [0, 0.4, 1]);
    pen.layer('land');
    downpour(pen, clock, wind, 0.8, 1130, 0.6);
    pen.layer('back', 1, Math.sin(clock * 0.3) * 8 + wind * 90);
    pen.layer('bolt', lit);
    pen.layer('left', 1, Math.sin(clock * 0.27) * 10 + wind * 140);
    pen.layer('right', 1, -Math.sin(clock * 0.24) * 10 + wind * 140);
    pen.glow(600, 1170, 520, [[255, 240, 205], [220, 215, 225], [120, 140, 190]], [0.42 * lit, 0.2 * lit, 0], [0, 0.45, 1]);
  },
};
const SCENES = live(LAYERS, FRAMES);
