const page = (d, s = 88) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['ذات ألواح ودسر'],
  sub: 'سورة القمر، الآيات ١١ إلى ١٥',
  ref: 'سورة القمر، الآيات ١١ إلى ١٥',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 2,
  fps: 15,
  shade: '20,14,16',
  colors: { ink: '#fff2dc', gold: '#f2c078' },
  pages: { 0: page(8), 1: page(9), 2: page(8), 3: page(9), 4: page(8) },
  shots: [{ n: 'flood', shade: 0 }],
};
const { SPAN, SPRINGS } = LIVE.qamar;
const swell = (y, amp, crests, colours, sd) => {
  const w = SPAN / crests;
  return panel(0, y - amp - 20, SPAN, H - y + amp + 260, (x) => {
    veneer(x, [...Array.from({ length: 49 }, (_, i) => [(i / 48) * SPAN, y + Math.sin((i / 48) * TAU * 5) * 7]), [SPAN, H + 240], [0, H + 240]], colours[0], { dir: 0.02, edge: 0 });
    const r = rng(sd * 19),
      peaks = Array.from({ length: crests * 8 }, () => [r() * SPAN, Math.pow(r(), 0.8) * amp * 5.4, w * (0.7 + r() * 0.75), 0.6 + r() * 0.6]).sort((p, q) => p[1] - q[1]);
    peaks.forEach(([a0, d, size, high], n) => {
      for (const a of [a0 - SPAN, a0, a0 + SPAN]) {
        const b = y + d,
          top = [];
        for (let k = 0; k <= 16; k++) {
          const u = k / 16;
          top.push([a + (u - 0.5) * size, b - amp * high * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.86)), 1.5)]);
        }
        const foot = top.map(([p, q], k) => [p, q + 18 + amp * 0.6 * Math.sin((Math.PI * k) / 16)]).reverse();
        veneer(x, [...top, ...foot], colours[1 + (n % (colours.length - 1))], { dir: 0.25 * (n % 2 ? 1 : -1), long: 22, edge: 1.6 });
      }
    });
  });
};
const range = (P, bottom, tones, sd) => {
  const r = rng(sd);
  return panel(-60, 700, W + 120, bottom - 680, (x) => {
    veneer(x, [...P, [W + 60, bottom], [-60, bottom]], tones[0], { dir: 1.1 });
    for (let i = 0; i < P.length - 1; i += 1) {
      const [a, b] = P[i],
        [c, d] = P[i + 1],
        up = d < b,
        l = (bottom - Math.min(b, d)) * (0.5 + r() * 0.5),
        s = up ? -0.3 : 0.34;
      veneer(x, [[a, b], [c, d], [c + l * s, d + l], [a + l * s + 14, b + l * 0.86]], tones[up ? 1 + (i % 2) : 3], { dir: up ? 2 : 1, long: 26, edge: 1.4 });
    }
  });
};
const ark = () =>
  panel(-460, -330, 920, 620, (x) => {
    const top = (u) => -10 - 74 * Math.pow(Math.abs(u), 2.6),
      keel = (u) => 236 - 210 * Math.pow(Math.abs(u), 3.2),
      reach = (v) => 430 - 90 * v,
      T = ['#a8683a', '#c08149', '#8f5531', '#b5763f', '#9b5f36', '#7d4829'];
    veneer(x, [[-250, -30], [-236, -178], [236, -178], [250, -30]], '#8a5432', { dir: 0 });
    for (let i = 0; i < 8; i++) veneer(x, [[-248 + i * 62, -28], [-240 + i * 60, -176], [-182 + i * 60, -176], [-188 + i * 62, -28]], T[(i * 2 + 1) % 6], { dir: 1.55, long: 24, edge: 2 });
    for (let i = 0; i < 3; i++) veneer(x, [[-282 + i * 16, -170 - i * 34], [282 - i * 16, -170 - i * 34], [266 - i * 16, -208 - i * 34], [-266 + i * 16, -208 - i * 34]], T[(i + 3) % 6], { dir: 0, edge: 2 });
    x.fillStyle = '#2b1812';
    x.fillRect(-26, -132, 52, 64);
    const rows = 7;
    for (let k = rows - 1; k >= 0; k--) {
      const v0 = k / rows,
        v1 = (k + 1) / rows,
        at = (u, v) => [u * reach(v), lerp(top(u), keel(u), v)],
        up = [],
        low = [];
      for (let i = 0; i <= 30; i++) {
        const u = -1 + i / 15;
        up.push(at(u, v0));
        low.unshift(at(u, v1));
      }
      veneer(x, [...up, ...low], T[k % 6], { dir: 0, long: 46, tone: 0.36, edge: 3.4 });
      for (const u of k % 2 ? [-0.55, 0.05, 0.62] : [-0.3, 0.35]) {
        const [a, b] = at(u, v0),
          [c, d] = at(u, v1);
        x.strokeStyle = 'rgba(30,16,10,.75)';
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(a, b + 2);
        x.lineTo(c, d - 2);
        x.stroke();
        for (const s of [-13, 13])
          for (const q of [0.3, 0.72]) {
            const [n, m] = [lerp(a, c, q) + s, lerp(b, d, q)];
            x.fillStyle = '#2a1914';
            x.beginPath();
            x.arc(n, m + 1.5, 5.4, 0, TAU);
            x.fill();
            x.fillStyle = '#e0b27a';
            x.beginPath();
            x.arc(n - 1, m - 0.5, 3.4, 0, TAU);
            x.fill();
          }
      }
    }
    for (const s of [-1, 1]) veneer(x, [[s * 424, -110], [s * 446, -104], [s * 372, 40], [s * 350, 34]], '#6b3d25', { dir: 1.9, edge: 3 });
  });
