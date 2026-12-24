const page = (d, s = 104) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['والقمر إذا اتسق'],
  sub: 'سورة الانشقاق، الآيات ١٦ إلى ١٩',
  ref: 'سورة الانشقاق، الآيات ١٦ إلى ١٩',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 3.4,
  fps: 15,
  flat: 1,
  colors: { ink: '#fbf5e8', gold: '#f0c98a' },
  pages: { 0: page(8), 1: page(9), 2: page(10), 3: page(8) },
  shots: [{ n: 'world' }],
};
const SEA = 1340;
const SCENES = {
  world() {
    const ground = (() => {
        const x = cv(W, H),
          g = x.createLinearGradient(0, 0, 0, H),
          r = rng(2);
        LACQUER.concat(LACQUER.slice(0, 2).reverse()).forEach((c, i, A) => g.addColorStop(i / (A.length - 1), c));
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
        for (let i = 0; i < 260; i++) {
          x.globalAlpha = 0.05;
          x.strokeStyle = r() < 0.5 ? '#6a5f86' : '#000';
          x.lineWidth = 1 + r() * 2;
          const b = r() * H,
            a = r() * W;
          x.beginPath();
          x.moveTo(a, b);
          x.lineTo(a + 100 + r() * 300, b + (r() - 0.5) * 8);
          x.stroke();
        }
        return x.c;
      })(),
      slivers = (seed, top, low, C, dense, tall) => (x) => {
        const r = rng(seed);
        for (let b = top; b < low; ) {
          const u = (b - top) / (low - top),
            h = lerp(tall * 0.55, tall, u) * (0.8 + r() * 0.4);
          for (let a = -80 + r() * 60; a < W + 40; ) {
            const l = 70 + r() * 190;
            if (r() < lerp(dense[0], dense[1], u)) {
              const c = cl(u + (r() - 0.5) * 0.24) * (C.length - 1),
                k = Math.min(C.length - 2, c | 0);
              piece(x, [[a, b + h / 2], [a + 16 + r() * 12, b + 1], [a + l - 22, b + r() * 3], [a + l, b + h / 2], [a + l - 18 - r() * 12, b + h], [a + 20, b + h - r() * 3]], tone(r, mix(C[k], C[k + 1], c - k)));
            }
            a += l + 2;
          }
          b += h + 1;
        }
      },
      DUSK = inlay(W, SEA, 0, 0, slivers(4, 640, SEA, ['#5a3a6a', '#94445f', '#cf5a4a', '#ee8a45', '#f7c46c'], [0.12, 1.15], 27), 0.26),
      RED = inlay(W, H, 0, 0, slivers(9, SEA + 8, H, ['#f0a05a', '#c35a4c', '#6f3a5c', '#2f2744'], [1.05, 0.45], 24), 0.26),
      NIGHT = inlay(W, H, 0, 0, slivers(12, SEA + 8, H, ['#6f86a6', '#4b5f86', '#313f66', '#212845'], [1.05, 0.5], 24), 0.5),
      range = (seed, base, amp, C, sharp) =>
        inlay(W, H, 0, 0, (x) => {
          const r = rng(seed),
            foot = SEA + 6;
          const peak = (c, w, tall, k) => {
            const top = [c, foot - tall],
              edge = (e) => arc(e, w, tall, c);
            const L = edge(-1),
              R = edge(1),
              base = [c - w, c - w * 0.52, c - w * 0.12, c + w * 0.3, c + w * 0.66, c + w];
            const mid = base.slice(1, -1).map((a, i) => [lerp(top[0], a, 0.52) + (r() - 0.5) * 24, lerp(top[1], foot, 0.46 + (i % 2) * 0.13)]);
            const lit = [C[0], mix(C[0], C[1], 0.35), mix(C[0], C[1], 0.75), C[1], mix(C[1], '#1a1c34', 0.25)].map((q) => mix(q, '#15162a', k));
            piece(x, [top, L[1], L[2], mid[0]], tone(r, lit[0], 0.16));
            piece(x, [L[2], [base[0], foot], [base[1], foot], mid[0]], tone(r, lit[1], 0.16));
            for (let i = 0; i < mid.length - 1; i++) {
              piece(x, [top, mid[i], mid[i + 1]], tone(r, lit[i + 1], 0.16));
              piece(x, [mid[i], [base[i + 1], foot], [base[i + 2], foot], mid[i + 1]], tone(r, lit[i + 2] || lit[4], 0.16));
            }
            piece(x, [top, mid.at(-1), R[2], R[1]], tone(r, lit[4], 0.16));
            piece(x, [mid.at(-1), [base.at(-2), foot], [base.at(-1), foot], R[2]], tone(r, lit[4], 0.16));
          };
          const K = {};
          const arc = (e, w, tall, c) => {
            const [a, b, d, f] = (K[`${e},${c}`] ??= [0, 0, 0, 0].map(() => r()));
            return [[c, foot - tall], [c + e * w * (0.16 + a * 0.2), foot - tall * (0.62 + b * 0.3)], [c + e * w * (0.5 + d * 0.22), foot - tall * (0.3 + f * 0.36)], [c + e * w, foot]];
          };
          for (const m of [[250, 330, amp * 0.66, 0.45], [500, 250, amp * 0.5, 0.45], [720, 330, amp * 0.8, 0.45], [40, 300, amp * 0.72, 0.15], [1000, 330, amp * 0.86, 0.15], [420, 260, amp * 0.36, 0.1], [650, 240, amp * 0.42, 0.05]]) {
            x.globalCompositeOperation = 'destination-out';
            x.beginPath();
            [...arc(-1, m[1], m[2], m[0]).reverse(), ...arc(1, m[1], m[2], m[0])].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
            x.fill();
            x.globalCompositeOperation = 'source-over';
            peak(...m);
          }
        }, sharp),
      FAR = range(17, SEA + 6, 250, ['#8d8fb8', '#50527e'], 0.42),
      LAND = inlay(W, H, 0, 0, (x) => {
        const r = rng(31),
          top = (a) => 1610 + Math.sin(a * 0.004 + 0.6) * 46 - Math.max(0, 260 - a) * 0.24;
        x.save();
        x.beginPath();
        x.moveTo(-20, H + 20);
        for (let a = -20; a <= W + 20; a += 20) x.lineTo(a, top(a));
        x.lineTo(W + 20, H + 20);
        x.fillStyle = '#12131f';
        x.fill();
        x.clip();
        for (let j = 0; j < 17; j++) {
          const h = 17 + j * 1.5,
            y = (q) => top(q) + j * h * 0.86 + Math.sin(q * 0.006 + j * 0.35) * j * 1.6;
          for (let a = -200 + r() * 120; a < W + 40; ) {
            const l = 120 + r() * 230,
              N = 7,
              U = Array.from({ length: N }, (_, i) => a + (i / (N - 1)) * l),
              swell = (i) => Math.sin((i / (N - 1)) * Math.PI) ** 0.5;
            piece(x, [...U.map((q, i) => [q, y(q) + h / 2 - (h / 2) * swell(i)]), ...U.map((q, i) => [q, y(q) + h / 2 + (h / 2) * swell(i)]).reverse()], tone(r, mix('#6a8480', '#1c2638', j / 15), 0.25), 2);
            a += l - 6;
          }
        }
        x.restore();
      }, 0.36),
      frond = (x, r, c, d, q, l, s) => {
        const P = [];
        for (let i = 0; i <= 13; i++) {
          const u = i / 13;
          P.push([c + Math.cos(q) * l * u, d + Math.sin(q) * l * u * (1 - u * 0.4) + u * u * 78 * s * (0.4 + Math.abs(Math.cos(q)))]);
        }
        for (let i = 1; i < 13; i++) {
          const g = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]),
            z = 58 * s * Math.sin(Math.PI * Math.pow(i / 14, 0.6));
          for (const e of [-1, 1]) {
            const m = g + e * 0.8,
              [a, b] = P[i];
            piece(x, [[a, b], [a + Math.cos(m - 0.14) * z * 0.6, b + Math.sin(m - 0.14) * z * 0.6], [a + Math.cos(m) * z, b + Math.sin(m) * z], [a + Math.cos(m + 0.2) * z * 0.5, b + Math.sin(m + 0.2) * z * 0.5]], tone(r, '#79a596', 0.4), 1.6);
          }
        }
      },
      palm = (s, lean, seed) => ({
        trunk: inlay(320, Math.ceil(520 * s), 160, Math.ceil(500 * s), (x) => {
          const r = rng(seed);
          for (let i = 0; i < 17; i++) {
            const u = i / 17,
              v = (i + 1) / 17,
              a = lean * u * u,
              c = lean * v * v,
              w = (20 - u * 7) * s;
            piece(x, [[a - w, -u * 460 * s], [a + w, -u * 460 * s], [c + w * 0.86, -v * 460 * s], [c - w * 0.86, -v * 460 * s]], tone(r, '#a08a78', 0.35), 2);
          }
        }, 0.4),
        crown: inlay(620, 560, 310, 290, (x) => {
          const r = rng(seed + 1);
          for (let i = 0; i < 11; i++) frond(x, r, 0, 0, -Math.PI / 2 + (i - 5) * 0.44, (200 + r() * 40) * s, s);
        }, 0.42),
        top: [lean, -460 * s],
      }),
      ONE = palm(1.05, 60, 3),
      TWO = palm(0.8, -38, 9),
      R = 128,
      FULL = inlay(300, 300, 150, 150, (x) => {
        const r = rng(6);
        for (let ring = 0; ring < 4; ring++) {
          const n = [1, 7, 13, 19][ring],
            a = (ring * R) / 3.5 - R / 7,
            b = ((ring + 1) * R) / 3.5 - R / 7;
          for (let i = 0; i < n; i++) {
            const P = [],
              from = (i / n) * TAU + ring,
              to = ((i + 1) / n) * TAU + ring;
            if (!ring) for (let k = 0; k < 20; k++) P.push([Math.cos((k / 20) * TAU) * b, Math.sin((k / 20) * TAU) * b]);
            else {
              for (let k = 0; k <= 6; k++) P.push([Math.cos(lerp(from, to, k / 6)) * b, Math.sin(lerp(from, to, k / 6)) * b]);
              for (let k = 6; k >= 0; k--) P.push([Math.cos(lerp(from, to, k / 6)) * a, Math.sin(lerp(from, to, k / 6)) * a]);
            }
            piece(x, P, tone(r, '#f8efd9', 0.1), 1.6);
          }
        }
      }, 0.5),
      star = inlay(80, 80, 40, 40, (x) => {
        for (let i = 0; i < 4; i++) {
          const q = (i / 4) * TAU - Math.PI / 2;
          for (const e of [-1, 1]) piece(x, [[0, 0], [Math.cos(q) * 34, Math.sin(q) * 34], [Math.cos(q + (e * Math.PI) / 4) * 9, Math.sin(q + (e * Math.PI) / 4) * 9]], e > 0 ? '#ffffff' : '#c9d3e6', 1);
        }
      }, 0.4),
      STARS = (() => {
        const r = rng(44);
        return Array.from({ length: 150 }, () => [r() * W, 24 + r() * 1080, 0.14 + r() * r() * 0.55, r()]).filter(([a, b]) => (b < 180 || b > 810 || a > 930 || a < 60) && Math.hypot(a - 400, (b - 1020) * 0.75) > 190);
      })(),
      tents = inlay(420, 200, 210, 170, (x) => {
        const r = rng(5);
        for (const [a, s] of [[-96, 1], [76, 0.76]]) {
          for (let i = 0; i < 6; i++) piece(x, [[a, -120 * s], [a + (i * 32 - 96) * s, 0], [a + (i * 32 - 64) * s, 0]], tone(r, i % 2 ? '#b5574c' : '#e8dcc2', 0.2), 2);
          piece(x, [[a, -74 * s], [a - 22 * s, 0], [a + 22 * s, 0]], '#ffcf74', 2);
        }
      }, 0.2),
      GLOW = (() => {
        const x = cv(600, 600),
          g = x.createRadialGradient(300, 300, 0, 300, 300, 300);
        g.addColorStop(0, 'rgba(214,222,240,.34)');
        g.addColorStop(0.42, 'rgba(180,196,226,.13)');
        g.addColorStop(1, 'rgba(180,196,226,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, 600, 600);
        return x.c;
      })(),
      MASK = cv(300, 300);
    const moon = (x, a, b, lit, light) => {
      const m = MASK;
      m.setTransform(1, 0, 0, 1, 0, 0);
      m.clearRect(0, 0, 300, 300);
      m.globalCompositeOperation = 'source-over';
      m.save();
      m.translate(150, 150);
      m.rotate(0.42);
      m.fillStyle = '#fff';
      m.beginPath();
      m.arc(0, 0, R, -Math.PI / 2, Math.PI / 2);
      m.ellipse(0, 0, Math.abs(1 - 2 * lit) * R, R, 0, Math.PI / 2, -Math.PI / 2, lit < 0.5);
      m.fill();
      m.restore();
      m.globalCompositeOperation = 'source-in';
      m.drawImage(FULL.a, 0, 0);
      m.globalCompositeOperation = 'source-atop';
      m.globalAlpha = light;
      m.drawImage(FULL.b, 0, 0);
      m.globalAlpha = 1;
      x.drawImage(m.c, a - 150, b - 150);
    };
    return (x, t, _, clock) => {
      const P = STORY.P,
        shade = ease((clock - P[1].a + 0.6) / 6),
        full = ease((clock - P[2].a - 0.2) / 7.4),
        out = ease((clock - P[1].a - 2) / 3),
        L = 0.5 + 0.5 * Math.sin(clock * 0.5),
        M = 0.5 + 0.5 * Math.sin(clock * 0.43 + 1.3),
        z = 1 + 0.035 * ease(clock / STORY.END);
      x.translate(540, 1300);
      x.scale(z, z);
      x.translate(-540, -1300);
      x.drawImage(ground, 0, 0);
      set(x, DUSK, 0, 0, L, 1 - shade);
      STARS.forEach(([a, b, s, q], i) => {
        const on = ease((clock - P[1].a - 0.4 - q * 5) / 1.6);
        if (on > 0) set(x, star, a, b, 0.5 + 0.5 * Math.sin(clock * 0.9 + i), on * (0.7 + 0.3 * Math.sin(clock * (0.6 + q) + i)), s);
      });
      if (out > 0) {
        const y = lerp(1060, 985, full);
        x.globalAlpha = out * (0.25 + 0.75 * full);
        x.drawImage(GLOW, 400 - 300, y - 300);
        x.globalAlpha = out;
        moon(x, 400, y, lerp(0.16, 1, full), M);
        x.globalAlpha = 1;
      }
      set(x, FAR, 0, 0, M);
      set(x, RED, Math.sin(clock * 0.4) * 5, 0, M, 1 - shade);
      set(x, NIGHT, Math.sin(clock * 0.4) * 5, 0, M, shade);
      if (full > 0) {
        x.save();
        x.beginPath();
        x.rect(0, SEA + 8, W, 400);
        x.clip();
        x.globalAlpha = full * 0.5;
        x.translate(400, SEA + 150);
        x.scale(0.6 + 0.05 * Math.sin(clock), 1.5);
        x.drawImage(GLOW, -300, -300);
        x.globalAlpha = full * 0.5;
        x.drawImage(GLOW, -300, -300);
        x.restore();
      }
      const dark = shade * 0.4;
      set(x, TWO.trunk, 905, 1640, L);
      set(x, TWO.crown, 905 + TWO.top[0], 1640 + TWO.top[1], M, 1, 1, Math.sin(clock * 0.7 + 1) * 0.012);
      set(x, LAND, 0, 0, L);
      set(x, tents, 420, 1640, M);
      set(x, ONE.trunk, 130, 1700, M);
      set(x, ONE.crown, 130 + ONE.top[0], 1700 + ONE.top[1], L, 1, 1, Math.sin(clock * 0.6) * 0.012);
      const g = x.createLinearGradient(0, 1100, 0, 1500);
      g.addColorStop(0, 'rgba(10,10,28,0)');
      g.addColorStop(1, `rgba(10,10,28,${dark})`);
      x.fillStyle = g;
      x.fillRect(-20, 1100, W + 40, H);
    };
  },
};
