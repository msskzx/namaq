const STORY = {
  title: ['سلمة يوم ذي قرد'],
  sub: 'صحيح مسلم ١٨٠٧',
  ref: 'صحيح مسلم ١٨٠٧',
  isnad: 2,
  hold: 2,
  beat: 6,
  fps: 12,
  shade: '6,7,10',
  veil: [6, 7, 10],
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: {},
  shots: [
    ['pasture', 0],
    ['empty', 3],
    ['hill', 5],
    ['tree', 6],
    ['gorge', 9],
    ['cairns', 11],
    ['horn', 13],
    ['grove', 17],
    ['spear', 20],
    ['water', 23],
    ['pass', 26],
    ['skins', 29],
    ['night', 30],
    ['morning', 35],
  ].map(([n, page]) => ({ n, shade: 0, ...(page && { from: [page, -0.4], fade: 0.6 }) })),
};
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const drawn = (paint) => once(() => ({ still: { ...manhwa.panel(paint), scale: 0.85 } }));
const LAYERS = Object.fromEntries(Object.entries({ pasture, empty, hill, tree, gorge, cairns, horn, grove, spear, water, pass, skins, night, morning }).map(([name, paint]) => [name, drawn(paint)]));
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.qarad);
