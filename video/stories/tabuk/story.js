const STORY = {
  title: ['ريح تبوك'],
  sub: 'صحيح البخاري ١٤٨١',
  ref: 'صحيح البخاري ١٤٨١',
  isnad: 1,
  hold: 2,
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
