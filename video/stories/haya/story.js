const STORY = {
  title: ['حياء عثمان'],
  sub: 'صحيح مسلم ٢٤٠١',
  ref: 'صحيح مسلم ٢٤٠١',
  isnad: 2,
  hold: 2,
  beat: 6,
  fps: 12,
  shade: '6,7,10',
  veil: [6, 7, 10],
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: {},
  shots: [
    ['rooms', 0],
    ['door', 3],
    ['fronds', 6],
    ['ring', 8],
  ].map(([n, page]) => ({ n, shade: 0, ...(page && { from: [page, -0.4], fade: 0.6 }) })),
};
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const drawn = (paint) => once(() => ({ still: { ...manhwa.panel(paint), scale: 0.85 } }));
const LAYERS = {
  rooms: drawn(rooms),
  door: once(() => ({ porch: manhwa.piece(porch), leaf: manhwa.piece(leaf), edges: manhwa.piece(() => manhwa.tornEdges()) })),
  fronds: drawn(fronds),
  ring: drawn(ring),
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.haya);
