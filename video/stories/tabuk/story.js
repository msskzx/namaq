const blown = (count, strength) => {
  const random = rng(207),
    streaks = Array.from({ length: count }, () => ({ x: random(), y: random(), long: 90 + random() * 330, fast: 900 + random() * 900, wide: 1 + random() * 2.6, a: strength * (0.35 + random() * 0.65), colour: ['#ecd6a0', '#ad8a4c', '#0a0907'][Math.floor(random() * 3)] }));
  return (x, t) => {
    const top = manhwa.TOP;
    x.save();
    x.beginPath();
    for (const [a, b] of [[0, top + 95], [W, top + 175], [W, top + 1155], [0, top + 1235]]) x.lineTo(a, b);
    x.clip();
    x.lineCap = 'round';
    for (const { x: from, y, long, fast, wide, a, colour } of streaks) {
      const at = ((from * 1700 + t * fast) % 1700) - 420,
        down = top + y * 1250 + at * 0.13 - 80;
      x.globalAlpha = a;
      x.strokeStyle = colour;
      x.lineWidth = wide;
      x.beginPath();
      x.moveTo(at, down);
      x.quadraticCurveTo(at + long / 2, down + long * 0.065 - 6, at + long, down + long * 0.13);
      x.stroke();
    }
    x.restore();
  };
};
const STORY = {
  title: ['ريح تبوك'],
  sub: 'صحيح البخاري ١٤٨١',
  ref: 'صحيح البخاري ١٤٨١',
  isnad: 1,
  hold: 2,
  film: {
    cover: 1.5,
    hold: 1,
    fps: 30,
    push: 0.05,
    explains: ['وَادِيَ الْقُرَى', 'اخْرُصُوا', 'أَوْسُقٍ', 'فَلْيَعْقِلْهُ', 'بِجَبَلِ طَيِّئٍ', 'أَيْلَةَ', 'بُرْدًا', 'بِبَحْرِهِمْ', 'طَابَةُ', 'دُورِ الْأَنْصَارِ'],
    meaningsFrom: 'المعاني من «فتح الباري» و«الكوكب الوهاج»',
    over: { storm: blown(110, 0.8), mountains: blown(26, 0.35) },
  },
  beat: 6,
  fps: 12,
  shade: '6,7,10',
  veil: [6, 7, 10],
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: { 0: { chain: 18 } },
  shots: [
    ['road', 0],
    ['garden', 1],
    ['dates', 2],
    ['camp', 3],
    ['rope', 4],
    ['storm', 5],
    ['mountains', 6],
    ['burd', 7],
    ['sea', 8],
    ['harvest', 9],
    ['town', 11],
    ['uhud', 12],
    ['homes', 13],
  ].map(([n, page]) => ({ n, shade: 0, ...(page && { from: [page, -0.4], fade: 0.6 }) })),
};
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const drawn = (paint) => once(() => ({ still: { ...manhwa.panel(paint), scale: 0.85 } }));
const LAYERS = Object.fromEntries(Object.entries({ road, garden, dates, camp, rope, storm, mountains, burd, sea, harvest, town, uhud, homes }).map(([name, paint]) => [name, drawn(paint)]));
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.tabuk);
