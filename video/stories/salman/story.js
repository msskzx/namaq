const STORY = {
  title: ['رحلة سلمان إلى المدينة'],
  sub: 'سير أعلام النبلاء ١/ ٥٠٦ إلى ٥٠٩',
  ref: 'سير أعلام النبلاء ١/ ٥٠٦ إلى ٥٠٩',
  isnad: 1,
  hold: 2,
  beat: 6,
  fps: 12,
  shade: '6,7,10',
  veil: [6, 7, 10],
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: {},
  shots: [
    ['hall', 0],
    ['estate', 3],
    ['church', 5],
    ['hall', 8],
    ['door', 10],
    ['sham', 13],
    ['vault', 14],
    ['lamp', 17],
    ['mosul', 20],
    ['nasibin', 22],
    ['ammuriyah', 23],
    ['promise', 25],
    ['wadi', 27],
    ['madinah', 29],
  ].map(([n, page]) => ({ n, shade: 0, ...(page && { from: [page, -0.4], fade: 0.6 }) })),
};
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const drawn = (paint) => once(() => ({ still: { ...panel(paint), scale: 0.85 } }));
const piece = (paint) => ({ ...upon(0, 0, W, TALL, paint), y: SEAT, scale: 0.85 });
const LAYERS = {
  hall: drawn(hall),
  estate: drawn(estate),
  church: drawn(church),
  door: once(() => ({
    room: piece(room),
    light: piece(daylight),
    leaf: piece(leaf),
    swung: piece(swung),
    iron: piece(iron),
    jaw: piece(jaw),
    pin: piece(pin),
    edges: piece(tornEdges),
  })),
  sham: drawn(sham),
  vault: drawn(vault),
  lamp: drawn(lamp),
  mosul: drawn(mosul),
  nasibin: drawn(nasibin),
  ammuriyah: drawn(ammuriyah),
  promise: drawn(madinah),
  wadi: drawn(wadi),
  madinah: () => LAYERS.promise(),
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.salman);
