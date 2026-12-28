const STORY = {
  title: ['حصن أبي رافع'],
  sub: 'صحيح البخاري ٤٠٣٩',
  ref: 'صحيح البخاري ٤٠٣٩',
  isnad: 1,
  hold: 2,
  beat: 6,
  fps: 12,
  shade: '6,7,10',
  veil: [6, 7, 10],
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: { 0: { chain: 17 } },
  shots: [
    ['afar', 0],
    ['beneath', 1],
    ['waiting', 2],
    ['keeper', 3],
    ['hiding', 4],
    ['keys', 5],
    ['upper', 6],
    ['doors', 7],
    ['room', 8],
    ['dark', 9],
    ['corridor', 10],
    ['ajar', 11],
    ['stairs', 12],
    ['inside', 13],
    ['wall', 14],
    ['road', 15],
  ].map(([n, page]) => ({ n, shade: 0, ...(page && { from: [page, -0.4], fade: 0.6 }) })),
};
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const drawn = (paint) => once(() => ({ still: { ...manhwa.panel(paint), scale: 0.85 } }));
const LAYERS = Object.fromEntries(Object.entries({ afar, beneath, waiting, keeper, hiding, keys, upper, doors, room, dark, corridor, ajar, stairs, inside, wall, road }).map(([name, paint]) => [name, drawn(paint)]));
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.castle);
