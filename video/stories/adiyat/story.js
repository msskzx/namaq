const beat = (d, s = 100) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['والعاديات ضبحا'],
  sub: 'سورة العاديات، الآيات ١ إلى ٥',
  ref: 'سورة العاديات، الآيات ١ إلى ٥',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2,
  fps: 15,
  shade: '12,10,18',
  colors: { ink: '#fff4dd', gold: '#f2bd6b' },
  pages: { 0: beat(6), 1: beat(5.5), 2: beat(5.5), 3: beat(5.5), 4: beat(6) },
  shots: [
    { n: 'run', shade: 0.6 },
    { n: 'sparks', from: [1, -0.4], fade: 0.6, shade: 0.6 },
    { n: 'dawn', from: [2, -0.6], fade: 1.2, shade: 0.55 },
    { n: 'dust', from: [3, -0.5], fade: 0.9, shade: 0.6 },
    { n: 'midst', from: [4, -0.5], fade: 0.9, shade: 0.7 },
  ],
};
const GAIT = [0, 0.15, 0.3, 0.48];
const STRIDE = 0.92;
const wall = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
const range = (y, amp, sd, width = W) => {
  const P = ridge(-40, width + 40, y, amp, sd, 34);
  return [...P, [width + 40, H + 40], [-40, H + 40]];
};
const print = (x, a, b, s, q, colour, alpha = 1) => {
  x.save();
  x.translate(a, b);
  x.rotate(q);
  x.scale(s, s * 0.62);
  x.globalAlpha = alpha;
  x.fillStyle = '#050409';
  x.beginPath();
  x.ellipse(0, 0, 25, 30, 0, 0, TAU);
  x.fill();
  x.strokeStyle = colour;
  x.lineCap = 'round';
  for (const [R, w] of [
    [27, 5],
    [21, 2.4],
  ]) {
    x.lineWidth = w;
    x.beginPath();
    x.arc(0, 0, R, Math.PI * 0.74, Math.PI * 2.26);
    x.stroke();
  }
  x.restore();
  x.globalAlpha = 1;
};
const tents = (x, a, b, s, sd, lit) => {
  const r = rng(sd),
    w = 92 * s,
    h = 40 * s,
    P = [
      [a - w, b],
      [a - w * 0.55, b - h * (0.8 + r() * 0.2)],
      [a, b - h * 1.08],
      [a + w * 0.5, b - h * (0.76 + r() * 0.2)],
      [a + w, b],
    ];
  scratches(x, P, { sd, dir: 1.2, gap: 6 * s, long: 26 * s, width: 1.8 * s, colour: lit, tone: (u) => 0.35 + (u - a + w) / w / 3 });
  scratchedEdge(x, P, lit, sd, 2.2 * s);
  x.fillStyle = '#050409';
  x.beginPath();
  x.moveTo(a - 13 * s, b);
  x.lineTo(a - 3 * s, b - h * 0.66);
  x.lineTo(a + 12 * s, b);
  x.fill();
};
const SCENES = {
  run() {
    const sky = cv(W, H),
      far = cv(W * 2, H),
      near = cv(W * 2, H),
      r = rng(4);
    scratches(sky, wall(0, 0, W, 1300), {
      sd: 2,
      gap: 12,
      long: 150,
      width: 1.7,
      colour: (a, b) => mix('#2a3560', '#7b6f9c', b / 1300),
      tone: (a, b) => 0.18 + 0.5 * (b / 1300) ** 2,
    });
    for (let i = 0; i < 60; i++) {
      const a = r() * W,
        b = r() * 1050;
      if (b > 205 && b < 780) continue;
      sky.fillStyle = '#fbeecb';
      sky.globalAlpha = 0.5 + r() * 0.5;
      sky.beginPath();
      sky.arc(a, b, 1.2 + r() * 2.2, 0, TAU);
      sky.fill();
    }
    sky.globalAlpha = 1;
    for (const [x, y, amp, sd, c, g] of [
      [far, 1290, 190, 7, '#7f7fae', 9],
      [near, 1440, 60, 12, '#c79a66', 10],
    ]) {
      const P = range(y, amp, sd, W + 200),
        strip = cv(W + 200, H);
      {
        const Q = P.map(([a, b], i) =>
          i >= P.length - 2 ? [a, b] : [a, a < 0 || a > W ? P[1][1] : lerp(b, P[1][1], Math.pow(Math.abs(a / W - 0.5) * 2, 6))],
        );
        scratches(strip, Q, {
          sd,
          dir: x === far ? 0.9 : 0.02,
          gap: g,
          long: x === far ? 80 : 190,
          width: 2.1,
          colour: c,
          tone: (a, b) => (x === far ? 0.85 - (b - 1100) / 420 : 0.5 + 0.2 * Math.sin(a * 0.02 + b * 0.05)),
        });
        scratchedEdge(strip, Q.slice(0, -2), c, sd);
      }
      const seam = cv(200, H),
        fade = seam.createLinearGradient(0, 0, 200, 0);
      fade.addColorStop(0, '#000');
      fade.addColorStop(1, 'rgba(0,0,0,0)');
      seam.drawImage(strip.c, -W, 0);
      seam.globalCompositeOperation = 'destination-in';
      seam.fillStyle = fade;
      seam.fillRect(0, 0, 200, H);
      for (const dx of [0, W]) {
        x.drawImage(strip.c, 0, 0, W, H, dx, 0, W, H);
        x.drawImage(seam.c, dx, 0);
      }
    }
    const marks = Array.from({ length: 26 }, () => [r() * W * 1.8, 1500 + r() * 400, 120 + r() * 300, r()]);
    return (x, t) => {
      const go = t * 420;
      x.fillStyle = BOARD;
      x.fillRect(0, 0, W, H);
      x.drawImage(sky.c, 0, 0);
      x.drawImage(far.c, ((go * 0.12) % W) - W, 0);
      x.drawImage(near.c, ((go * 0.55) % W) - W, 0);
      x.lineCap = 'round';
      marks.forEach(([a, b, l, q]) => {
        const f = 0.7 + ((b - 1500) / 400) * 0.9,
          u = ((a + go * f) % (W * 1.8)) - 460;
        x.globalAlpha = 0.25 + q * 0.4;
        x.strokeStyle = '#e0b57c';
        x.lineWidth = 1.6 + q * 2;
        x.beginPath();
        x.moveTo(u, b);
        x.lineTo(u + l, b + 3);
        x.stroke();
      });
      const first = Math.floor(t / STRIDE) - 4;
      for (let k = first; k <= first + 4; k++)
        GAIT.forEach((g, i) => {
          const born = (k + g) * STRIDE,
            age = t - born;
          if (age < 0 || k < 0) return;
          const a = 350 - i * 66 + age * 420,
            b = 1650 + (i % 2) * 88;
          print(x, a, b, 1.35, -1.57, '#ffdf9f', cl(1.3 - age / 2.4));
          const u = age / 0.75;
          if (u < 1)
            for (let j = 0; j < 9; j++) {
              const q = -0.5 - j * 0.24;
              x.globalAlpha = (1 - u) * 0.8;
              x.strokeStyle = '#f0cf9a';
              x.lineWidth = 2.6;
              x.beginPath();
              const m = 26 + out(u) * (46 + ((j * 37) % 40));
              x.moveTo(a + Math.cos(q) * m, b + Math.sin(q) * m * 0.7);
              x.lineTo(a + Math.cos(q) * (m + 20), b + Math.sin(q) * (m + 20) * 0.7);
              x.stroke();
            }
        });
      x.globalAlpha = 1;
    };
  },
  sparks() {
    const still = cv(W, H),
      r = rng(9);
    still.fillStyle = BOARD;
    still.fillRect(0, 0, W, H);
    scratches(still, wall(0, 0, W, 1200), {
      sd: 5,
      gap: 14,
      long: 160,
      width: 1.5,
      colour: '#3b4472',
      tone: (a, b) => 0.12 + 0.3 * (b / 1200),
    });
    scratches(still, range(1370, 24, 3), {
      sd: 6,
      dir: 0.03,
      gap: 9,
      long: 150,
      colour: '#7d6250',
      tone: (a, b) => 0.5 - (b - 1370) / 1400,
    });
    const stones = [
      [120, 1400, 130, 46],
      [900, 1386, 210, 92],
      [470, 1452, 96, 38],
      [290, 1600, 250, 118],
      [760, 1590, 130, 54],
      [640, 1770, 330, 140],
      [40, 1800, 190, 84],
      [1040, 1720, 150, 76],
    ].map(([a, b, w, h], i) => {
      const P = Array.from({ length: 13 }, (_, k) => {
        const q = (k / 13) * TAU + r() * 0.34;
        return [a + Math.cos(q) * w * (0.74 + r() * 0.36), b + Math.sin(q) * h * (Math.sin(q) > 0 ? 0.6 + r() * 0.2 : 0.7 + r() * 0.5)];
      });
      scratches(still, P, {
        sd: 20 + i,
        dir: 0.5 + r() * 0.4,
        gap: 8,
        long: 48,
        width: 2.1,
        colour: (u, v) => mix('#d9b98a', '#5d6390', (v - b + h) / (2 * h)),
        tone: (u, v) => 1.1 - (v - b + h) / (1.9 * h),
      });
      scratchedEdge(still, [...P, P[0]], '#cbb089', 30 + i, 2);
      return [a, b - h * 0.8];
    });
    const order = [5, 3, 1, 4, 5, 7, 3, 1];
    return (x, t) => {
      x.drawImage(still.c, 0, 0);
      x.lineCap = 'round';
      const n = Math.floor(t / 0.46);
      for (let k = Math.max(0, n - 3); k <= n; k++) {
        const age = t - k * 0.46 - (k % 2) * 0.06;
        if (age < 0 || age > 1.3) continue;
        const [a, b] = stones[order[k % 8]],
          s = rng(k * 7 + 3),
          warm = x.createRadialGradient(a, b, 0, a, b, 260);
        warm.addColorStop(0, `rgba(240,150,70,${0.16 * Math.exp(-age * 3) * cl(age * 9)})`);
        warm.addColorStop(1, 'rgba(240,150,70,0)');
        x.fillStyle = warm;
        x.fillRect(a - 260, b - 260, 520, 520);
        for (let j = 0; j < 34; j++) {
          const q = -Math.PI * (0.05 + 0.8 * s()),
            v = 380 + s() * 680,
            life = 0.4 + s() * 0.8,
            u = age / life;
          if (u >= 1) continue;
          const pos = (e) => [a + Math.cos(q) * v * e * (1 - e * 0.25), b + Math.sin(q) * v * e * (1 - e * 0.25) + 420 * e * e],
            p = pos(age),
            w = pos(Math.max(0, age - 0.075));
          x.globalAlpha = (1 - u) * 0.95;
          x.strokeStyle = s() < 0.4 ? '#fff1c4' : '#f6b457';
          x.lineWidth = 2 + 4.5 * (1 - u);
          x.beginPath();
          x.moveTo(...w);
          x.lineTo(...p);
          x.stroke();
        }
        x.globalAlpha = 1;
      }
    };
  },
  dawn() {
    const make = (day) => {
      const x = cv(W, H);
      x.fillStyle = BOARD;
      x.fillRect(0, 0, W, H);
      scratches(x, wall(0, 0, W, 1330), {
        sd: 7,
        gap: day ? 8.5 : 12,
        long: 190,
        width: 2.4,
        colour: (a, b, k) =>
          day
            ? mix(mix('#4b5a90', '#e59a6a', cl((b - 500) / 560)), '#ffe3a6', cl((b - 1000) / 260 + (k - 0.5) * 0.3))
            : mix('#2c3764', '#6d6a98', b / 1330),
        tone: (a, b) => (day ? 0.25 + 0.85 * cl((b - 420) / 700) : 0.15 + 0.4 * (b / 1330)),
      });
      const P = range(1300, 120, 17);
      scratches(x, P, { sd: 8, dir: 0.9, gap: 10, long: 70, colour: day ? '#a9789a' : '#55588a', tone: (a, b) => 0.7 - (b - 1180) / 300 });
      scratchedEdge(x, P.slice(0, -2), day ? '#ffd79a' : '#7b7cab', 9);
      scratches(x, range(1400, 26, 19), {
        sd: 10,
        dir: 0.03,
        gap: 10,
        long: 170,
        colour: day ? '#d39c68' : '#6d5d6c',
        tone: (a, b) => 0.8 - (b - 1380) / 1100,
      });
      [
        [250, 1425, 0.62],
        [390, 1412, 0.5],
        [540, 1420, 0.6],
        [690, 1410, 0.5],
        [830, 1428, 0.64],
        [470, 1452, 0.7],
        [650, 1458, 0.72],
      ].forEach(([a, b, s], i) => tents(x, a, b, s, 40 + i, day ? '#ffe0a8' : '#8f86a4'));
      return x.c;
    };
    const night = make(false),
      day = make(true);
    return (x, t, d) => {
      const k = ease((t - 0.6) / (d * 0.75)),
        z = 1 + 0.1 * ease(t / d);
      x.translate(540, 1430);
      x.scale(z, z);
      x.translate(-540, -1430);
      x.drawImage(night, 0, 0);
      x.globalAlpha = k;
      x.drawImage(day, 0, 0);
      x.globalAlpha = 1;
      for (let i = 0; i < 15; i++) {
        const u = i / 15,
          age = t - 0.5 - i * 0.32;
        if (age < 0) continue;
        const e = Math.pow(u, 0.8),
          s = lerp(1.35, 0.2, e);
        print(
          x,
          lerp(330, 545, e) + Math.sin(u * 5) * 40 * (1 - e) + (i % 2 ? 48 : -48) * s,
          lerp(1890, 1490, e),
          s,
          0.35 * (1 - e),
          mix('#c99a6c', '#ffe2ad', k),
          cl(age * 5),
        );
      }
    };
  },
  dust() {
    const back = cv(W, H);
    back.fillStyle = BOARD;
    back.fillRect(0, 0, W, H);
    scratches(back, wall(0, 0, W, 1450), {
      sd: 12,
      gap: 9,
      long: 180,
      width: 2.3,
      colour: (a, b) => mix('#5b6a9c', '#f0b27c', cl((b - 420) / 800)),
      tone: (a, b) => 0.22 + 0.7 * cl((b - 300) / 900),
    });
    scratches(back, range(1450, 22, 23), {
      sd: 14,
      dir: 0.03,
      gap: 10,
      long: 180,
      colour: '#c78f60',
      tone: (a, b) => 0.75 - (b - 1420) / 800,
    });
    const r = rng(31),
      puff = (R, sd) => {
        const x = cv(R * 2, R * 2),
          s = rng(sd);
        x.translate(R, R);
        x.lineCap = 'round';
        for (let i = 0; i < R * 2.1; i++) {
          const m = Math.sqrt(s()) * R * 0.86,
            q = s() * TAU,
            light = cl(0.55 - (Math.sin(q) * m) / R / 1.6 + (s() - 0.5) * 0.4);
          x.globalAlpha = (1 - m / R) * 0.85 + 0.08;
          x.strokeStyle = mix('#7a5a58', '#ffe6b8', light);
          x.lineWidth = 1.4 + s() * 2.6;
          x.beginPath();
          x.arc(0, 0, m, q, q + (14 + s() * 34) / (m + 12));
          x.stroke();
        }
        return x.c;
      },
      KIND = [puff(150, 1), puff(210, 2), puff(270, 3)],
      CLOUD = Array.from({ length: 46 }, (_, i) => [
        1180 - (i / 46) * 1280 + (r() - 0.5) * 160,
        1560 - Math.pow(r(), 1.5) * 470,
        (r() * 3) | 0,
        r(),
        r() * TAU,
      ]).sort((a, b) => a[1] - b[1]);
    return (x, t, d) => {
      x.drawImage(back.c, 0, 0);
      CLOUD.forEach(([a, b, k, q, spin]) => {
        const age = (t - 0.2 - (1 - a / 1280) * d * 0.45 - q * 0.5) / 3.2;
        if (age <= 0) return;
        const g = out(cl(age)),
          R = KIND[k].width / 2,
          s = 0.35 + 0.85 * g + age * 0.05;
        x.save();
        x.translate(a + 40 * age, lerp(1590, b, g) - age * 14);
        x.rotate(spin + age * 0.22);
        x.scale(s, s);
        x.globalAlpha = 0.72 * cl(age * 3);
        x.drawImage(KIND[k], -R, -R);
        x.restore();
      });
      x.globalAlpha = 1;
    };
  },
  midst() {
    const ground = cv(W, H + 200),
      r = rng(44);
    ground.fillStyle = BOARD;
    ground.fillRect(0, 0, W, H + 200);
    scratches(ground, wall(0, 0, W, H + 200), {
      sd: 15,
      dir: 0.35,
      gap: 11,
      long: 130,
      width: 2,
      colour: (a, b) => mix('#73688c', '#d9a26c', cl((b - 500) / 900)),
      tone: (a, b) => 0.22 + 0.42 * cl((b - 400) / 700) + 0.14 * Math.sin(a * 0.011 + b * 0.007),
    });
    const CAMP = [];
    for (const [R, n, s] of [
      [250, 9, 0.8],
      [400, 14, 0.92],
      [545, 17, 1],
    ])
      for (let i = 0; i < n; i++) {
        const q = (i / n) * TAU + R;
        const a = 540 + Math.cos(q) * R,
          b = 1350 + Math.sin(q) * R * 0.72;
        if (Math.abs(a - 540 - (b - 1350) * 0.32) < 92 && b > 1350) continue;
        CAMP.push([a + (r() - 0.5) * 34, b + (r() - 0.5) * 30, s * (0.86 + r() * 0.3)]);
      }
    CAMP.sort((a, b) => a[1] - b[1]).forEach(([a, b, s], i) =>
      tents(ground, a, b, s, 60 + i, mix('#b9a2a8', '#ffe2ae', cl((b - 900) / 700))),
    );
    return (x, t, d) => {
      const z = 1.12 - 0.12 * ease(t / d);
      x.translate(540, 1350);
      x.scale(z, z);
      x.translate(-540, -1350);
      x.drawImage(ground.c, 0, 0);
      const n = 17;
      for (let i = 0; i < n; i++) {
        const age = t - 0.4 - i * 0.25;
        if (age < 0) continue;
        const u = i / (n - 1),
          b = lerp(1960, 1362, out(u * 0.9) / out(0.9)),
          a = 540 + (b - 1350) * 0.32 + (i % 2 ? 40 : -40) * lerp(1, 0.6, u);
        print(x, a, b, lerp(1.15, 0.65, u), 0.3, '#fff0c8', cl(age * 5));
        const e = age / 1.5;
        if (e < 1)
          for (let j = 0; j < 6; j++) {
            const q = -0.4 - j * 0.45,
              m = 20 + out(e) * 54;
            x.globalAlpha = (1 - e) * 0.6;
            x.strokeStyle = '#ffe6b8';
            x.lineWidth = 2.2;
            x.beginPath();
            x.arc(a, b, m, q, q + 0.26);
            x.stroke();
          }
        x.globalAlpha = 1;
      }
    };
  },
};
