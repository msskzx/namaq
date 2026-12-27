const STORY = {
  title: ['أصحاب الأخدود'],
  sub: 'صحيح مسلم ٣٠٠٥',
  ref: 'صحيح مسلم ٣٠٠٥',
  isnad: 1,
  hold: 2,
  beat: 6,
  fps: 12,
  shade: '6,7,10',
  veil: [6, 7, 10],
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: { 0: { chain: 23 } },
  shots: [
    ['hall', 0],
    ['path', 2],
    ['street', 5],
    ['house', 8],
    ['throne', 11],
    ['cell', 14],
    ['peak', 17],
    ['boat', 20],
    ['plain', 23],
    ['city', 27],
    ['ditch', 29],
    ['mouth', 30],
    ['blazing', 31],
    ['glow', 32],
  ].map(([n, page]) => ({ n, shade: 0, ...(page && { from: [page, -0.4], fade: 0.6 }) })),
};
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const drawn = (paint) => once(() => ({ still: { ...manhwa.panel(paint), scale: 0.85 } }));
const LAYERS = Object.fromEntries(Object.entries({ hall, path, street, house, throne, cell, peak, boat, plain, city, ditch, mouth, blazing, glow }).map(([name, paint]) => [name, drawn(paint)]));
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.ukhdud);
