const STORY = {
  title: ['حذيفة ليلة الأحزاب'],
  sub: 'صحيح مسلم ١٧٨٨',
  ref: 'صحيح مسلم ١٧٨٨',
  isnad: 1,
  hold: 2,
  beat: 6,
  fps: 12,
  shade: '6,7,10',
  veil: [6, 7, 10],
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: { 0: { chain: 22 } },
  shots: [
    ['lamp', 0],
    ['camp', 2],
    ['trench', 3],
    ['ropes', 6],
    ['valley', 8],
    ['fire', 9],
    ['bow', 10],
    ['tents', 12],
    ['shelter', 13],
    ['dawn', 14],
  ].map(([n, page]) => ({ n, shade: 0, ...(page && { from: [page, -0.4], fade: 0.6 }) })),
};
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const drawn = (paint) => once(() => ({ still: { ...manhwa.panel(paint), scale: 0.85 } }));
const LAYERS = Object.fromEntries(Object.entries({ lamp, camp, trench, ropes, valley, fire, bow, tents, shelter, dawn }).map(([name, paint]) => [name, drawn(paint)]));
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.hudhayfah);
