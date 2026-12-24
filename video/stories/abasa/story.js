const page = (d, s = 92) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['إلى طعامه'],
  sub: 'سورة عبس، الآيات ١٧ إلى ٣٢',
  ref: 'سورة عبس، الآيات ١٧ إلى ٣٢',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2.6,
  fps: 15,
  veil: 0.2,
  shade: '10,22,62',
  colors: { ink: '#fff8e6', gold: '#ffd77f' },
  pages: Object.fromEntries(Array.from({ length: 16 }, (_, i) => [i, page(5)])),
  shots: [
    { n: 'path', shade: 0.5 },
    { n: 'food', from: [7, -0.5], fade: 1.4, shade: 0.6 },
    { n: 'earth', from: [8, -0.4], fade: 1.2, shade: 0.55 },
  ],
};
const G = ['#2f7d5b', '#4a9a5c', '#1f6660', '#7bb35a'];
const sheet = (paint, w = W, h = H) => {
  const x = cv(w, h);
  paint(x);
  return x.c;
};
const heaven = (x, C, bottom) => {
  const g = x.createLinearGradient(0, 0, 0, bottom);
  C.forEach((c, i) => g.addColorStop(i / (C.length - 1), c));
  x.fillStyle = g;
  x.fillRect(0, 0, W, bottom);
};
const land = (y, amp, sd) => {
  const P = [];
  for (let a = -40; a <= W + 40; a += 40) P.push([a, y + Math.sin(a * 0.006 + sd) * amp + Math.sin(a * 0.013 + sd * 2) * amp * 0.4]);
  return [...P, [W + 40, H + 40], [-40, H + 40]];
};
const hills = (x, base, amp, sd, C) => {
  const P = ridge(-40, W + 40, base, amp, sd, 60);
  glaze(x, [...P, [W + 60, base + 120], [-60, base + 120]], C[0], { line: 6 });
  for (let i = 1; i < P.length - 1; i += 2) {
    const [a, b] = P[i];
    line(x, [[a, b + 8], [a + 16, b + (base + 60 - b) * 0.45], [a - 8, b + (base + 80 - b) * 0.8]], 4, C[1]);
  }
};
const part = (a, b, w, h, paint) => {
  const x = cv(w, h);
  x.translate(w / 2, h - 30);
  paint(x);
  return { c: x.c, a, b, w, h };
};
const grow = (x, p, k, sway = 0) => {
  if (k <= 0) return;
  x.save();
  x.translate(p.a, p.b);
  x.rotate(sway);
  x.scale(0.4 + 0.6 * k, k);
  x.globalAlpha = cl(k * 4);
  x.drawImage(p.c, -p.w / 2, 30 - p.h);
  x.restore();
};
const wheat = (a, b, s, sd) =>
  part(a, b, 280 * s, 440 * s, (x) => {
    const r = rng(sd);
    x.scale(s, s);
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) * 26,
        lean = (i - 2) * 23 + (r() - 0.5) * 20,
        h = 260 + r() * 70,
        S = curve(u * 0.4, 0, u * 0.5, -h * 0.6, u + lean, -h);
      line(x, S, 9);
      line(x, S, 5, '#c9a23f');
      if (i % 2) leaf(x, S[6][0], S[6][1], -0.9 - (u > 0 ? 0 : 1.3), 84, 9, '#8fae4a', 3);
      const [p, q] = S.at(-1);
      for (let k = 5; k >= 0; k--) for (const d of [-1, 1]) leaf(x, p + d * 2 + (k * lean) / 60, q + 40 - k * 17, -1.57 + d * 0.55, 38, 12, k % 2 ? '#ffd05a' : '#f0b440', 2.2);
      leaf(x, p + lean / 10, q - 56, -1.5, 36, 8, '#f0c04a', 3);
    }
  });
