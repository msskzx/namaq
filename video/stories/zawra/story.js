const STORY = {
  title: ['ينبع من بين أصابعه'],
  sub: 'صحيح البخاري ٣٥٧٢',
  ref: 'صحيح البخاري ٣٥٧٢',
  isnad: 1,
  hold: 2.4,
  fps: 15,
  shade: '8,26,48',
  colors: { ink: '#fff7e4', gold: '#f3d08a' },
  pages: { 3: { d: 7.5 }, 4: { d: 5 }, 5: { d: 5.5 }, 6: { d: 6 } },
  shots: [{ n: 'vessel', shade: 0.85 }],
};
const SEA = ['#0f3f63', '#1d6a8e', '#3f9aae', '#8fd0cb', '#f1f2df', '#165478', '#2c84a2', '#d9b566'];
const MOUTH = [540, 1236];
const jar = (x) => {
  const L = [
      [-150, -12],
      [-176, 18],
      [-150, 46],
      [-214, 118],
      [-246, 206],
      [-226, 300],
      [-160, 372],
      [-104, 398],
    ],
    smooth = (P, d) => {
      P.forEach(([a, b], i) => {
        if (!i) return x.lineTo(d * a, b);
        const [c, e] = P[i - 1];
        x.quadraticCurveTo(d * c, e, (d * (a + c)) / 2, (b + e) / 2);
      });
      x.lineTo(d * P.at(-1)[0], P.at(-1)[1]);
    };
  x.beginPath();
  x.moveTo(-150, -12);
  smooth(L, 1);
  smooth([...L].reverse(), -1);
  x.closePath();
};
const SCENES = {
  vessel() {
    const sky = marbled(W, 1400, ['#174a66', '#1f5c76', '#123c58', '#2d7086', '#1a5270'], 5, { n: 46, size: 170, squash: 0.62 }),
      wall = marbled(W, 420, ['#b9835a', '#c99669', '#a87350', '#d8ab7c', '#9b6748'], 9, { n: 70, size: 80, squash: 0.5 }),
      floor = marbled(W, 820, ['#d9b380', '#e6c594', '#c99c6a', '#f0d6a8', '#bd8c5c'], 12, { n: 110, size: 86, squash: 0.45 }),
      clay = marbled(560, 460, ['#8f4630', '#a95a3c', '#7a3828', '#c67a52', '#e3a878', '#6a2f24'], 21, { n: 64, size: 62, swirl: 0.8 }),
      POT = (() => {
        const x = cv(560, 460);
        x.translate(280, 30);
        x.save();
        jar(x);
        x.clip();
        x.drawImage(clay, -280, -30);
        const g = x.createLinearGradient(-250, 0, 250, 0);
        g.addColorStop(0, 'rgba(255,232,196,.34)');
        g.addColorStop(0.4, 'rgba(255,232,196,0)');
        g.addColorStop(1, 'rgba(40,12,20,.5)');
        x.fillStyle = g;
        x.fillRect(-280, -30, 560, 460);
        x.restore();
        x.fillStyle = '#5b2a22';
        x.beginPath();
        x.ellipse(0, -10, 152, 30, 0, 0, TAU);
        x.fill();
        return x.c;
      })(),
      r = rng(4),
      P = STORY.P,
      start = P[3].a + 0.5,
      drops = [];
    for (let i = 0; i < 27; i++) drops.push({ a: MOUTH[0] + (r() - 0.5) * 60, b: MOUTH[1] + 250 + (r() - 0.5) * 40, r: 86 + i * 3, at: start + i * ((P[5].a - start) / 27), slow: 2.2, colour: SEA[(i * 3) % 7] });
    const total = 300,
      from = P[4].a + 0.4,
      to = STORY.END - 2;
    for (let i = 0; i < total; i++) {
      const u = i / total;
      drops.push({ a: 20 + r() * (W - 40), b: 800 + Math.pow(r(), 0.8) * 1130, r: 10 + r() * 17, at: from + u * (to - from), slow: 1, colour: ['#f1f2df', '#8fd0cb', '#d9b566', '#f1f2df', '#3f9aae'][(r() * 5) | 0] });
    }
    drops.sort((a, b) => a.at - b.at);
    const BATH = new Bath(drops);
    return (x, t) => {
      x.drawImage(sky, 0, 0);
      x.drawImage(wall, 0, 1130);
      x.fillStyle = 'rgba(20,24,40,.28)';
      x.fillRect(0, 1360, W, 30);
      x.drawImage(floor, 0, 1370);
      const rise = ease((t - start) / 2.6);
      if (rise > 0) BATH.draw(x, t, 1);
      const away = ease((t - P[5].a + 0.6) / 3);
      if (away < 1) {
        x.save();
        x.globalAlpha = 1 - away;
        x.translate(MOUTH[0], MOUTH[1]);
        x.fillStyle = 'rgba(16,14,30,.3)';
        x.beginPath();
        x.ellipse(24, 398, 190, 26, 0, 0, TAU);
        x.fill();
        x.drawImage(POT, -280, -30);
        const full = 0.45 + 0.55 * ease((t - start + 0.4) / 2);
        x.save();
        x.beginPath();
        x.ellipse(0, -10, 146, 27, 0, 0, TAU);
        x.clip();
        x.fillStyle = '#1d6a8e';
        x.fillRect(-160, -10 + (1 - full) * 30, 320, 60);
        for (let i = 0; i < 6; i++) {
          const u = (t * 0.4 + i / 6) % 1;
          x.globalAlpha = (1 - away) * full;
          x.fillStyle = SEA[[4, 2, 3, 1, 4, 3][i]];
          x.beginPath();
          x.ellipse(0, -8 + (1 - full) * 30, 146 * (1 - u * 0.98), 27 * (1 - u * 0.98), 0, 0, TAU);
          if (rise > 0) x.fill();
        }
        x.restore();
        if (rise > 0) {
          const edge = (y) => {
              const at = [[-10, 150], [18, 178], [46, 156], [118, 216], [206, 248], [300, 230], [372, 172], [398, 150]],
                k = Math.max(1, at.findIndex(([v]) => v >= y));
              return lerp(at[k - 1][1], at[k][1], cl((y - at[k - 1][0]) / (at[k][0] - at[k - 1][0]))) + 9;
            },
            n = 17;
          for (let i = 0; i < n; i++) {
            const lip = (u) => -10 + 28 * Math.sqrt(Math.max(0, 1 - u * u)),
              l = 392 * cl(rise * 1.12 - 0.12 * Math.abs(Math.sin(i * 2.3))),
              side = (u, k) => {
                const y = lip(u) + ((l - lip(u)) * k) / 12;
                return [u * edge(y) + Math.sin(k * 0.7 - t * 2.6 + i * 1.3) * 4, y];
              };
            if (l < 24) continue;
            const u0 = -1 + (2 * i) / n,
              u1 = -1 + (2 * (i + 1.12)) / n;
            x.globalAlpha = 1 - away;
            x.fillStyle = SEA[[1, 3, 2, 4, 0, 2, 3, 1, 4, 2][(i * 7) % 10]];
            x.beginPath();
            for (let k = 0; k <= 12; k++) x.lineTo(...side(u0, k));
            for (let k = 12; k >= 0; k--) x.lineTo(...side(Math.min(1, u1), k));
            x.closePath();
            x.fill();
          }
        }
        x.restore();
        x.globalAlpha = 1;
      }
    };
  },
};
