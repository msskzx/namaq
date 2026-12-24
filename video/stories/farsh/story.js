const page = (d, s = 96, o = {}) => ({ d, s, f: 'Hf', ...o });
const PALE = { ink: '#fff8e6', au: '#ffe9bb' };
const DARK = { ink: '#1f2440', au: '#7a3416' };
const STORY = {
  title: ['والأرض فرشناها'],
  sub: 'سورة الذاريات، الآيات ٤٧ إلى ٤٩',
  ref: 'سورة الذاريات، الآيات ٤٧ إلى ٤٩',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة',
  hold: 3.6,
  fps: 15,
  flat: 1,
  shade: '16,20,48',
  colors: { ink: PALE.ink, gold: PALE.au },
  pages: { 0: page(12, 96), 1: page(12, 96, DARK), 2: page(15, 88) },
  shots: [
    { n: 'sky' },
    { n: 'plain', from: [1, -0.9], fade: 2 },
    { n: 'pairs', from: [2, -0.8], fade: 1.8 },
  ],
};
const band = (x, y, colour) => shape(x, [...Array.from({ length: 58 }, (_, i) => [-20 + i * 20, y(-20 + i * 20)]), [W + 40, H + 20], [-40, H + 20]], colour);
const wave = (base, tall, k, seed) => (a) => base - tall * (0.5 + 0.36 * Math.sin(a * k + seed) + 0.16 * Math.sin(a * k * 2.4 + seed * 1.7));
const cloudOf = (w, C, seed) =>
  dotted(w, w * 0.4, w / 2, w * 0.28, (x) => {
    const r = rng(seed);
    for (let i = 0; i < 11; i++) {
      const u = (i / 10 - 0.5) * 2,
        s = w * (0.07 + 0.1 * (1 - u * u)) * (0.8 + r() * 0.4);
      x.fillStyle = wash(x, -w * 0.2, w * 0.06, C);
      x.beginPath();
      x.ellipse(u * w * 0.38, -s * 0.5 + (r() - 0.5) * 10, s * 1.35, s * 0.72, 0, 0, TAU);
      x.fill();
    }
  }, { seed, split: 16, bed: 0.96 });
