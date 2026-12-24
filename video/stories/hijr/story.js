const STORY = {
  title: ['المرور', 'بالحِجر'],
  ts: 180,
  sub: 'في الطريق إلى تبوك، صحيح البخاري ٤٤١٩',
  ref: 'صحيح البخاري ٤٤١٩',
  isnad: 1,
  hold: 1.6,
  shade: '22,26,36',
  colors: { ink: '#fbf2e0', gold: '#f4c98a' },
  pages: { 0: { s: 66, d: 4.4 }, 1: { d: 4.4 }, 2: { d: 5.4 }, 3: { d: 4.4 }, 4: { d: 4.8 }, 5: { d: 6.6 }, 6: { d: 5.6 } },
  shots: [{ n: 'valley', shade: 0.75 }],
};
const Y0 = 640,
  HH = H - Y0;
const SCENES = {
  valley() {
    const pg = (i) => STORY.P[i].a;
    const V = [
        [0, 46],
        [pg(1) - 0.3, 60],
        [pg(1) + 1.2, 200],
        [pg(2) - 0.6, 200],
        [pg(2) + 1.4, 0],
        [pg(5) + 1, 0],
        [pg(5) + 3.2, 430],
        [pg(6) + 1.6, 430],
        [pg(6) + 4.6, 50],
        [99, 24],
      ],
      sp = (t) => {
        for (let i = 0; i < V.length - 1; i++)
          if (t < V[i + 1][0]) return lerp(V[i][1], V[i + 1][1], ease((t - V[i][0]) / (V[i + 1][0] - V[i][0])));
        return 0;
      };
    const DT = 1 / 60,
      D = [0];
    for (let i = 1; i <= STORY.TOTAL * 60 + 4; i++) D.push(D[i - 1] + sp(i * DT) * DT);
    const dist = (t) => {
      const u = cl(t / DT, 0, D.length - 2),
        i = u | 0;
      return lerp(D[i], D[i + 1], u - i);
    };
    const stop = dist(pg(3)),
      end = dist(STORY.TOTAL),
      WW = Math.ceil(end + 1500) - 900,
      OPEN = WW - 1080 - stop;
    const X = (d) => WW - 1080 - d + 900 - 900;
    const wallL = 1430;
    const r = rng(14),
      TW = [];
    {
      let x = WW + 160;
      while (x > wallL) {
        const w = 300 + r() * 240;
        TW.push([x - w, x, r() * 0.6]);
        x -= w * (0.74 + r() * 0.12);
      }
    }
    const cs = X(stop) + 540,
      HO = [
        [cs, 372, 470, 2],
        [cs - 560, 220, 300, 1],
        [cs + 520, 230, 330, 1],
        [cs + 980, 250, 330, 1],
        [cs + 1340, 190, 240, 0],
        [cs - 1e3, 260, 350, 1],
        [cs - 1380, 200, 250, 0],
        [cs - 1820, 280, 370, 1],
        [cs - 2280, 230, 300, 1],
        [cs - 2700, 200, 260, 0],
      ].filter((h) => h[0] > wallL + 420 && h[0] < WW);
    for (const [c, w, h, kd] of HO)
      TW.push([
        c - w * (kd === 2 ? 0.86 : 0.98),
        c + w * (kd === 2 ? 0.86 : 0.98),
        cl((h + 215 - 330) / 310 + (kd === 2 ? 0 : 0.05), 0, 1.25),
      ]);
    const top = (q, x0, x1) => {
      const h = HH - 300 - lerp(330, 640, q);
      const w = x1 - x0,
        k = rng((q * 1e4) | 0);
      return spl([
        [x0 - 20, HH],
        [x0 - 6, HH - 330],
        [x0 + w * 0.05, h + 110 + k() * 60],
        [x0 + w * 0.2, h + 22 + k() * 30],
        [x0 + w * 0.46, h],
        [x0 + w * 0.72, h + 16 + k() * 40],
        [x0 + w * 0.94, h + 96 + k() * 70],
        [x1 + 8, HH - 300],
        [x1 + 20, HH],
      ]);
    };
    const mask = TW.map(([a, b, q]) => [top(q, a, b), q, a, b]);
    const hp = (x) => {
      mask.forEach(([P, q], i) => {
        const b = P.reduce((m2, p) => Math.min(m2, p[1]), 1e9),
          x0 = TW[i][0],
          x1 = TW[i][1],
          g = x.createLinearGradient(x0, 0, x1, 0),
          m = 92 + q * 46;
        g.addColorStop(0, gr(m - 46));
        g.addColorStop(0.18, gr(m - 6));
        g.addColorStop(0.5, gr(m + 12));
        g.addColorStop(0.85, gr(m - 10));
        g.addColorStop(1, gr(m - 52));
        pp(x, P);
        x.fillStyle = g;
        x.fill();
        x.save();
        pp(x, P);
        x.clip();
        const k = rng(i * 31 + 5);
        for (let j = 0; j < 13; j++) {
          const y = b + 60 + k() * (HH - b),
            w = 60 + k() * 190,
            u = x0 + k() * (x1 - x0);
          x.fillStyle = `rgba(${k() < 0.5 ? '0,0,0' : '255,255,255'},${0.05 + k() * 0.07})`;
          pp(
            x,
            spl([
              [u - w, y],
              [u - w * 0.3, y - 9 - k() * 9],
              [u + w * 0.6, y - 5],
              [u + w, y + 4],
              [u + w * 0.2, y + 9 + k() * 8],
              [u - w * 0.6, y + 8],
            ]),
          );
          x.fill();
        }
        for (let j = 0; j < 2; j++) {
          let u = x0 + (0.12 + k() * 0.76) * (x1 - x0),
            y = b + k() * 160;
          x.strokeStyle = 'rgba(0,0,0,.17)';
          x.lineWidth = 7 + k() * 7;
          x.lineCap = 'round';
          x.lineJoin = 'round';
          x.beginPath();
          x.moveTo(u, y);
          for (let s = 0; s < 5; s++) {
            u += (k() - 0.5) * 44;
            y += 22 + k() * 34;
            x.lineTo(u, y);
          }
          x.stroke();
        }
        x.restore();
      });
      HO.forEach(([c, w, h, kd], i) => {
        const f = HH - 262,
          L = c - w / 2,
          k = rng(i + 70),
          j = () => (k() - 0.5) * 7,
          R = (a, b, p, q, v) => {
            x.fillStyle = gr(v);
            pp(x, [
              [a + j(), b + j()],
              [p + j(), b + j()],
              [p + j(), q + j()],
              [a + j(), q + j()],
            ]);
            x.fill();
          };
        R(L - 30, f - h - 26, L + w + 30, f + 8, 96);
        R(L, f - h, L + w, f + 8, 64);
        R(L - 8, f - h + 18, L + w + 8, f - h + 44, 104);
        if (kd) R(L + 6, f - h * 0.72, L + w - 6, f - h * 0.72 + 18, 92);
        for (const u of kd === 2 ? [0.04, 0.3, 0.62, 0.88] : [0.05, 0.84]) R(L + w * u, f - h * 0.7, L + w * (u + 0.09), f + 6, 98);
        const dw = w * (kd === 2 ? 0.2 : 0.3),
          dh = h * (kd === 2 ? 0.46 : 0.5);
        R(c - dw / 2 - 13, f - dh - 15, c + dw / 2 + 13, f + 6, 88);
        R(c - dw / 2, f - dh, c + dw / 2, f + 8, 4);
        if (kd === 2) for (const u of [-0.37, 0.37]) R(c + w * u - 15, f - h * 0.58, c + w * u + 15, f - h * 0.5, 20);
      });
    };
    const cp = (x) => {
      x.fillStyle = '#c98a5c';
      x.fillRect(0, 0, WW, HH);
      mask.forEach(([P, q], i) => {
        const g = x.createLinearGradient(0, HH - 900, 0, HH - 200);
        g.addColorStop(0, mix('#e0a878', '#d08a62', q));
        g.addColorStop(0.6, mix('#cc8258', '#bd7350', q));
        g.addColorStop(1, '#a8654a');
        pp(x, P);
        x.fillStyle = g;
        x.fill();
      });
      HO.forEach(([c, w, h, kd]) => {
        const f = HH - 262,
          dw = w * (kd === 2 ? 0.2 : 0.3),
          dh = h * (kd === 2 ? 0.46 : 0.5);
        x.fillStyle = '#2a1a1e';
        x.fillRect(c - dw / 2, f - dh, dw, dh + 8);
        if (kd === 2) for (const u of [-0.37, 0.37]) x.fillRect(c + w * u - 15, f - h * 0.58, 30, h * 0.08);
      });
    };
    const wall = slab(
      WW,
      HH,
      hp,
      cp,
      (x) => mask.forEach(([P]) => P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])))),
      { seed: 4, z: 0.17, drop: 1.2 },
    );
    const FW = Math.ceil(1080 + end * 0.22 + 60),
      fr = ridge(-60, FW + 60, 560, 250, 9, 46),
      far = slab(
        FW,
        HH,
        (x) => {
          pp(x, [...fr, [FW + 60, HH], [-60, HH]]);
          x.fillStyle = gr(70);
          x.fill();
          const k = rng(6);
          for (let i = 0; i < fr.length - 1; i++) {
            const [a, b] = fr[i],
              [c, d] = fr[i + 1],
              h = (700 - b) * (0.4 + k() * 0.6);
            x.fillStyle = gr(d > b ? 48 : 104);
            pp(x, [
              [a, b],
              [c, d],
              [(a + c) / 2 + h * 0.22, b + h],
            ]);
            x.fill();
          }
        },
        (x) => {
          const g = x.createLinearGradient(0, 300, 0, 760);
          g.addColorStop(0, '#8a7f8e');
          g.addColorStop(1, '#c39a84');
          x.fillStyle = g;
          x.fillRect(0, 0, FW, HH);
        },
        (x) => {
          [...fr, [FW + 60, HH], [-60, HH]].forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
        },
        { seed: 8, soft: 4, z: 0.1 },
      );
    const sk = (C, sd) =>
      slab(
        W,
        H,
        (x) => {
          x.fillStyle = gr(110);
          x.fillRect(0, 0, W, H);
          const k = rng(sd);
          for (let i = 0; i < 34; i++) {
            const a = k() * W,
              b = k() * 1200,
              w = 120 + k() * 260;
            x.fillStyle = `rgba(${k() < 0.5 ? '0,0,0' : '255,255,255'},.05)`;
            pp(
              x,
              spl([
                [a - w, b],
                [a - w * 0.3, b - 22 - k() * 20],
                [a + w * 0.6, b - 16],
                [a + w, b + 6],
                [a + w * 0.2, b + 24 + k() * 14],
                [a - w * 0.6, b + 16],
              ]),
            );
            x.fill();
          }
        },
        (x) => {
          const g = x.createLinearGradient(0, 0, 0, 1250);
          C.forEach((c, i) => g.addColorStop(i / (C.length - 1), c));
          x.fillStyle = g;
          x.fillRect(0, 0, W, H);
        },
        null,
        { seed: sd, soft: 4, da: 0.6, z: 0.12 },
      );
    const S1 = sk(['#34475c', '#3f5368', '#66707c', '#b08d7c'], 12),
      S2 = sk(['#3f6078', '#5d8296', '#a9b3a8', '#f0cf9a'], 12);
    const GW = Math.ceil(1080 + end * 1.12 + 80),
      GH = 420,
      gp = [];
    {
      const k = rng(3);
      for (let x = -60; x <= GW + 80; x += 90) gp.push([x, 46 + (k() - 0.5) * 20]);
    }
    const gnd = slab(
      GW,
      GH,
      (x) => {
        const g = x.createLinearGradient(0, 0, 0, GH);
        g.addColorStop(0, gr(90));
        g.addColorStop(1, gr(150));
        x.fillStyle = g;
        x.fillRect(0, 0, GW, GH);
        const k = rng(8);
        for (let i = 0; i < GW / 16; i++) {
          const a = k() * GW,
            b = 60 + k() * 350,
            s = 0.4 + b / 300,
            w = (40 + k() * 120) * s;
          x.fillStyle = `rgba(${k() < 0.5 ? '0,0,0' : '255,255,255'},.07)`;
          pp(
            x,
            spl([
              [a - w, b],
              [a, b - 10 * s],
              [a + w, b + 2],
              [a, b + 9 * s],
            ]),
          );
          x.fill();
        }
        for (let i = 0; i < GW / 60; i++) {
          const a = k() * GW,
            b = 70 + k() * 330,
            s = (0.3 + b / 330) * (0.5 + k()),
            w = 20 * s;
          x.fillStyle = gr(190 + k() * 40);
          pp(
            x,
            spl([
              [a - w, b + 5 * s],
              [a - w * 0.6, b - 10 * s],
              [a + w * 0.2, b - 14 * s],
              [a + w, b - 2 * s],
              [a + w * 0.7, b + 8 * s],
              [a - w * 0.3, b + 10 * s],
            ]),
          );
          x.fill();
        }
      },
      (x) => {
        const g = x.createLinearGradient(0, 0, 0, GH);
        g.addColorStop(0, '#c98f66');
        g.addColorStop(0.5, '#b0714f');
        g.addColorStop(1, '#7d4b40');
        x.fillStyle = g;
        x.fillRect(0, 0, GW, GH);
      },
      (x) => {
        [...gp, [GW + 80, GH + 20], [-60, GH + 20]].forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
      },
      { seed: 6, z: 0.15, drop: 3.4 },
    );
    const pr = slab(
      110,
      64,
      (x) => {
        x.fillStyle = gr(140);
        x.fillRect(0, 0, 110, 64);
        x.fillStyle = gr(88);
        for (const y of [23, 41]) {
          x.beginPath();
          x.ellipse(50, y, 29, 10.5, y < 32 ? 0.08 : -0.08, 0, TAU);
          x.fill();
        }
      },
      (x) => {
        x.fillStyle = '#ab6d4e';
        x.fillRect(0, 0, 110, 64);
      },
      (x) => x.ellipse(53, 32, 48, 28, 0, 0, TAU),
      { dab: 1e9, soft: 2, z: 0.13 },
    );
    const PR = [];
    {
      const k = rng(50);
      for (let d = -900; d < end + 260; d += 118)
        for (const l of [0, 1]) PR.push([d + l * 57 + k() * 16, 1716 + l * 62 + (k() - 0.5) * 16, 0.8 + l * 0.24]);
    }
    const BW = 520,
      bl = [1, 2, 3].map((s) => {
        const k = rng(s * 77),
          P = spl([
            [30, 330],
            [50 + k() * 40, 190],
            [150 + k() * 40, 90 + k() * 40],
            [270 + k() * 40, 60 + k() * 50],
            [400, 130 + k() * 40],
            [480, 240],
            [500, 330],
          ]);
        return slab(
          BW,
          330,
          (x) => {
            const g = x.createRadialGradient(230, 170, 20, 260, 250, 290);
            g.addColorStop(0, gr(210));
            g.addColorStop(1, gr(60));
            pp(x, P);
            x.fillStyle = g;
            x.fill();
          },
          (x) => {
            x.fillStyle = ['#7d4c42', '#8a5546', '#70443f'][s - 1];
            x.fillRect(0, 0, BW, 330);
          },
          (x) => P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))),
          { seed: s, soft: 5, z: 0.12 },
        );
      });
    const NB = [
      [-130, 0],
      [stop * 1.7 + 1500, 2],
      [stop * 1.7 + 2500, 0],
      [stop * 1.7 + 3400, 1],
      [stop * 1.7 + 4600, 2],
    ];
    return (c, t) => {
      const d = dist(t),
        open = ease((d - (OPEN + stop - wallL - 500 + 0)) / 900),
        ho = ease((t - pg(2) - 0.6) / 6) * (1 - ease((t - pg(5) - 0.6) / 2.4)),
        dim = ease((t - pg(4) + 0.4) / 2.6) * (1 - ease((t - pg(5) - 1) / 2.4));
      c.drawImage(S1, 0, 0);
      if (open > 0) {
        const a = c.globalAlpha;
        c.globalAlpha = a * open;
        c.drawImage(S2, 0, 0);
        c.globalAlpha = a;
      }
      c.save();
      c.translate(540, 1500);
      c.scale(1 + 0.09 * ho, 1 + 0.09 * ho);
      c.translate(-540, -1500);
      c.drawImage(far, -(FW - 1080 - d * 0.22) | 0, Y0 + 30);
      const x = X(d);
      c.drawImage(wall, -x, Y0);
      c.drawImage(gnd, -(GW - 1080 - 40 - d * 1.12), 1530);
      for (const [p, y, s] of PR) {
        if (p > d * 1.12 - 10) continue;
        const u = 1080 - 560 + (d * 1.12 - p);
        if (u < -120 || u > 1200) continue;
        c.save();
        c.translate(u, y);
        c.scale(-s, s);
        c.drawImage(pr, -55, -32);
        c.restore();
      }
      if (dim > 0) {
        const g = c.createLinearGradient(0, Y0 - 300, 0, H);
        g.addColorStop(0, 'rgba(24,28,46,0)');
        g.addColorStop(0.3, `rgba(24,28,46,${0.34 * dim})`);
        g.addColorStop(1, `rgba(20,18,34,${0.58 * dim})`);
        c.fillStyle = g;
        c.fillRect(-200, Y0 - 300, W + 400, H);
      }
      for (const [p, k] of NB) {
        const u = -560 + (d * 1.7 - p) + 0;
        if (u > -600 && u < 1200) c.drawImage(bl[k], u, 1650);
      }
      c.restore();
    };
  },
};
