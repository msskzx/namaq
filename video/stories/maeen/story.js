const INK = { ink: '#3b2415', au: '#6b2a10' };
const page = (d, s = 104) => ({ d, s, f: 'Hf', ...INK });
const STORY = {
  title: ['بماء معين'],
  sub: 'سورة الملك، الآية ٣٠',
  ref: 'سورة الملك، الآية ٣٠',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 4,
  fps: 15,
  flat: 1,
  colors: { ink: INK.ink, gold: INK.au },
  pages: { 0: page(13, 98), 1: page(10, 98) },
  shots: [{ n: 'well' }, { n: 'spring', from: [1, -0.7], fade: 1.6 }],
};
const DAY = ['#f3dfb4', '#f0d6a4', '#ecc994', '#e6b985'];
const GROUND = 1130;
const heaven = (x, low) => {
  const g = x.createLinearGradient(0, 0, 0, low);
  DAY.forEach((c, i) => g.addColorStop(i / 3, c));
  x.fillStyle = g;
  x.fillRect(-40, 0, W + 80, low + 40);
};
const dune = (base, tall, k, seed) => (a) => base - tall * (0.5 + 0.5 * Math.sin(a * k + seed)) - tall * 0.24 * Math.sin(a * k * 2.3 + seed * 2);
const frond = (x, q, l, s, C) => {
  const P = Array.from({ length: 15 }, (_, i) => {
    const u = i / 14;
    return [Math.cos(q) * l * u, Math.sin(q) * l * u * (1 - u * 0.4) + u * u * 96 * s * (0.35 + Math.abs(Math.cos(q)))];
  });
  for (let i = 1; i < 14; i++) {
    const g = Math.atan2(P[i + 1]?.[1] - P[i][1] || 0.6, P[i + 1]?.[0] - P[i][0] || 1),
      z = 64 * s * Math.sin(Math.PI * Math.pow(i / 15, 0.6)),
      [a, b] = P[i];
    for (const e of [-1, 1]) {
      const m = g + e * 0.75;
      shape(x, [[a, b - 3], [a + Math.cos(m - 0.12) * z * 0.6, b + Math.sin(m - 0.12) * z * 0.6], [a + Math.cos(m) * z, b + Math.sin(m) * z], [a, b + 4]], C[i % 2]);
    }
  }
};
const palm = (s, lean) => ({
  trunk: poured(300, Math.ceil(620 * s), 150, Math.ceil(600 * s), (x) => {
    for (let i = 0; i < 16; i++) {
      const u = i / 16,
        v = (i + 1) / 16,
        w = (21 - u * 8) * s,
        a = lean * u * u,
        c = lean * v * v;
      shape(x, [[a - w, -u * 540 * s], [a + w, -u * 540 * s], [c + w * 0.7, -v * 540 * s], [c - w * 0.7, -v * 540 * s]], i % 2 ? '#7a4a2c' : '#8f5a36');
    }
  }, 4),
  crown: poured(640, 560, 320, 280, (x) => {
    for (let i = 0; i < 11; i++) frond(x, -Math.PI / 2 + (i - 5) * 0.44, (210 + (i % 3) * 22) * s, s, ['#6d8048', '#536a3c']);
  }, 4),
  top: [lean, -540 * s],
});
const SCENES = {
  well() {
    const C = 560,
      R = 116,
      FLOOR = 1790,
      BEDS = [
        [GROUND, '#d9a463', '#b77d42'],
        [1225, '#c98246', '#a4622f'],
        [1320, '#b5603a', '#8c4226'],
        [1410, '#d3a067', '#b07a44'],
        [1490, '#9c4f38', '#75341f'],
        [1590, '#7d5a4c', '#5b3d33'],
        [1700, '#59463f', '#3f2f2b'],
        [1815, '#3f3532', '#2c2422'],
      ].map(([y, c, seam], i) => [(a) => y + Math.sin(a * (0.0042 + i * 0.0006) + i * 1.9) * (i ? 20 : 7), c, seam]),
      LAND = poured(W, H, 0, 0, (x) => {
        heaven(x, GROUND);
        for (const [y, c] of [[dune(1080, 84, 0.005, 1), '#dfae78'], [dune(1120, 60, 0.007, 3.4), '#d49c62']]) bed(x, y, c);
        BEDS.forEach((b) => bed(x, ...b));
        const r = rng(4);
        for (let i = 0; i < 44; i++) {
          const a = r() * W,
            b = 1080 + r() * 800,
            s = 8 + r() * 17;
          if (Math.abs(a - C) < R + 60) continue;
          x.fillStyle = r() < 0.5 ? 'rgba(255,228,180,.34)' : 'rgba(44,22,16,.3)';
          x.beginPath();
          x.ellipse(a, b, s * 1.5, s, r() * 0.6, 0, TAU);
          x.fill();
        }
        shape(x, [[C - R, GROUND - 4], [C + R, GROUND - 4], [C + R, FLOOR], [C - R, FLOOR]], '#2d1d19');
      }),
      WATER = poured(2 * R + 60, 900, R + 30, 0, (x) => {
        const g = x.createLinearGradient(0, 0, 0, 760);
        ['#7fb9bd', '#3f8794', '#235a6d', '#1a4256'].forEach((c, i) => g.addColorStop(i / 3, c));
        x.fillStyle = g;
        x.fillRect(-R - 30, 0, 2 * R + 60, 900);
        x.fillStyle = '#c4e2da';
        x.fillRect(-R - 30, 0, 2 * R + 60, 11);
      }, 4),
      DAMP = poured(2 * R, 800, R, 0, (x) => {
        const g = x.createLinearGradient(0, 0, 0, 800);
        g.addColorStop(0, '#45312a');
        g.addColorStop(1, '#33251f');
        x.fillStyle = g;
        x.fillRect(-R, 0, 2 * R, 800);
      }, 3),
      STONES = poured(2 * R + 120, 1100, R + 60, 100, (x) => {
        const r = rng(8);
        for (const e of [-1, 1])
          for (let b = 6; b < FLOOR - GROUND + 20; b += 44)
            shape(x, [[e * (R - 6 - r() * 8), b], [e * (R + 34 + r() * 14), b + 2], [e * (R + 34 + r() * 14), b + 38], [e * (R - 6 - r() * 8), b + 39]], mix('#a08369', '#6b5142', r() * 0.8));
        for (let j = 0; j < 2; j++)
          for (let i = -3; i <= 3; i++) {
            const w = (2 * R + 96) / 7;
            shape(x, [[i * w - w / 2 + 2, -86 + j * 45], [i * w + w / 2 - 2, -86 + j * 45], [i * w + w / 2 - 2, -46 + j * 45], [i * w - w / 2 + 2, -46 + j * 45]], mix('#b99a7a', '#8c6d55', r()));
          }
      }, 4),
      FRAME = poured(420, 330, 210, 230, (x) => {
        shape(x, [[-172, 90], [-150, 90], [-140, -190], [-162, -190]], '#6d4026');
        shape(x, [[172, 90], [150, 90], [140, -190], [162, -190]], '#5e3520');
        shape(x, [[-186, -206], [186, -206], [186, -180], [-186, -180]], '#7c4a2b');
        x.strokeStyle = '#3f2417';
        x.lineWidth = 12;
        x.beginPath();
        x.arc(0, -150, 24, 0, TAU);
        x.stroke();
      }, 4),
      BUCKET = poured(150, 150, 75, 40, (x) => {
        x.strokeStyle = '#4a2c1a';
        x.lineWidth = 6;
        x.beginPath();
        x.arc(0, 22, 38, Math.PI, 0);
        x.stroke();
        shape(x, [[-44, 20], [44, 20], [33, 92], [-33, 92]], '#a3653a');
        shape(x, [[-42, 38], [42, 38], [41, 48], [-41, 48]], '#54331f');
        shape(x, [[-37, 70], [37, 70], [35, 80], [-35, 80]], '#54331f');
      }, 3),
      SHRUB = palm(0.5, -30);
    return (x, t, _, clock) => {
      const P = STORY.P,
        sunk = ease((clock - P[0].a - 1.4) / 8.6),
        level = lerp(1300, FLOOR + 14, sunk) + Math.sin(clock * 1.5) * 2.4 * (1 - sunk),
        drop = lerp(1185, 1610, ease((clock - P[0].a - 2.2) / 9.4)),
        sway = Math.sin(clock * 0.9) * 0.02;
      put(x, LAND, 0, 0);
      put(x, SHRUB.trunk, 190, GROUND + 30);
      put(x, SHRUB.crown, 190 + SHRUB.top[0], GROUND + 30 + SHRUB.top[1], { turn: Math.sin(clock * 0.7) * 0.016 });
      x.save();
      x.beginPath();
      x.rect(C - R, GROUND - 10, 2 * R, FLOOR - GROUND + 10);
      x.clip();
      put(x, DAMP, C, 1300);
      put(x, WATER, C + Math.sin(clock * 0.8) * 6, level);
      x.restore();
      put(x, STONES, C, GROUND);
      put(x, FRAME, C, GROUND - 50);
      x.strokeStyle = '#a07a52';
      x.lineWidth = 6;
      const far = (drop - GROUND + 200) * sway;
      x.beginPath();
      x.moveTo(C, GROUND - 176);
      x.lineTo(C - far, drop - 14);
      x.stroke();
      put(x, BUCKET, C - far, drop, { turn: sway });
    };
  },
  spring() {
    const Y = 1250,
      mid = (u) => 610 - 150 * Math.sin(u * 3.2) - 90 * u,
      wide = (u) => 40 + 330 * u * u + 90 * u,
      run = (u) => lerp(Y, H + 40, u),
      LAND = poured(W, H, 0, 0, (x) => {
        heaven(x, 1190);
        for (const [y, c] of [[dune(1110, 120, 0.0046, 0.6), '#dba673'], [dune(1150, 84, 0.006, 2.7), '#c98a58'], [dune(1190, 44, 0.008, 5), '#b9824a']]) bed(x, y, c);
        bed(x, (a) => 1200 + Math.sin(a * 0.006) * 12, '#c9a05c');
        const bank = (k) => [...Array.from({ length: 30 }, (_, i) => [mid(i / 29) - wide(i / 29) * k - 20 * k, run(i / 29)]), ...Array.from({ length: 30 }, (_, i) => [mid(1 - i / 29) + wide(1 - i / 29) * k + 20 * k, run(1 - i / 29)])];
        shape(x, bank(1.62), '#a8a556');
        shape(x, bank(1.38), '#7d8f47');
        shape(x, bank(1.14), '#5b7340');
      }),
      WATER = poured(W, H - 1080, 0, -1080, (x) => {
        shape(x, [...Array.from({ length: 40 }, (_, i) => [mid(i / 39) - wide(i / 39), run(i / 39)]), ...Array.from({ length: 40 }, (_, i) => [mid(1 - i / 39) + wide(1 - i / 39), run(1 - i / 39)])], '#4f9aa6');
        shape(x, [...Array.from({ length: 40 }, (_, i) => [mid(i / 39) - wide(i / 39) * 0.55, run(i / 39)]), ...Array.from({ length: 40 }, (_, i) => [mid(1 - i / 39) + wide(1 - i / 39) * 0.7, run(1 - i / 39)])], '#6cb3b8');
      }),
      RIPPLE = poured(260, 40, 130, 20, (x) => {
        x.fillStyle = '#d3ece2';
        x.beginPath();
        x.ellipse(0, 0, 118, 7, 0, 0, TAU);
        x.fill();
      }, 3),
      ROCKS = poured(620, 420, 310, 300, (x) => {
        for (const [a, b, s, c] of [[-150, 0, 130, '#8a6750'], [140, 10, 150, '#7d5a46'], [0, -96, 150, '#a27b5d'], [-70, -28, 90, '#6b4b3b'], [92, -40, 84, '#94705a']]) {
          const r = rng((s + a) | 0);
          shape(x, Array.from({ length: 11 }, (_, i) => [a + Math.cos((i / 11) * TAU) * s * (0.76 + r() * 0.3), b + Math.sin((i / 11) * TAU) * s * (0.52 + r() * 0.2)]), c);
          shape(x, [[a - s * 0.5, b - s * 0.3], [a + s * 0.2, b - s * 0.5], [a + s * 0.4, b - s * 0.28], [a - s * 0.2, b - s * 0.14]], mix(c, '#f0cf9e', 0.35));
        }
        shape(x, [[-46, 22], [-30, -26], [14, -34], [46, -8], [54, 26]], '#2d2320');
      }, 5),
      REED = poured(150, 260, 75, 250, (x) => {
        for (let i = -4; i <= 4; i++) {
          x.strokeStyle = i % 2 ? '#4c6638' : '#7c9148';
          x.lineWidth = 8;
          x.beginPath();
          x.moveTo(i * 7, 0);
          x.quadraticCurveTo(i * 8, -120, i * 15, -170 - ((i * 53) % 60));
          x.stroke();
        }
      }, 3),
      A = palm(0.74, -40),
      B = palm(0.6, 34),
      r = rng(6),
      DRIFT = Array.from({ length: 34 }, () => [r(), (r() - 0.5) * 1.3, 0.6 + r() * 0.7]);
    return (x, t, _, clock) => {
      put(x, LAND, 0, 0);
      put(x, B.trunk, 190, 1360);
      put(x, B.crown, 190 + B.top[0], 1360 + B.top[1], { turn: Math.sin(clock * 0.7 + 1) * 0.018 });
      put(x, WATER, 0, 0);
      for (const [a, side, k] of DRIFT) {
        const u = (a + clock * 0.034 * k) % 1,
          w = wide(u);
        put(x, RIPPLE, mid(u) + side * w * 0.62, run(u), { alpha: 0.75 * Math.sin(Math.PI * u), s: 0.12 + (w / 420) * 0.8 });
      }
      put(x, ROCKS, 610, 1230);
      put(x, A.trunk, 960, 1500);
      put(x, A.crown, 960 + A.top[0], 1500 + A.top[1], { turn: Math.sin(clock * 0.6) * 0.016 });
      [[330, 1430, 0.7], [96, 1560, 1.1], [880, 1580, 1], [980, 1720, 1.3], [30, 1800, 1.4]].forEach(([a, b, s], i) => put(x, REED, a, b, { s, turn: Math.sin(clock * 0.9 + i) * 0.035 }));
    };
  },
};