const clover = (a, b, s, sd) =>
  part(a, b, 420 * s, 330 * s, (x) => {
    const r = rng(sd);
    x.scale(s, s);
    for (let i = 0; i < 7; i++) {
      const u = (i - 3) * 19,
        h = 120 + r() * 100,
        S = curve(u * 0.5, 0, u, -h * 0.5, u * 1.7 + (r() - 0.5) * 18, -h);
      line(x, S, 6, '#1e5f50');
      for (const j of [6, 13]) {
        const [p, q] = S[j];
        for (const d of [-1, 0, 1]) leaf(x, p, q, -1.57 + d * 1.05 + (r() - 0.5) * 0.3, 40, 16, ['#5fa85a', '#7fbf62'][(i + j) % 2], 2.6);
      }
      if (i === 2 || i === 5) for (let k = 0; k < 4; k++) disc(x, S.at(-1)[0] + (k % 2 ? 7 : -6), S.at(-1)[1] - 6 - k * 8, 7, '#a98ad0', 2);
    }
  });
const palm = (a, b, s, sd, dates = true) =>
  part(a, b, 560 * s, 900 * s, (x) => {
    const r = rng(sd);
    x.scale(s, s);
    const T = curve(0, 0, 26, -300, 6, -560, 20);
    for (let i = 0; i < 20; i++) {
      const [p, q] = T[i],
        w = 34 - i * 0.5;
      glaze(x, [[p - w * 0.8, q], [p + w * 0.8, q], [p + w, q - 32], [p - w, q - 32]], i % 2 ? '#a86f43' : '#bf8350', { line: 3.4 });
    }
    const [p, q] = T.at(-1);
    for (let i = 0; i < 11; i++) {
      const m = -Math.PI / 2 + (i - 5) * 0.36,
        l = 215 + r() * 24,
        S = curve(p, q, p + Math.cos(m) * l * 0.7, q + Math.sin(m) * l * 0.85 - 34, p + Math.cos(m) * l, q + Math.sin(m) * l * 0.55 + 66 * Math.abs(Math.cos(m)), 16);
      line(x, S, 7, '#1e5f50');
      for (let k = 2; k < 17; k++) {
        const d = Math.atan2(S[k][1] - S[k - 1][1], S[k][0] - S[k - 1][0]);
        for (const e of [-1, 1]) leaf(x, S[k][0], S[k][1], d + e * 0.75, 56 * Math.sin(Math.PI * (0.15 + 0.75 * (k / 17))), 7, G[(i + k) % 2], 2.2);
      }
    }
    if (dates)
      for (const d of [-1, 1])
        for (let k = 0; k < 15; k++) disc(x, p + d * (34 + (k % 3) * 13), q + 22 + Math.floor(k / 3) * 17 + (k % 2) * 6, 10, k % 2 ? '#b5562f' : '#d17f34', 2.4);
  });
const crown = (x, a, b, R, sd, C, l = 46) => {
  const r = rng(sd);
  glaze(x, Array.from({ length: 34 }, (_, i) => { const q = (i / 34) * TAU, m = R * (0.86 + 0.09 * Math.sin(q * 5 + sd) + r() * 0.06); return [a + Math.cos(q) * m, b + Math.sin(q) * m * 0.84]; }), C[2], { line: 5 });
  for (let i = 0; i < 95; i++) {
    const q = r() * TAU,
      m = Math.sqrt(r()) * R * 0.95;
    leaf(x, a + Math.cos(q) * m, b + Math.sin(q) * m * 0.84, q + (r() - 0.5) * 1.4, l * (0.7 + r() * 0.4), l * 0.24, C[(r() * C.length) | 0], 2.4);
  }
};
const trunk = (x, h, w, colour = '#8a6048') => {
  glaze(x, [...curve(-w, 0, -w * 0.4, -h * 0.4, -w * 0.7, -h), ...curve(w * 0.7, -h, w * 0.5, -h * 0.4, w, 0)], colour, { line: 5 });
  for (const d of [-1, 1]) line(x, curve(0, -h * 0.8, d * w, -h * 1.05, d * w * 3, -h * 1.3), w * 0.8, colour);
};
const olive = (a, b, s) =>
  part(a, b, 520 * s, 620 * s, (x) => {
    const r = rng(12);
    x.scale(s, s);
    trunk(x, 230, 34, '#84705a');
    for (const [p, q, R, sd] of [[-105, -330, 120, 3], [110, -340, 118, 5], [0, -430, 128, 7]]) crown(x, p, q, R, sd, ['#7f9a6a', '#a8b983', '#4f7a63'], 42);
    for (let i = 0; i < 46; i++) {
      const q = r() * TAU,
        m = Math.sqrt(r());
      x.save();
      x.translate(Math.cos(q) * m * 190, -375 + Math.sin(q) * m * 130);
      x.scale(0.78, 1.1);
      disc(x, 0, 0, 12, i % 3 ? '#4f6b2f' : '#3d2c50', 2.6);
      x.restore();
    }
  });
