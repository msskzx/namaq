const page = (d, s = 92) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['أم السماء بناها'],
  sub: 'سورة النازعات، الآيات ٢٧ إلى ٣٣',
  ref: 'سورة النازعات، الآيات ٢٧ إلى ٣٣',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2.4,
  fps: 15,
  veil: 0.18,
  shade: '16,20,54',
  colors: { ink: '#fff7e6', gold: '#ffd98e' },
  pages: { 0: page(6.5), 1: page(6), 2: page(10), 3: page(7), 4: page(8), 5: page(7), 6: page(6) },
  shots: [{ n: 'world', shade: 0.6 }],
};
const heavens = (C, sd) => {
  const x = cv(W, H),
    r = rng(sd);
  const under = x.createLinearGradient(0, 0, 0, 1400);
  C.forEach((colour, i) => under.addColorStop(i / (C.length - 1), colour));
  x.fillStyle = under;
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < 620; i++) {
    const b = (i / 620) * 1500 - 30 + (r() - 0.5) * 120,
      u = cl(b / 1400) * (C.length - 1),
      k = Math.min(C.length - 2, Math.floor(u + (r() - 0.5) * 0.5) < 0 ? 0 : Math.floor(u + (r() - 0.5) * 0.5));
    slab(x, r() * W, b, -0.1 + (r() - 0.5) * 0.5 + Math.sin(b * 0.004) * 0.2, 130 + r() * 190, 44 + r() * 50, mix(C[Math.max(0, k)], C[Math.max(0, k) + 1], cl(u - k + (r() - 0.5) * 0.4)), sd * 1000 + i);
  }
  return x.c;
};
const HORIZON = 1330;
const stream = (u) => [700 - Math.sin(u * 4.4) * 210 * (0.35 + u) - u * 120, HORIZON + 26 + Math.pow(u, 1.35) * 620];
const SCENES = {
  world() {
    const SKY = {
        first: heavens(['#1f3f7c', '#33619e', '#6a93ba', '#c3c0b4', '#e8c79a'], 1),
        night: heavens(['#0b1236', '#131d4e', '#1f2c66', '#33407a', '#4a5488'], 2),
        noon: heavens(['#1767b0', '#3389c8', '#7bbad8', '#d6e0d0', '#f8dfa4'], 3),
      },
      r = rng(5),
      bare = [],
      land = [],
      water = [],
      green = [],
      peaks = [];
    for (let i = 0; i < 150; i++) bare.push([r() * W, HORIZON + 14 + Math.pow(r(), 1.3) * 960, (r() - 0.5) * 0.1, 260 + r() * 260, 60 + r() * 60, pick3(r, ['#4d4350', '#5b4b50', '#6a554f'])]);
    bare.sort((a, b) => a[1] - b[1]);
    for (let i = 0; i < 330; i++) {
      const u = i / 330,
        b = HORIZON + 6 + Math.pow(u, 1.5) * 640;
      land.push([r() * (W + 120) - 60, b, (r() - 0.5) * 0.24 + Math.sin(i) * 0.05, 110 + u * 260 + r() * 70, 16 + u * 74, mix(pick3(r, ['#d8a765', '#c99052', '#e2b878', '#b97a48']), '#7b4a3c', u * 0.35)]);
    }
    for (let i = 0; i < 150; i++) {
      const u = i / 149,
        [a, b] = stream(u),
        w = 16 + u * 150;
      water.push([a + (r() - 0.5) * w * 1.1, b + (r() - 0.5) * 12, 0.05 + (r() - 0.5) * 0.24, 44 + u * 160, 9 + u * 27, pick3(r, ['#3f8fc4', '#6bb4d4', '#2f74ae', '#bfe0e2'])]);
    }
    for (let i = 0; i < 1500; i++) {
      const u = Math.pow(i / 1500, 0.8),
        b = HORIZON + 16 + Math.pow(u, 1.4) * 630,
        a = r() * (W + 60) - 30,
        q = Math.pow(cl((b - HORIZON - 26) / 620), 1 / 1.35),
        [c] = stream(q);
      if (Math.abs(a - c) < 26 + q * 130) continue;
      green.push([a, b, -0.5 + (r() - 0.5) * 1.1, 30 + u * 82, 9 + u * 20, pick3(r, r() < 0.09 ? ['#e8b84a', '#e5795a', '#f4ead0'] : ['#4f9350', '#6fae52', '#99c45c', '#35775a', '#c3cc62'])]);
    }
    for (const [x0, x1, amp, sd, far] of [
      [-60, 660, 430, 8, 1],
      [470, W + 60, 500, 23, 1],
      [150, 960, 270, 41, 0],
    ]) {
      const top = ridge(x0, x1, HORIZON + 6, amp, sd, 40).map(([a, b]) => [a, lerp(HORIZON, b, Math.pow(cl(1 - Math.pow(Math.abs((a - (x0 + x1) / 2) / ((x1 - x0) / 2)), 3)), 0.7))]),
        own = [];
      for (let i = 0; i < 520; i++) {
        const k = 1 + ((r() * (top.length - 2)) | 0),
          [a, b] = top[k],
          lit = top[k + 1][1] < top[k - 1][1],
          v = r(),
          y = lerp(HORIZON + 4, b + 14, v);
        own.push([a + (lit ? -1 : 1) * (1 - v) * 34 + (r() - 0.5) * 24, y, lit ? -0.95 + (r() - 0.5) * 0.4 : 0.98 + (r() - 0.5) * 0.4, 54 + r() * 50, 20 + r() * 18, mix(pick3(r, lit ? ['#d9b08c', '#c08f7c', '#e8caa0'] : ['#4d5590', '#5f5f94', '#3f4a80']), '#9db4d0', far * 0.26), v]);
      }
      own.sort((p, q) => p[6] - q[6] + 0);
      peaks.push(own.map((p) => p.slice(0, 6)));
    }
    const BARE = new Laid(bare, H + 360),
      LAND = new Laid(land),
      WATER = new Laid(water),
      GREEN = new Laid(green),
      PEAKS = peaks.map((p) => new Laid(p)),
      STARS = Array.from({ length: 80 }, () => [r() * W, 20 + r() * 1180, r()]).filter(([, b]) => b < 205 || b > 560),
      SUN = (() => {
        const x = cv(240, 240);
        for (let i = 0; i < 150; i++) {
          const q = r() * TAU,
            m = Math.sqrt(r()) * 50;
          slab(x, 120 + Math.cos(q) * m, 120 + Math.sin(q) * m, q + 1.57, 34, 17, pick3(r, ['#fff0b4', '#ffe08c', '#fff8dc']), 900 + i);
        }
        return x.c;
      })(),
      GLINT = Array.from({ length: 60 }, () => [r(), r() - 0.5, r() * TAU]);
    return (x, t) => {
      const at = (i, wait, length) => ease((t - STORY.P[i].a - wait) / length),
        raise = at(1, 0.2, 5),
        night = at(2, 0, 2.6),
        noon = at(2, 5.2, 3.6),
        down = lerp(-330, 0, raise);
      x.save();
      x.translate(0, down * 0.45);
      x.drawImage(SKY.first, 0, 0, W, H, 0, -10 - down * 0.2, W, H + 200);
      x.restore();
      if (noon < 1) {
        x.globalAlpha = night;
        x.drawImage(SKY.night, 0, 0);
        STARS.forEach(([a, b, s]) => slab(x, a, b, s * 3, 9 + s * 12, 6 + s * 5, '#ffeebf', (s * 999) | 0, night * (0.6 + 0.4 * s)));
      }
      x.globalAlpha = noon;
      x.drawImage(SKY.noon, 0, 0);
      x.globalAlpha = noon;
      x.drawImage(SUN, 130, lerp(1090, 800, noon));
      x.globalAlpha = 1;
      PEAKS.forEach((p, i) => p.draw(x, cl(at(5, 0, 6.4) * 1.5 - i * 0.24)));
      x.save();
      x.translate(0, down);
      x.fillStyle = '#54474f';
      x.fillRect(0, HORIZON + 26, W, 1200);
      BARE.draw(x, 1);
      x.restore();
      LAND.draw(x, at(3, 0, 6));
      WATER.draw(x, at(4, 0.1, 3.6));
      const wet = at(4, 3.4, 1.4);
      if (wet > 0) {
        GLINT.forEach(([u, v, q]) => {
          const p = (u + t * 0.035) % 1,
            [a, b] = stream(p);
          slab(x, a + v * (14 + p * 130), b, 0.05, 20 + p * 70, 4 + p * 7, '#eaf6f0', (q * 100) | 0, wet * (0.35 + 0.35 * Math.sin(t * 1.4 + q)));
        });
      }
      GREEN.draw(x, at(4, 1.8, 6));
      const dark = 0.62 * night * (1 - noon);
      if (dark > 0) {
        x.fillStyle = `rgba(10,14,50,${dark})`;
        x.fillRect(0, HORIZON + down, W, H);
      }
    };
  },
};
function pick3(r, list) {
  return list[(r() * list.length) | 0];
}
