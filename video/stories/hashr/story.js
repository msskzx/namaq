const STORY = {
  title: ['على جبل'],
  sub: 'سورة الحشر، الآية ٢١',
  ref: 'سورة الحشر، الآية ٢١',
  meaningsFrom: 'المعنى من «المفردات في غريب القرآن» للراغب',
  hold: 1.6,
  fps: 15,
  veil: 0,
  shade: '16,42,52',
  colors: { ink: '#fff3da', gold: '#f6cf8e' },
  pages: { 0: { d: 14, s: 74, f: 'Hf' }, 1: { d: 9, s: 74, f: 'Hf' } },
  shots: [
    { n: 'near', shade: 0 },
    { n: 'far', from: [1, -0.6], fade: 1.8, shade: 0 },
  ],
};
const { BASE, RIDGE, CREST, SPLITS } = LIVE.hashr;
const ROCK = ['#2b2a3a', '#4b3a44', '#8a5145', '#c47a52', '#e9b277'];
const LANDS = ['#b5764f', '#7d4b42', '#3a2f3c'];
const painted = (paint) => {
  const x = cv(W, H);
  paint(x);
  return placed(x.c);
};
const sky = () =>
  painted((x) => {
    flatSky(x, [[0, '#143642'], [0.45, '#235c66'], [0.72, '#5b8c84'], [0.9, '#c3c29a'], [1, '#e2cf9f']], 1660);
    flatRange(x, 1430, 170, 5, '#6d9a8e');
    flatRange(x, 1510, 150, 15, '#4d7d76');
  });
const wholeRock = () => painted((x) => flatRock(x, RIDGE, CREST, BASE, ROCK, 17));
const LAYERS = {
  near() {
    const whole = wholeRock(),
      edges = [
        [[-200, 600], [-200, 1700]],
        ...SPLITS.map((split) => [[split[0][0], 600], ...split]),
        [[1300, 600], [1300, 1700]],
      ],
      pieces = edges.slice(1).map((edge, i) =>
        painted((x) => {
          poly(x, [...edges[i], ...[...edge].reverse()]);
          x.clip();
          x.drawImage(whole.c, 0, 0);
        }),
      );
    return {
      sky: sky(),
      depth: painted((x) => poly(x, [...CREST.map(([a, b]) => [a, b + 26]), [1150, BASE], [-70, BASE]], '#15202c')),
      ...Object.fromEntries(pieces.map((piece, i) => [`piece${i}`, piece])),
      ground: painted((x) => LANDS.forEach((colour, i) => flatLand(x, 1604 + i * 104, 13 + i * 4, i + 2, colour))),
    };
  },
  far() {
    const whole = wholeRock();
    return {
      sky: sky(),
      mountain: painted((x) => x.drawImage(whole.c, 200, 780, 680, 1209)),
      road: painted((x) => {
        LANDS.forEach((colour, i) => flatLand(x, 1590 + i * 112, 13 + i * 4, i + 5, colour));
        const sides = [-1, 1].map((side) =>
          Array.from({ length: 31 }, (_, i) => {
            const u = i / 30;
            return [540 + Math.sin(u * 5) * 90 * (1 - u * 0.4) + side * (5 + u ** 1.5 * 150), lerp(1596, H + 20, u ** 1.35)];
          }),
        );
        poly(x, [...sides[0], ...sides[1].reverse()], '#e9b277');
      }),
    };
  },
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.hashr);