const fruit = (a, b, s) =>
  part(a, b, 460 * s, 560 * s, (x) => {
    x.scale(s, s);
    trunk(x, 200, 24);
    for (const [p, q, R, sd] of [[-85, -290, 108, 9], [90, -300, 106, 11], [0, -385, 112, 13]]) crown(x, p, q, R, sd, [G[0], G[1], G[2]], 44);
    for (const [p, q] of [[-120, -260], [-50, -330], [40, -270], [120, -300], [10, -410], [-90, -380], [85, -385], [-10, -220]]) {
      disc(x, p, q, 27, '#cf4f3a', 4);
      for (const d of [-0.5, 0, 0.5]) leaf(x, p, q + 22, 1.57 + d, 18, 5, '#e89a4a', 2.4);
    }
  });
const vine = (a, b, s) =>
  part(a, b, 560 * s, 760 * s, (x) => {
    const r = rng(21);
    x.scale(s, s);
    for (const u of [-190, 190]) glaze(x, [[u - 12, 0], [u + 12, 0], [u + 12, -560], [u - 12, -560]], '#a8754c', { line: 4 });
    glaze(x, [[-230, -540], [230, -540], [230, -568], [-230, -568]], '#bf8a58', { line: 4 });
    const S = [...curve(-150, 0, -260, -240, -150, -440), ...curve(-150, -440, -40, -640, 210, -560)];
    line(x, S, 15);
    line(x, S, 9, '#7c5440');
    const clusters = [[-110, -500], [20, -512], [140, -500]];
    for (let i = 0; i < 24; i++) {
      const u = -220 + (i / 23) * 440,
        v = -568 + Math.sin(i * 1.9) * 26,
        R = 34 + r() * 12,
        P = Array.from({ length: 25 }, (_, k) => { const q = (k / 25) * TAU, m = R * (0.78 + 0.3 * Math.abs(Math.cos(q * 2.5))); return [u + Math.cos(q) * m, v + Math.sin(q) * m]; });
      glaze(x, P, G[i % 4], { line: 3.4 });
      for (const q of [0.5, 1.57, 2.6]) line(x, [[u, v - 8], [u + Math.cos(q) * R * 0.7, v + Math.sin(q) * R * 0.7]], 2);
    }
    clusters.forEach(([p, q], n) => {
      line(x, [[p, q - 40], [p, q]], 5, '#5c7a3c');
      for (let row = 0; row < 6; row++) for (let k = 0; k < 5 - Math.floor(row * 0.8); k++) disc(x, p + (k - (4 - Math.floor(row * 0.8)) / 2) * 25 + (row % 2 ? 4 : -3), q + 10 + row * 23, 15, n === 1 ? (k % 2 ? '#9fbf55' : '#bcd070') : k % 2 ? '#6d4590' : '#8558a4', 2.8);
    });
  });
const bush = (a, b, s, sd) => part(a, b, 330 * s, 390 * s, (x) => { x.scale(s, s); trunk(x, 120, 18); crown(x, 0, -210, 130, sd, sd % 2 ? [G[0], G[2], G[1]] : ['#5c9f58', '#2f7d5b', '#8fc060'], 42); });
const grass = (a, b, s, sd) =>
  part(a, b, 220 * s, 170 * s, (x) => {
    const r = rng(sd);
    x.scale(s, s);
    for (let i = 0; i < 9; i++) leaf(x, (i - 4) * 14, 6, -1.57 + (i - 4) * 0.13 + (r() - 0.5) * 0.2, 70 + r() * 50, 8, G[(i + sd) % 4], 2.6);
  });
