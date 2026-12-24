const STORY = {
  title: ['خير من خادم'],
  sub: 'صحيح البخاري ٣٧٠٥',
  ref: 'صحيح البخاري ٣٧٠٥',
  isnad: 1,
  hold: 2,
  beat: 6,
  fps: 30,
  shade: '6,7,10',
  veil: [6, 7, 10],
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: {},
  shots: [
    ['mill', 0],
    ['path', 2],
    ['night', 4],
  ].map(([n, page]) => ({ n, shade: 0, ...(page && { from: [page, -0.4], fade: 0.6 }) })),
};
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const LAYERS = {
  mill: once(() => ({
    ...Object.fromEntries(Object.entries({ room, upper, face, sheen, eye, peg }).map(([name, paint]) => [name, manhwa.piece(paint)])),
    edges: manhwa.piece(() => manhwa.tornEdges()),
  })),
  path: once(() => ({ path: manhwa.piece(path), cloth: manhwa.piece(cloth), edges: manhwa.piece(() => manhwa.tornEdges()) })),
  night: () => LAYERS.mill(),
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.tasbih);
