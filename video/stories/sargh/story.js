const STORY = {
  title: ['عمر والوباء'],
  sub: 'صحيح البخاري ٥٧٢٩',
  ref: 'صحيح البخاري ٥٧٢٩',
  isnad: 1,
  hold: 2,
  beat: 6,
  fps: 12,
  shade: '6,7,10',
  veil: [6, 7, 10],
  colors: { ink: '#fbf6ea', gold: '#f0cf8c' },
  pages: {},
  shots: [
    ['camp', 0],
    ['tent', 2],
    ['city', 3],
    ['council', 5],
    ['saddles', 8],
    ['valley', 10],
    ['gate', 12],
    ['homeward', 14],
  ].map(([n, page]) => ({ n, shade: 0, ...(page && { from: [page, -0.4], fade: 0.6 }) })),
};
const once = (make) => {
  let made;
  return () => (made ??= make());
};
const drawn = (paint) => once(() => ({ still: { ...manhwa.panel(paint), scale: 0.85 } }));
const LAYERS = {
  camp: drawn(camp),
  tent: drawn(council),
  city: drawn(city),
  council: () => LAYERS.tent(),
  saddles: drawn(saddles),
  valley: once(() => ({
    ...drawn(valley)(),
    ...Object.fromEntries(LIVE.sargh.GRASS.map(({ from, to }, i) => [`grass${i}`, manhwa.piece(() => grass(from, to))])),
    tree: manhwa.piece(tree),
    edges: manhwa.piece(() => manhwa.tornEdges()),
  })),
  gate: drawn(gate),
  homeward: drawn(homeward),
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.sargh);
