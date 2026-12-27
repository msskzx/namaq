const STORY = {
  title: ['إسلام سلمان وعتقه'],
  sub: 'سير أعلام النبلاء ١/ ٥٠٦ إلى ٥١١',
  ref: 'سير أعلام النبلاء ١/ ٥٠٦ إلى ٥١١',
  isnad: 1,
  hold: 2,
  beat: 6,
  fps: 12,
  shade: '6,7,10',
  veil: [6, 7, 10],
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: {},
  shots: [
    ['grove', 0],
    ['palmtop', 2],
    ['foot', 5],
    ['charity', 6],
    ['gift', 9],
    ['wall', 11],
    ['bare', 14],
    ['shoots', 18],
    ['dug', 19],
    ['planted', 21],
    ['scale', 22],
    ['grown', 26],
  ].map(([n, page]) => ({ n, shade: 0, ...(page && { from: [page, -0.4], fade: 0.6 }) })),
};
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const drawn = (paint) => once(() => ({ still: { ...panel(paint), scale: 0.85 } }));
const LAYERS = {
  grove: drawn(grove),
  palmtop: drawn(palmtop),
  foot: drawn(foot),
  charity: drawn(charity),
  gift: drawn(gift),
  wall: drawn(plain),
  bare: drawn(bare),
  shoots: drawn(shoots),
  dug: drawn(dug),
  planted: drawn(planted),
  scale: once(() => ({
    counter: piece(counter),
    weights: piece(weights),
    gold: piece(gold),
    beam: piece(beam),
    edges: piece(tornEdges),
  })),
  grown: drawn(grown),
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.itq);
