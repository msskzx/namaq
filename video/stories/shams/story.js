const page = (d, s = 96) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['والشمس وضحاها'],
  sub: 'سورة الشمس، الآيات ١ إلى ١٠',
  ref: 'سورة الشمس، الآيات ١ إلى ١٠',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2.2,
  fps: 15,
  veil: 0.16,
  shade: '22,26,56',
  colors: { ink: '#fff7e4', gold: '#ffdc93' },
  pages: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i, page(6)])),
  shots: [{ n: 'pond', shade: 0.62 }],
};
const LIGHT = {
  forenoon: {
    sky: [['#4f8fc4', '#6aa5cf', '#5f97cf'], ['#7fb4d6', '#94bfd8', '#8fb0dc'], ['#a9cfdc', '#c4d8d4', '#b3c4e0'], ['#dcdcc0', '#eed9ac', '#d4d4d8'], ['#f6dc9e', '#f3cf96', '#f0dcc0']],
    ridge: [['#8f9cc4', '#a3a5c6', '#7d92bd'], ['#9fa9c0', '#b4b0bc', '#8c9fba']],
    shore: [['#7fa35a', '#98ae5e', '#6f9560', '#b9b867'], ['#5f8a52', '#86a052', '#a8a75a']],
    water: [['#d9d8b4', '#b4cdd2', '#f0d8a2'], ['#86b2cc', '#a4c3cd', '#6c9fc2'], ['#5a8db4', '#6fa0b8', '#4c7fa8']],
    tree: [['#8fae4f', '#b4c25c', '#6f9a4c'], ['#4f8150', '#6b9450', '#3f7057'], ['#335f58', '#44705a', '#3a5a6e']],
    field: [['#a8b356', '#c9c062', '#86a352'], ['#7e9c4a', '#b0a950', '#5f8848'], ['#56803f', '#7d9145', '#3f6c48']],
    flower: ['#e8885e', '#f2c25a', '#f6e6c4', '#d8708a'],
  },
  dusk: {
    sky: [['#2f3f7c', '#3a4a88', '#463f80'], ['#5a558f', '#6b5b94', '#4f5f98'], ['#94688f', '#a8708a', '#836a9c'], ['#d78768', '#e59a66', '#c97a78'], ['#f7b95e', '#f2a052', '#fbce78']],
    ridge: [['#5c4f86', '#6d5686', '#4f4d80'], ['#7a5a80', '#8a617c', '#64538a']],
    shore: [['#5a5268', '#6e5c5e', '#4a5268'], ['#4b4a5c', '#5e5252', '#3f4a60']],
    water: [['#f2ab62', '#d98a70', '#f7c67c'], ['#a5708c', '#b97a80', '#7f6696'], ['#54518a', '#655a8e', '#43477c']],
    tree: [['#6a5a4e', '#7d644c', '#52545c'], ['#3c4654', '#4a4a50', '#324258'], ['#262f4a', '#2f3a4c', '#2c2c50']],
    field: [['#6a6450', '#7f6e4e', '#56586a'], ['#4a5250', '#5e5a4a', '#40465c'], ['#303c46', '#3e4442', '#2c3250']],
    flower: ['#a86a62', '#b98a5e', '#b0a0a4', '#8a5a78'],
  },
  day: {
    sky: [['#2f7cc4', '#3d8bcc', '#4a86cf'], ['#4f9bd4', '#62a8d8', '#5a98da'], ['#7ab9de', '#90c4e0', '#80b0e2'], ['#aad4e4', '#bcdce2', '#b0cbe8'], ['#d6e8e2', '#e6ecda', '#cddcea']],
    ridge: [['#6f92c4', '#86a0ca', '#5f88c0'], ['#84a8b8', '#9ab4b4', '#749cbc']],
    shore: [['#74b04e', '#94c058', '#5f9f54', '#bccb62'], ['#4f934a', '#78ac4c', '#a0b452']],
    water: [['#c2e0e2', '#a0cce0', '#e6eed8'], ['#62a8d6', '#7eb8da', '#4a94cc'], ['#3a80bc', '#4f95c4', '#2f70ae']],
    tree: [['#9cc84e', '#c0d65e', '#78b04c'], ['#4c8f4a', '#69a84c', '#3a7a52'], ['#2f6a50', '#3f7e54', '#35647a']],
    field: [['#b2cc52', '#d6d862', '#8abc50'], ['#7cb048', '#b2c04e', '#5a9a46'], ['#4c8c3e', '#78a444', '#3a7848']],
    flower: ['#f27e56', '#fbd04e', '#fff6e0', '#e06c90'],
  },
  night: {
    sky: [['#0e1540', '#131b4a', '#1a1a4c'], ['#151f54', '#1c275c', '#20235a'], ['#1f2c66', '#27336c', '#2a2f68'], ['#2c3b76', '#35437a', '#383c78'], ['#3d4c84', '#465486', '#474a84']],
    ridge: [['#1c2654', '#232c5a', '#1a2150'], ['#222e5a', '#2a345e', '#20295a']],
    shore: [['#1a2a48', '#20304a', '#182448'], ['#162440', '#1c2a44', '#141e40']],
    water: [['#33427a', '#3a4a7e', '#2b3a72'], ['#1f2b60', '#273468', '#1b2558'], ['#141d4a', '#1a2450', '#121943']],
    tree: [['#1e3048', '#24364a', '#1a2946'], ['#142238', '#1a283e', '#121e3a'], ['#0c152c', '#101a30', '#0d1230']],
    field: [['#1a2c42', '#20324a', '#182644'], ['#13213a', '#1a283e', '#111c38'], ['#0c162c', '#111c30', '#0c1230']],
    flower: ['#3a3f66', '#424a68', '#50587c', '#3a3560'],
  },
  dawn: {
    sky: [['#5f7fb4', '#7088b8', '#6b7cb8'], ['#8499c2', '#9aa3c4', '#8c94c6'], ['#b8aec8', '#ccb4c2', '#aeb0d0'], ['#eabcae', '#f2c8a8', '#dcb4c0'], ['#fbdca4', '#f8cc98', '#fbe6c0']],
    ridge: [['#7f86b4', '#9490b4', '#7280b2'], ['#a097b2', '#b4a0ac', '#8c90b6']],
    shore: [['#7f9468', '#98a26a', '#6e8a70', '#b8a878'], ['#66805e', '#848f5e', '#a09a68']],
    water: [['#f8d8a8', '#ecc0b0', '#fbe8c4'], ['#a8a8c8', '#bcb0c4', '#8f9fc6'], ['#6f86b0', '#8292b4', '#6078a8']],
    tree: [['#9ca35c', '#bab068', '#7c9260'], ['#587858', '#70865a', '#4a6a62'], ['#3a5860', '#4a665e', '#445474']],
    field: [['#b0ac68', '#cbb874', '#8f9f66'], ['#80935a', '#a69c60', '#688260'], ['#587554', '#76825a', '#466260']],
    flower: ['#dc8872', '#eec07c', '#f8e8d4', '#c87a90'],
  },
};
const HORIZON = 1240;
const HILLS = ridge(-40, W + 40, HORIZON, 210, 27, 44);
const TREE = [[210, 1210, 150, 120], [120, 1130, 120, 110], [300, 1140, 118, 96], [205, 1050, 128, 100], [70, 1230, 90, 84], [330, 1235, 84, 66]];
const shoreline = (a) => 1316 + Math.sin(a * 0.006 + 1) * 16 + (a < 420 ? (420 - a) * 0.09 : 0);
const bank = (a) => 1610 + Math.sin(a * 0.005 + 2) * 34 - cl((a - 560) / 520) * 95;
const paint = (L) => {
  const x = cv(W, H),
    top = (a) => {
      const i = Math.max(1, HILLS.findIndex((p) => p[0] > a));
      return lerp(HILLS[i - 1][1], HILLS[i][1], (a - HILLS[i - 1][0]) / (HILLS[i][0] - HILLS[i - 1][0]));
    };
  x.fillStyle = L.sky[2][0];
  x.fillRect(0, 0, W, HORIZON + 40);
  broken(x, 11, 5200, (r) => { const b = r() * (HORIZON + 30); return [r() * W, b, b / HORIZON, 0.5 + (r() - 0.5) * 0.25]; }, L.sky, { long: 78, wide: 22, dir: -0.12, spread: 0.7 });
  broken(x, 12, 2600, (r) => { const a = r() * (W + 40) - 20, y = top(a), b = y + r() * (HORIZON + 60 - y); return [a, b, (b - y) / 170, 0.5 + Math.sin(a * 0.03 + b * 0.02) * 0.3]; }, L.ridge, { long: 34, wide: 12, dir: 0.9, spread: 1 });
  x.fillStyle = L.water[1][0];
  x.fillRect(0, HORIZON + 40, W, H);
  broken(x, 13, 3600, (r) => { const b = 1290 + r() * 380; return [r() * W, b, (b - 1290) / 380, 0.5 + (r() - 0.5) * 0.3]; }, L.water, { long: 74, wide: 11, spread: 0.08 });
  broken(x, 14, 1000, (r) => { const k = Math.pow(r(), 1.25), m = 210 * Math.sqrt(1 - Math.pow(k * 0.96, 2.4)); return [195 + (r() * 2 - 1) * m, 1348 + k * 262, 0.35 + k * 0.5, 0.42 + r() * 0.16]; }, L.tree, { long: 56, wide: 10, spread: 0.06, alpha: 0.6 });
  broken(x, 15, 1700, (r) => { const a = r() * W, y = shoreline(a), b = lerp(HORIZON + 6, y, r()); return [a, b, (b - HORIZON) / 90, 0.5 + (r() - 0.5) * 0.4]; }, L.shore, { long: 34, wide: 12, spread: 0.4 });
  for (const [a, w, l] of [[206, 26, 0], [150, 14, -50], [262, 14, 46]]) for (let i = 0; i < 26; i++) touch(x, a + l * (1 - i / 26) + (i % 3) * 3, 1130 + i * 8, 1.4, 30, w, L.tree[2][i % 3]);
  TREE.forEach(([a, b, rx, ry], i) =>
    broken(x, 30 + i, 620, (r, n) => { const q = r() * TAU, m = Math.sqrt(r()), u = Math.cos(q) * m, v = Math.sin(q) * m, up = 0.5 - v * 0.4 + u * 0.25; return [a + u * rx, b + v * ry, cl(1 - up - n * 0.25 + 0.12), 0.5 + (up - 0.5) * 0.4]; }, L.tree, { long: 27, wide: 14, spread: 3 }),
  );
  broken(x, 16, 5200, (r, n) => { const a = r() * (W + 40) - 20, y = bank(a), b = y + n * (H + 30 - y) + (r() - 0.5) * 24; return b < y - 6 ? null : [a, b, n, 0.5 + Math.sin(a * 0.011 + b * 0.02) * 0.22]; }, L.field, { long: 44, wide: 12, dir: -1.35, spread: 0.8 });
  const r = rng(77);
  x.lineCap = 'round';
  for (let i = 0; i < 420; i++) {
    const a = r() * W,
      y = bank(a) + 30 + Math.pow(r(), 0.8) * 300,
      s = 5 + ((y - 1500) / 420) * 13;
    if (Math.sin(a * 0.013 + 2) + Math.sin(y * 0.02 + a * 0.004) > 0.15) touch(x, a, y, r() * 3, s, s * 0.9, pick(r, L.flower));
  }
  return x.c;
};
const SCENES = {
  pond() {
    const A = Object.fromEntries(Object.entries(LIGHT).map(([k, L]) => [k, paint(L)])),
      order = ['forenoon', 'dusk', 'day', 'night', 'dawn', 'day', 'forenoon', 'forenoon', 'forenoon', 'forenoon'],
      r = rng(9),
      GLINT = Array.from({ length: 260 }, () => [r() * W, 1330 + r() * 250, r() * TAU, r()]),
      STARS = Array.from({ length: 170 }, () => [r() * W, 40 + r() * 1080, r(), r() * TAU]).filter(([a, b]) => b < 1010 || a > 440),
      REEDS = Array.from({ length: 64 }, () => { const a = 560 + r() * 520; return [a, bank(a) + 20 + r() * 60, 90 + r() * 120, r() * TAU, r()]; });
    const disc = (sd, R, C) => {
      const x = cv(R * 2 + 40, R * 2 + 40);
      x.translate(R + 20, R + 20);
      broken(x, sd, 420, (q, n) => { const g = q() * TAU, m = Math.sqrt(q()) * (R - 5); return [Math.cos(g) * m, Math.sin(g) * m, n, 0.5]; }, C, { long: 12, wide: 11, spread: 3 });
      return x.c;
    };
    const SUN = { low: disc(3, 62, [['#ffb347', '#ff9d3d'], ['#ffc65e', '#ffd980']]), high: disc(4, 58, [['#fff0b0', '#ffe48c'], ['#fffbe0', '#fff4c4']]) },
      MOON = (() => {
        const x = cv(120, 120);
        x.drawImage(disc(5, 40, [['#f7efd2', '#e8e4d0'], ['#fffbe8', '#f4ecd0']]), 0, 0);
        x.globalCompositeOperation = 'destination-out';
        x.beginPath();
        x.arc(74, 46, 38, 0, TAU);
        x.fill();
        return x.c;
      })();
    return (x, t) => {
      const w = Object.fromEntries(Object.keys(A).map((k) => [k, 0]));
      let now = 0;
      STORY.P.forEach((p, i) => t >= p.a && (now = i));
      x.drawImage(A[order[0]], 0, 0);
      w[order[0]] = 1;
      for (let i = 1; i <= now; i++) {
        if (order[i] === order[i - 1]) continue;
        const k = ease((t - STORY.P[i].a + 0.3) / 3.2);
        for (const n in w) w[n] *= 1 - k;
        w[order[i]] += k;
        x.globalAlpha = k;
        x.drawImage(A[order[i]], 0, 0);
        x.globalAlpha = 1;
      }
      const night = w.night;
      if (night > 0.02)
        STARS.forEach(([a, b, s, q]) => touch(x, a, b, q, 3 + s * 6, 4 + s * 4, s > 0.8 ? '#ffe9b8' : '#cdd6f4', night * (0.45 + 0.5 * s)));
      const put = (c, a, b, k) => {
        x.globalAlpha = cl(k);
        x.drawImage(c, a - c.width / 2, b - c.height / 2);
        x.globalAlpha = 1;
      };
      const P = STORY.P,
        climb = ease(t / (P[1].a + 0.4)),
        down = ease((t - P[1].a) / 7);
      put(SUN.high, 800, lerp(1130, 1010, climb), Math.pow(w.forenoon, 2.5) * (now < 2 ? 1 : 0));
      if (w.dusk > 0) {
        x.save();
        x.beginPath();
        x.moveTo(-40, 0);
        HILLS.forEach(([a, b]) => x.lineTo(a, b));
        x.lineTo(W + 40, 0);
        x.clip();
        put(SUN.low, 640, lerp(1040, 1170, down), w.dusk);
        x.restore();
        put(MOON, 760, lerp(860, 950, down), w.dusk * ease((t - P[1].a - 1.4) / 2.4));
      }
      if (now > 1) put(SUN.high, 770, now >= 6 ? 1010 : 960, Math.pow(w.day + (now >= 6 ? w.forenoon : 0), 2.5));
      const gold = w.dusk > 0.5 ? '#ffd08a' : night > 0.5 ? '#8f9fd0' : '#fff6d8',
        column = w.dusk > 0.4 ? 640 : night > 0.4 ? -900 : 790;
      GLINT.forEach(([a, b, q, s]) => {
        if (a < 420 && b > 1340 && s < 0.8) return;
        const near = Math.exp(-Math.pow((a - column) / (70 + (b - 1300) * 0.35), 2)),
          k = (0.12 + near * 0.8) * (0.5 + 0.5 * Math.sin(t * (0.9 + s) + q));
        if (b < shoreline(a) + 6 || b > bank(a) - 6) return;
        touch(x, a + Math.sin(t * 0.5 + q) * 10, b, 0, 34 + s * 44, 5 + s * 4, gold, k);
      });
      REEDS.forEach(([a, b, h, q, s]) => {
        const sway = Math.sin(t * 0.9 + q + a * 0.01) * 0.05 + (s - 0.5) * 0.25;
        for (let i = 0; i < 4; i++) {
          const u = (i + 0.5) / 4;
          touch(x, a + Math.sin(sway) * h * u * u * 1.4, b - h * u, -Math.PI / 2 + sway * (0.6 + u), h / 3.2, 9 - i * 1.8, BLEND(w, 'field', i > 2 ? 0 : 2, s));
        }
      });
    };
  },
};
const BLEND = (w, part, row, s) => {
  const c = [0, 0, 0];
  for (const k in w) {
    const [a, b, d] = hex(LIGHT[k][part][row][(s * 3) | 0]);
    c[0] += a * w[k];
    c[1] += b * w[k];
    c[2] += d * w[k];
  }
  return `rgb(${c.map((v) => v | 0)})`;
};