const SCENES = {
  path() {
    const back = sheet((x) => {
        heaven(x, ['#16265c', '#20407c', '#3f6b9e', '#8fb0b8', '#e9d3a4'], 1330);
        hills(x, 1300, 230, 19, ['#5b7fae', '#2f4f86']);
        glaze(x, land(1290, 18, 1), '#c99d62', { line: 6 });
        glaze(x, land(1430, 26, 3), '#b98350', { line: 6 });
        glaze(x, land(1640, 26, 6), '#a06c44', { line: 6 });
        const L = [],
          R = [];
        for (let i = 0; i <= 40; i++) {
          const u = i / 40,
            y = lerp(1294, 1960, Math.pow(u, 1.6)),
            m = 560 + Math.sin(u * 5.4 + 0.6) * 190 * (1 - u * 0.25) - 60,
            w = 5 + Math.pow(u, 1.5) * 190;
          L.push([m - w, y]);
          R.unshift([m + w, y]);
        }
        glaze(x, [...L, ...R], '#f0dcae', { line: 6 });
        const r = rng(5);
        for (let i = 0; i < 26; i++) {
          const a = r() * W,
            b = 1380 + r() * 500,
            s = 6 + ((b - 1380) / 500) * 20;
          if (Math.abs(a - 520) < 270) continue;
          glaze(x, [[a - s, b], [a - s * 0.5, b - s * 0.7], [a + s * 0.5, b - s * 0.8], [a + s, b]], '#d8b98a', { line: 3 });
        }
      }),
      grave = part(885, 1600, 420, 240, (x) => {
        glaze(x, [...curve(-165, 8, -120, -92, 10, -88), ...curve(10, -88, 130, -80, 170, 8), [0, 22]], '#d0a06a', { line: 6 });
        glaze(x, [[126, 10], [130, -44], [146, -66], [164, -60], [178, -34], [182, 12]], '#93a5b4', { line: 5 });
        for (let i = 0; i < 9; i++) line(x, [[-120 + i * 24, -14 - (i % 3) * 16], [-104 + i * 24, -17 - (i % 3) * 16]], 4, '#9c6d44');
      }),
      r = rng(3),
      STARS = Array.from({ length: 46 }, () => [r() * W, 40 + r() * 960, 4 + r() * 6, r()]).filter(([, b]) => b < 205 || b > 640);
    return (x, t) => {
      x.drawImage(back, 0, 0);
      const dawn = ease((t - STORY.P[1].a) / (STORY.P[7].a - STORY.P[1].a));
      STARS.forEach(([a, b, s, q]) => {
        x.globalAlpha = 1 - dawn * (0.6 + q * 0.4);
        x.fillStyle = '#ffeebd';
        x.beginPath();
        for (let i = 0; i < 8; i++) {
          const m = i % 2 ? s * 0.42 : s * 1.25;
          x.lineTo(a + Math.cos((i / 8) * TAU) * m, b + Math.sin((i / 8) * TAU) * m);
        }
        x.fill();
      });
      x.globalAlpha = 1;
      grow(x, grave, ease((t - STORY.P[4].a - 0.4) / 2.4));
      const night = 0.42 * (1 - dawn);
      x.fillStyle = `rgba(14,26,74,${night})`;
      x.fillRect(0, 0, W, H);
      x.drawImage(kiln, 0, 0);
    };
  },
  food() {
    const table = sheet((x) => {
      heaven(x, ['#1c5f8c', '#2f86a4', '#74b7b4', '#bfd8bf'], 1300);
      glaze(x, [[-20, 1270], [W + 20, 1270], [W + 20, H + 20], [-20, H + 20]], '#c98d52', { line: 7 });
      for (const y of [1420, 1600, 1800]) line(x, [[-20, y], [W + 20, y + 6]], 5, '#9a6238');
    });
    const bowl = sheet((x) => {
      x.translate(540, 1500);
      const el = (a, b, rx, ry, k = 40) => Array.from({ length: k }, (_, i) => [a + Math.cos((i / k) * TAU) * rx, b + Math.sin((i / k) * TAU) * ry]);
      x.fillStyle = 'rgba(40,24,40,.3)';
      x.beginPath();
      x.ellipse(0, 196, 330, 44, 0, 0, TAU);
      x.fill();
      glaze(x, [...curve(-360, -40, -300, 190, -90, 196), ...curve(90, 196, 300, 190, 360, -40)], '#2b7fa0', { line: 7 });
      for (let i = -4; i <= 4; i++) leaf(x, i * 62, 116 - Math.abs(i) * 11, -1.57 + i * 0.1, 78, 20, i % 2 ? '#f4e6c0' : '#8cc4bc', 4);
      glaze(x, el(0, -40, 362, 86), '#f2e4c0', { line: 7 });
      for (const [a, b, rx, ry, q] of [[-90, -110, 210, 66, -0.12], [70, -150, 214, 64, 0.1], [-20, -196, 196, 58, -0.04]]) {
        x.save();
        x.translate(a, b);
        x.rotate(q);
        glaze(x, el(0, 0, rx, ry), '#e2aa5c', { line: 6, pool: 0.12 });
        const r = rng(rx | 0);
        for (let i = 0; i < 16; i++) {
          const m = Math.sqrt(r()) * 0.8,
            k = r() * TAU;
          x.fillStyle = '#b06f35';
          x.beginPath();
          x.ellipse(Math.cos(k) * m * rx, Math.sin(k) * m * ry, 13, 6, 0, 0, TAU);
          x.fill();
        }
        x.restore();
      }
      for (let i = 0; i < 9; i++) {
        x.save();
        x.translate(200 + (i % 3) * 44 - Math.floor(i / 3) * 14, -58 - Math.floor(i / 3) * 24);
        x.scale(1.5, 1);
        disc(x, 0, 0, 19, i % 2 ? '#8c4a2c' : '#a9602f', 3.4);
        x.restore();
      }
      const S = [...curve(-300, -60, -330, -200, -240, -260)];
      line(x, S, 7, '#4f7a3c');
      for (const [a, b] of [[-300, -90], [-318, -150], [-280, -226]]) leaf(x, a, b, -2.4, 70, 14, '#7f9a6a', 3);
      for (const [a, b] of [[-270, -104], [-240, -120], [-262, -66], [-226, -76]]) disc(x, a, b, 22, '#5b7a35', 3.6);
    });
    return (x, t, d) => {
      const z = 1 + 0.06 * ease(t / (d + 1));
      x.save();
      x.translate(540, 1500);
      x.scale(z, z);
      x.translate(-540, -1500);
      x.drawImage(table, 0, 0);
      x.drawImage(bowl, 0, 0);
      x.restore();
      x.drawImage(kiln, 0, 0);
    };
  },
  earth() {
    const SKY = (C) => sheet((x) => { heaven(x, C, 1420); hills(x, 1330, 180, 33, ['#6f9ab4', '#3f6d94']); }),
      wet = SKY(['#1a3a66', '#2b5a80', '#5a87a0', '#a9c0bc']),
      fair = SKY(['#1668a8', '#2f8fc0', '#7cc0cc', '#f0e2b4']),
      ground = (C) => sheet((x) => { glaze(x, land(1370, 18, 2), C[0], { line: 6 }); glaze(x, land(1530, 20, 4), C[1], { line: 6 }); glaze(x, land(1720, 20, 7), C[2], { line: 6 }); }),
      dry = ground(['#c08a54', '#a87042', '#8c5836']),
      green = ground(['#8fb45c', '#6a9c50', '#4a8450']),
      r = rng(14),
      CLOUDS = [[230, 860, 1], [760, 830, 1.15], [500, 930, 0.95]].map(([a, b, s]) =>
        part(a, b, 640 * s, 330 * s, (x) => {
          x.scale(s, s);
          glaze(x, Array.from({ length: 60 }, (_, i) => { const q = Math.PI + (i / 59) * Math.PI; return [Math.cos(q) * 270, -30 + Math.sin(q) * (120 + 34 * Math.abs(Math.sin(i * 0.36)))]; }), '#dfe6dc', { line: 6, pool: 0.4 });
          for (const u of [-120, 10, 140]) line(x, curve(u - 60, -70, u, -140, u + 60, -76), 5, '#7f9cac');
        }),
      ),
      RAIN = Array.from({ length: 95 }, () => [r() * W, r(), 0.7 + r() * 0.6, r()]),
      CRACK = Array.from({ length: 13 }, (_, i) => [540 + Math.sin(i * 0.9) * (16 + i * 5) + ((i * 7) % 5) * (4 + i), 1530 + i * 34]),
      BACK = [bush(90, 1420, 0.9, 2), bush(300, 1405, 0.8, 3), bush(800, 1400, 0.82, 5), bush(1000, 1425, 0.95, 4), palm(400, 1440, 0.72, 8, false), palm(690, 1435, 0.76, 9, false)],
      PALM = palm(560, 1530, 0.86, 4),
      OLIVE = olive(190, 1560, 0.92),
      FRUIT = fruit(640, 1720, 0.72),
      VINE = vine(885, 1640, 0.88),
      WHEAT = [[90, 1850, 1], [250, 1880, 1.05], [400, 1870, 0.95], [170, 1930, 1.1], [330, 1950, 1.1]].map(([a, b, s], i) => wheat(a, b, s, 31 + i)),
      CLOVER = [[830, 1860, 1], [990, 1880, 1.05], [910, 1930, 1.1]].map(([a, b, s], i) => clover(a, b, s, 41 + i)),
      GRASS = Array.from({ length: 13 }, (_, i) => grass(20 + i * 86, 1900 + (i % 3) * 22, 0.9 + (i % 2) * 0.2, 51 + i));
    return (x, _, __, t) => {
      const at = (i, wait, length) => ease((t - STORY.P[i].a - wait) / length),
        rain = 1 - at(9, 2.4, 3),
        split = at(9, 0.3, 3),
        lush = at(10, 0, 9),
        sway = (i) => Math.sin(t * 0.8 + i * 1.3) * 0.008;
      x.drawImage(wet, 0, 0);
      x.globalAlpha = 1 - rain;
      x.drawImage(fair, 0, 0);
      x.globalAlpha = 1;
      x.drawImage(dry, 0, 0);
      x.globalAlpha = lush;
      x.drawImage(green, 0, 0);
      x.globalAlpha = 1;
      BACK.forEach((p, i) => grow(x, p, at(13, 0.1 + i * 0.25, 2.2), sway(i)));
      grow(x, PALM, at(12, 1.2, 2.6), sway(3));
      grow(x, OLIVE, at(12, 0.1, 2.4), sway(5));
      if (split > 0 && lush < 1) {
        const L = CRACK.map(([a, b], i) => [a - split * (10 + i * 5.4) * (0.8 + 0.3 * Math.sin(i * 2)), b]),
          R = CRACK.map(([a, b], i) => [a + split * (10 + i * 5.4) * (0.8 + 0.3 * Math.cos(i * 3)), b]).reverse();
        x.globalAlpha = 1 - lush;
        glaze(x, [[CRACK[0][0], 1490], ...L, ...R], '#4a2c2c', { line: 6 });
        [2, 5, 8, 11].forEach((i, n) => {
          const k = at(9, 1.8 + n * 0.4, 1.8);
          if (k <= 0) return;
          const [a, b] = CRACK[i];
          line(x, [[a, b + 16], [a, b + 16 - 74 * k]], 8, '#4a9a5c');
          for (const d of [-1, 1]) leaf(x, a, b + 16 - 72 * k, -1.57 + d * 0.8, 52 * k + 1, 13 * k + 1, '#7bb35a', 3);
        });
        x.globalAlpha = 1;
      }
      grow(x, FRUIT, at(14, 0.1, 2.4), sway(7));
      grow(x, VINE, at(11, 0.1, 2.6));
      GRASS.forEach((p, i) => grow(x, p, at(14, 1.4 + i * 0.12, 1.8), sway(i) * 3));
      WHEAT.forEach((p, i) => grow(x, p, at(10, 0.2 + i * 0.35, 2.4), sway(i) * 2.4));
      CLOVER.forEach((p, i) => grow(x, p, at(11, 1.6 + i * 0.35, 2), sway(i) * 2.4));
      if (rain > 0) {
        RAIN.forEach(([a, u, s, q]) => {
          if (q > rain * at(8, 0.2, 1.6)) return;
          const v = (u + t * s * 0.75) % 1,
            y = 880 + v * 1000;
          x.globalAlpha = Math.min(1, v * 6) * 0.9;
          leaf(x, a, y, 1.6, 44 * s, 6 * s, '#cfe6e4', 2);
        });
        x.globalAlpha = 1;
        CLOUDS.forEach((c, i) => {
          x.globalAlpha = cl(rain * 1.4);
          x.drawImage(c.c, c.a - c.w / 2 + (i % 2 ? 1 : -1) * 500 * (1 - rain) + Math.sin(t * 0.3 + i) * 12, c.b - c.h + 30);
        });
        x.globalAlpha = 1;
      }
      x.drawImage(kiln, 0, 0);
    };
  },
};