const LAYERS = {
  flood() {
    const sheet = (C, dir) => panel(-60, -60, W + 120, 1700, (x) => {
        const r = rng(C.length * 7 + 1);
        C.forEach((c, i) => {
          const y = -60 + (i * 1640) / C.length,
            h = 1640 / C.length + 60;
          for (let k = 0, a = -60; a < W + 60; k++) {
            const w = 220 + r() * 300;
            const tilt = 34;
            veneer(x, [[a, y], [a + w, y + tilt * 0.3], [a + w + 30, y + h], [a + 24, y + h]], mix(c, r() < 0.5 ? '#000000' : '#ffffff', r() * 0.05), { dir, long: 44, tone: 0.2, edge: 1, joint: 'rgba(12,10,14,.3)' });
            a += w;
          }
        });
      }),
      STORM = sheet(['#241f2a', '#2b2731', '#38333c', '#4a4247', '#655650', '#7d6656'], 0.04),
      CALM = sheet(['#4d5560', '#6d6f72', '#94877c', '#bd9f7d', '#d9b888', '#e8cd9e'], 0.03),
      FAR = range(ridge(-60, W + 60, 1330, 300, 14, 58), 1500, ['#4b3a3a', '#7c5f50', '#6b5148', '#3a2d31'], 3),
      NEAR = range(ridge(-60, W + 60, 1420, 170, 31, 64), 1640, ['#5c4336', '#92694a', '#7d583f', '#443129'], 5),
      LAND = panel(-60, 1380, W + 120, 640, (x) => {
        const r = rng(6);
        for (let row = 0; row < 5; row++)
          for (let a = -90; a < W + 60; ) {
            const w = 200 + r() * 240,
              y = 1420 + row * 104 + Math.sin(a * 0.006 + row) * 22;
            veneer(x, [[a, y], [a + w * 0.5, y - 16], [a + w + 20, y + 4], [a + w + 30, y + 140], [a, y + 140]], ['#7a5535', '#8b6540', '#6b482e', '#96703f'][(r() * 4) | 0], { dir: 0.05, long: 40, edge: 1.4 });
            a += w;
          }
      }),
      SEA = [
        swell(1330, 34, 9, ['#33464b', '#476067', '#557079', '#3c545c'], 1),
        swell(1420, 48, 7, ['#2b4048', '#3e5a63', '#56757a', '#4a686f'], 2),
        swell(1476, 58, 6, ['#21363f', '#345059', '#4b6b70', '#6a8782'], 3),
        swell(1640, 72, 5, ['#182a33', '#284149', '#3c5a61', '#587672'], 4),
      ],
      pools = SPRINGS.map(([a]) =>
        panel(-240, -90, 480, 180, (x) => {
          [[1, '#2f4c56'], [0.8, '#476872'], [0.58, '#64878c'], [0.36, '#8fada9'], [0.17, '#dbe2cf']].forEach(([k, c], n) =>
            veneer(
              x,
              Array.from({ length: 40 }, (_, i) => {
                const q = (i / 40) * TAU,
                  m = k * (1 + 0.07 * Math.sin(q * 3 + n * 2 + a) + 0.05 * Math.sin(q * 5 + n));
                return [Math.cos(q) * 210 * m, Math.sin(q) * 66 * m - n * 3];
              }),
              c,
              { dir: 0, long: 22, edge: 1.4 },
            ),
          );
        }),
      );
    return {
      storm: STORM,
      calm: CALM,
      far: FAR,
      near: NEAR,
      land: LAND,
      ...Object.fromEntries(SEA.map((each, i) => [`sea${i}`, each])),
      ark: ark(),
      ...Object.fromEntries(pools.map((each, i) => [`spring${i}`, each])),
    };
  },
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.qamar);
