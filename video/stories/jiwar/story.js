TEXT[TEXT.length - 1] += ' …»';
const STORY = {
  title: ['أبو بكر وابن الدغنة'],
  sub: 'صحيح البخاري ٣٩٠٥',
  ref: 'صحيح البخاري ٣٩٠٥',
  isnad: 1,
  hold: 2,
  beat: 6,
  fps: 12,
  shade: '6,7,10',
  veil: [6, 7, 10],
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: {},
  shots: [
    ['lane', 0],
    ['road', 2],
    ['hearth', 4],
    ['makkah', 5],
    ['room', 7],
    ['court', 10],
    ['council', 12],
    ['knot', 16],
    ['sky', 18],
  ].map(([n, page]) => ({ n, shade: 0, ...(page && { from: [page, -0.4], fade: 0.6 }) })),
};
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const drawn = (paint) => once(() => ({ still: { ...manhwa.panel(paint), scale: 0.85 } }));
const LAYERS = {
  lane: drawn(lane),
  road: drawn(road),
  hearth: drawn(hearth),
  makkah: drawn(makkah),
  room: drawn(room),
  court: drawn(court),
  council: drawn(council),
  knot: drawn(knot),
  sky: drawn(sky),
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.jiwar);
