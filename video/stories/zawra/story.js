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
  shots: [{ n: 'vessel', shade: 0 }],
};
const { MOUTH } = LIVE.zawra;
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
const LAYERS = {
  vessel() {
    const sky = marbled(W, 1400, ['#174a66', '#1f5c76', '#123c58', '#2d7086', '#1a5270'], 5, { n: 46, size: 170, squash: 0.62 }),
      wall = marbled(W, 420, ['#b9835a', '#c99669', '#a87350', '#d8ab7c', '#9b6748'], 9, { n: 70, size: 80, squash: 0.5 }),
      floor = marbled(W, 820, ['#d9b380', '#e6c594', '#c99c6a', '#f0d6a8', '#bd8c5c'], 12, { n: 110, size: 86, squash: 0.45 }),
      clay = marbled(560, 460, ['#8f4630', '#a95a3c', '#7a3828', '#c67a52', '#e3a878', '#6a2f24'], 21, { n: 64, size: 62, swirl: 0.8 });
    const room = cv(W, H);
    room.drawImage(sky, 0, 0);
    room.drawImage(wall, 0, 1130);
    room.fillStyle = 'rgba(20,24,40,.28)';
    room.fillRect(0, 1360, W, 30);
    room.drawImage(floor, 0, 1370);
    const x = cv(560, 480);
    x.translate(280, 30);
    x.fillStyle = 'rgba(16,14,30,.3)';
    x.beginPath();
    x.ellipse(24, 398, 190, 26, 0, 0, TAU);
    x.fill();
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
    return { room: placed(room.c), jar: placed(x.c, MOUTH[0] - 280, MOUTH[1] - 30) };
  },
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.zawra);