const SCENES = {
  sky() {
    const LOW = 1500,
      NIGHT = dotted(W, H, 0, 0, (x) => {
        x.fillStyle = wash(x, 0, LOW + 40, ['#0e1636', '#152350', '#23356e', '#3b4f8c', '#6a6ea0', '#c08e8c', '#e8ae7e']);
        x.fillRect(0, 0, W, H);
        x.save();
        x.translate(560, 1080);
        x.rotate(-0.42);
        x.scale(1, 0.2);
        lamp(x, 0, 0, 780, '#9fb2e2', 0.62);
        lamp(x, -120, 30, 520, '#e6cfe0', 0.42);
        x.restore();
      }),
      LANDS = dotted(W, H, 0, 0, (x) => {
        band(x, wave(LOW, 110, 0.0062, 1), '#4a4a7c');
        band(x, wave(LOW + 80, 90, 0.005, 3), '#353a68');
        band(x, wave(LOW + 190, 70, 0.0042, 5.2), '#232a50');
      }, { seed: 5 }),
      GLOW = [0, 1, 2].map((k) => {
        const x = cv(W, H),
          r = rng(31 + k);
        for (let i = 0; i < 95; i++) {
          const near = i % 2,
            u = r(),
            a = near ? u * W : r() * W,
            b = near ? 1080 - (a - 560) * 0.45 + (r() - 0.5) * 210 : 690 + r() * 700;
          if (b < (a > 470 ? 830 : 700) || b > 1400) continue;
          const s = 2 + r() * r() * 7;
          if (s > 5) lamp(x, a, b, s * 5, '#fff0cc', 0.5);
          x.fillStyle = ['#fff6dc', '#ffe0a6', '#d5e2ff', '#ffd2c2'][(r() * 4) | 0];
          x.beginPath();
          x.arc(a, b, s, 0, TAU);
          x.fill();
        }
        return x.c;
      });
    return (x, t, _, clock) => {
      put(x, NIGHT, 0, 0);
      GLOW.forEach((c, i) => {
        x.globalAlpha = 0.62 + 0.38 * Math.sin(clock * (0.7 + i * 0.16) + i * 2.1);
        x.drawImage(c, 0, 0);
      });
      x.globalAlpha = 1;
      put(x, LANDS, 0, 0);
    };
  },
  plain() {
    const LOW = 1080,
      mid = (u) => 640 - 330 * Math.sin(u * 3.1) * (1 - u * 0.55) - 160 * u,
      wide = (u) => 6 + 30 * u + 205 * u * u,
      run = (u) => lerp(LOW + 66, H + 30, Math.pow(u, 1.25)),
      SKY = dotted(W, LOW + 60, 0, 0, (x) => {
        x.fillStyle = wash(x, 0, LOW, ['#a8cbe6', '#bcd9ea', '#d6e6e4', '#f3e7c6', '#fbdcae']);
        x.fillRect(0, 0, W, LOW + 60);
      }, { split: 15, bed: 0.97 }),
      LAND = dotted(W, H, 0, 0, (x) => {
        band(x, wave(LOW + 26, 84, 0.0052, 2), '#a7a9c4');
        band(x, wave(LOW + 40, 40, 0.0075, 4), '#9db08e');
        const F = ['#dcb95c', '#8fae58', '#c8a04a', '#6f9a56', '#e3c873', '#a5b963', '#b98a4a', '#7fa765'],
          r = rng(9);
        for (let j = 0; j < 8; j++) {
          const a = lerp(LOW + 40, H + 30, Math.pow(j / 8, 1.7)),
            b = lerp(LOW + 40, H + 30, Math.pow((j + 1) / 8, 1.7));
          for (let i = -4; i < 5; i++) {
            const s = lerp(150, 560, Math.pow(j / 8, 1.2)),
              z = lerp(150, 560, Math.pow((j + 1) / 8, 1.2)),
              o = (j % 2) * 0.4;
            shape(x, [[600 + (i + o) * s, a - 3], [600 + (i + 1 + o) * s, a - 3], [600 + (i + 1 + o) * z, b + 3], [600 + (i + o) * z, b + 3]], F[(r() * F.length) | 0]);
          }
        }
        const S = (k, e) => Array.from({ length: 40 }, (_, i) => [mid(i / 39) + e * (wide(i / 39) * k + (k > 1 ? 9 : 0)), run(i / 39)]);
        shape(x, [...S(1.28, -1), ...S(1.28, 1).reverse()], '#4f7f4a');
        shape(x, [...S(1, -1), ...S(1, 1).reverse()], '#4f9bbd');
        for (let i = 0; i < 26; i++) {
          const u = 0.1 + r() * 0.75,
            e = r() < 0.5 ? -1 : 1,
            a = mid(u) + e * (wide(u) * 1.3 + 26 + r() * 330 * (0.3 + u)),
            b = run(u),
            s = 9 + 46 * u;
          x.fillStyle = '#50487a';
          x.beginPath();
          x.ellipse(a + s * 0.5, b + 2, s * 1.2, s * 0.24, 0, 0, TAU);
          x.fill();
          x.fillStyle = '#5a4636';
          x.fillRect(a - s * 0.09, b - s * 0.7, s * 0.18, s * 0.7);
          x.fillStyle = ['#3f7446', '#5a8b45', '#7c9a3f'][i % 3];
          x.beginPath();
          x.ellipse(a, b - s * 1.15, s * 0.72, s * 0.82, 0, 0, TAU);
          x.fill();
          x.fillStyle = '#c3c45c';
          x.beginPath();
          x.ellipse(a - s * 0.24, b - s * 1.4, s * 0.3, s * 0.32, 0, 0, TAU);
          x.fill();
        }
      }, { size: 8 }),
      GLINT = dotted(90, 26, 45, 13, (x) => {
        x.fillStyle = '#e4f2ee';
        x.beginPath();
        x.ellipse(0, 0, 42, 8, 0, 0, TAU);
        x.fill();
      }, { split: 8, bed: 1, size: 7 }),
      CLOUDS = [cloudOf(430, ['#ffffff', '#f3e2dc', '#c5c3dc'], 3), cloudOf(320, ['#ffffff', '#f6e6d6', '#cfcbe0'], 7)],
      SHADE = (() => {
        const x = cv(900, 200);
        x.scale(1, 0.2);
        lamp(x, 450, 500, 440, '#2c2f66', 0.34);
        return x.c;
      })(),
      r = rng(12),
      G = Array.from({ length: 26 }, () => [r(), (r() - 0.5) * 1.2]);
    return (x, t, _, clock) => {
      put(x, SKY, 0, 0);
      put(x, CLOUDS[1], 250 + clock * 5, 955, { s: 0.8 });
      put(x, CLOUDS[0], 700 + clock * 7, 890);
      put(x, LAND, 0, 0);
      x.drawImage(SHADE, -400 + clock * 26, 1240);
      x.drawImage(SHADE, 200 + clock * 38, 1560, 1200, 260);
      for (const [a, e] of G) {
        const u = (a + clock * 0.022) % 1;
        put(x, GLINT, mid(u) + e * wide(u) * 0.6, run(u), { alpha: 0.85 * Math.sin(u * Math.PI), s: 0.16 + u * 1.1 });
      }
    };
  },
  pairs() {
    const LEDGE = 1430,
      SKY = dotted(W, LEDGE + 60, 0, 0, (x) => {
        x.fillStyle = wash(x, 0, LEDGE, ['#1c2450', '#232b5c', '#2b3168', '#3a3872', '#8a5a80', '#f2b46c']);
        x.fillRect(0, 0, W, LEDGE + 60);
        lamp(x, 880, 1260, 440, '#ffc56a', 0.72);
        lamp(x, 60, 1000, 640, '#1c2758', 0.7);
      }),
      SUN = dotted(240, 240, 120, 120, (x) => {
        x.fillStyle = '#ffd768';
        x.beginPath();
        x.arc(0, 0, 92, 0, TAU);
        x.fill();
      }, { split: 30, bed: 1 }),
      MOON = dotted(200, 200, 100, 100, (x) => {
        x.fillStyle = '#f4efdc';
        x.beginPath();
        x.arc(0, 0, 74, 0, TAU);
        x.fill();
        x.globalCompositeOperation = 'destination-out';
        x.beginPath();
        x.arc(-34, -8, 68, 0, TAU);
        x.fill();
      }, { split: 14, bed: 1, size: 6 }),
      FAR = dotted(W, H, 0, 0, (x) => {
        band(x, wave(1330, 90, 0.005, 0.4), '#6a4f86');
        band(x, wave(1390, 70, 0.0068, 2.2), '#4b3f74');
      }, { seed: 6 }),
      TABLE = dotted(W, H - LEDGE + 20, 0, 20 - LEDGE, (x) => {
        x.fillStyle = wash(x, LEDGE, H, ['#e0a878', '#c98a68', '#9a6464', '#6b4a62']);
        x.fillRect(0, LEDGE, W, H);
        x.fillStyle = '#f0c493';
        x.fillRect(0, LEDGE, W, 16);
        for (const [a, c] of [[300, '#54406a'], [800, '#54406a']]) {
          x.fillStyle = c;
          x.beginPath();
          x.ellipse(a - 40, 1748, 236, 34, 0, 0, TAU);
          x.fill();
        }
      }, { size: 8 }),
      bowl = (C, fruit) =>
        dotted(520, 480, 260, 380, (x) => {
          x.fillStyle = C[2];
          x.beginPath();
          x.ellipse(0, -160, 206, 44, 0, 0, TAU);
          x.fill();
          fruit(x);
          x.fillStyle = wash(x, -160, 0, C);
          x.beginPath();
          x.moveTo(-210, -160);
          x.bezierCurveTo(-190, -40, -110, 0, -64, 4);
          x.lineTo(64, 4);
          x.bezierCurveTo(110, 0, 190, -40, 210, -160);
          x.bezierCurveTo(140, -108, -140, -108, -210, -160);
          x.fill();
          x.fillStyle = C[0];
          for (let i = -4; i <= 4; i++) {
            x.beginPath();
            x.arc(i * 38, -84 + Math.abs(i) * -4, 8, 0, TAU);
            x.fill();
          }
          x.fillStyle = C[2];
          x.fillRect(-62, 0, 124, 16);
        }, { size: 6, split: 20, bed: 0.95 }),
      DATES = bowl(['#e8dcc0', '#5f8fae', '#34557f'], (x) => {
        const r = rng(3);
        for (const [a, b] of [[-136, -172], [-70, -180], [0, -182], [70, -180], [134, -172], [-104, -214], [-34, -224], [36, -224], [102, -214], [-66, -258], [4, -268], [70, -256], [4, -304]]) {
          x.save();
          x.translate(a, b);
          x.rotate((r() - 0.5) * 1.4);
          x.fillStyle = ['#7a3a1e', '#94491f', '#6a2f1e'][(r() * 3) | 0];
          x.beginPath();
          x.ellipse(0, 0, 49, 28, 0, 0, TAU);
          x.fill();
          x.fillStyle = '#d98f4e';
          x.beginPath();
          x.ellipse(-10, -11, 23, 7, -0.1, 0, TAU);
          x.fill();
          x.restore();
        }
      }),
      LEMONS = bowl(['#f3dcb4', '#c8704a', '#8a3f3a'], (x) => {
        for (const [a, b, q] of [[-116, -186, 0.3], [0, -192, -0.2], [118, -186, 0.5], [-58, -256, -0.4], [62, -256, 0.2], [2, -318, -0.1]]) {
          x.save();
          x.translate(a, b);
          x.rotate(q);
          x.fillStyle = '#d9a92c';
          x.beginPath();
          x.ellipse(0, 0, 70, 51, 0, 0, TAU);
          x.moveTo(60, -20);
          x.quadraticCurveTo(82, -8, 90, 0);
          x.quadraticCurveTo(82, 8, 60, 20);
          x.fill();
          x.fillStyle = '#f7dc54';
          x.beginPath();
          x.ellipse(-8, -10, 53, 35, 0, 0, TAU);
          x.fill();
          x.fillStyle = '#fff3a4';
          x.beginPath();
          x.ellipse(-22, -21, 21, 10, -0.2, 0, TAU);
          x.fill();
          x.restore();
        }
        x.fillStyle = '#4f8a48';
        for (const q of [-0.7, 0.4]) {
          x.save();
          x.translate(4, -362);
          x.rotate(q);
          x.beginPath();
          x.ellipse(q < 0 ? -34 : 34, 0, 40, 15, 0, 0, TAU);
          x.fill();
          x.restore();
        }
      }),
      HALO = (() => {
        const x = cv(600, 600);
        lamp(x, 300, 300, 300, '#f6eed6', 0.34);
        return x.c;
      })(),
      r = rng(4),
      STARS = Array.from({ length: 34 }, () => [r() * 620, 860 + r() * 330, 2 + r() * 3.4, r()]).filter(([a, b]) => Math.hypot(a - 190, b - 1050) > 110);
    return (x, t, d, clock) => {
      const u = ease(t / (d + 2));
      put(x, SKY, 0, 0);
      STARS.forEach(([a, b, s, q], i) => {
        x.globalAlpha = (0.3 + 0.6 * u) * (0.7 + 0.3 * Math.sin(clock * 0.9 + i)) * (1 - a / 900);
        x.fillStyle = '#fff4d8';
        x.beginPath();
        x.arc(a, b, s, 0, TAU);
        x.fill();
      });
      x.globalAlpha = 0.5 + 0.5 * u;
      x.drawImage(HALO, 190 - 300, 1050 - 300);
      x.globalAlpha = 1;
      put(x, MOON, 190, 1050, { alpha: 0.6 + 0.4 * u, turn: 0.35 });
      put(x, SUN, 880, 1130 + u * 130);
      put(x, FAR, 0, 0);
      put(x, TABLE, 0, 0);
      put(x, DATES, 300, 1740);
      put(x, LEMONS, 790, 1740);
    };
  },
};
