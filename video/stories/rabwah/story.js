const page = (d, s) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['جنة بربوة'],
  sub: 'سورة البقرة، الآيتان ٢٦٥ و٢٦٦',
  ref: 'سورة البقرة، الآيتان ٢٦٥ و٢٦٦',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة\nو«المفردات» للراغب و«تفسير السعدي»',
  hold: 2.3,
  fps: 15,
  flat: 1,
  colors: { ink: '#fff6e2', gold: '#ffd489' },
  pages: { 0: page(9, 76), 1: page(10, 80), 2: page(9, 80), 3: page(11, 72), 4: page(11, 74), 5: page(10, 80) },
  shots: [
    { n: 'hill' },
    { n: 'downpour', from: [1, -0.5], fade: 1.2 },
    { n: 'dew', from: [2, -0.5], fade: 1.3 },
    { n: 'garden', from: [3, -0.5], fade: 1.3 },
    { n: 'whirl', from: [4, -0.5], fade: 1.3 },
    { n: 'after', from: [5, -0.5], fade: 1.4 },
  ],
};
const fin = (x, fn) => {
  x.save();
  fn();
  x.restore();
};
const { state, painted, tinted, sky, curtain, field, sm, fbm, seed, broad, pom, palm, bush, OLIVE, GREEN, DEEP, FIG } = wash;
const { lowered } = garden;
const drawn = (paint, scale, more) => painted(paint, { scale, ...more });
const onHill = (paint, scale) => drawn(lowered(paint), scale);
const skyOf = (tones, tint) => drawn(() => sky(tones, 0, tint), 0.5);
const once = (make) => {
  let made;
  return () => (made ??= make());
};

const hillside = once(() => {
  const hung = [];
  const layers = {
    ground: onHill(garden.ground, 0.65),
    back: onHill(() => {
      palm(318, 1214, 290, 112, 1, -0.05);
      palm(716, 1206, 330, 122, 2, 0.05);
      palm(930, 1212, 236, 104, 3, 0.09);
    }, 0.6),
    trees: onHill(() => {
      broad(236, 1232, 180, 190, OLIVE, 1);
      broad(430, 1212, 250, 260, DEEP, 2);
      broad(618, 1212, 200, 210, GREEN, 3);
      broad(850, 1210, 240, 250, OLIVE, 4);
      broad(1010, 1240, 170, 170, DEEP, 5);
    }, 0.6),
    tall: onHill(() => palm(566, 1222, 436, 176, 4, -0.05), 0.85),
    taller: onHill(() => palm(800, 1222, 350, 158, 5, -0.07), 0.85),
    orchard: onHill(() => {
      hung.push(...broad(352, 1230, 210, 240, GREEN, 6, 10), ...broad(690, 1222, 230, 230, FIG, 7, 8), ...broad(930, 1236, 190, 200, GREEN, 8, 8));
    }, 0.8),
    palms: onHill(() => {
      palm(404, 1244, 300, 150, 6, -0.13);
      palm(1002, 1262, 170, 104, 13, 0.1);
    }, 0.8),
    front: onHill(() => {
      hung.push(...broad(262, 1256, 130, 150, FIG, 31, 7), ...broad(520, 1244, 130, 170, GREEN, 10, 8), ...broad(790, 1240, 160, 210, DEEP, 11, 8));
      bush(330, 1246, 150, 70, OLIVE, 300);
      bush(610, 1244, 160, 84, FIG, 310);
      bush(700, 1238, 90, 44, OLIVE, 315);
      bush(915, 1246, 150, 60, DEEP, 320);
      bush(1010, 1268, 90, 70, OLIVE, 330);
      garden.terraces(hung);
    }, 0.85),
    mist: drawn(
      () => field(-200, 1000, W + 200, 1420, (x, y) => [200, 205, 200, 0.42 * sm(1000, 1230, y) * (1 - sm(1250, 1420, y)) * sm(0.36, 0.7, fbm(x / 190, y / 64, 83, 4))], 'source-over', 4),
      0.3,
      { w: W + 400, left: -200, grain: false },
    ),
    near: drawn(garden.near, 0.8, { grain: false }),
  };
  const half = (odd) =>
    onHill(() => {
      seed(9 + odd);
      hung.forEach((fruit, i) => i % 2 === odd && pom(...fruit));
    }, 0.7);
  return { ...layers, fruit: half(0), more: half(1) };
});
const dry = once(() =>
  onHill(() => {
    garden.far();
    garden.plain(false);
  }, 0.75),
);
const flames = (name, rows, scale) => Object.fromEntries([0, 1].map((turn) => [`${name}${turn}`, drawn(() => rows.forEach((row) => garden.fire(...row, turn * 9.3)), scale)]));
const unbent = (make) => {
  const { pull, burnt } = state;
  Object.assign(state, { pull: 0, burnt: false });
  const made = make();
  Object.assign(state, { pull, burnt });
  return made;
};
const grove = once(() =>
  unbent(() => ({
    back: drawn(() => {
      garden.ridges();
      garden.land();
      garden.groveBack();
    }, 0.7),
    near: drawn(() => garden.groveNear(), 0.7),
  })),
);
const ashes = once(() =>
  unbent(() => {
    state.burnt = true;
    return {
      back: drawn(() => {
        tinted(garden.ridges, 'rgba(120,112,106,.6)');
        garden.land();
        garden.groveBack();
      }, 0.6),
      mid: drawn(() => garden.groveMid({ palms: true }), 0.7),
      near: drawn(() => garden.groveNear(true), 0.65),
    };
  }),
);

const LAYERS = {
  hill: () => ({ sky: skyOf([[0, '#1f2a36'], [0.24, '#2c3a47'], [0.42, '#52606a'], [0.56, '#8b8c86'], [0.68, '#c0b299'], [0.77, '#dacdb2'], [1, '#dacfb8']], [168, 158, 142]), land: dry(), ...hillside() }),
  downpour: () => ({
    sky: drawn(() => {
      sky();
      lowered(() => {
        curtain(20, 330, 820, 1420, 0.22);
        curtain(640, 1080, 760, 1400, 0.2);
      })();
    }, 0.5),
    land: onHill(() => {
      garden.far();
      garden.plain(true);
    }, 0.75),
    ...hillside(),
  }),
  dew: () => ({ sky: skyOf([[0, '#25323d'], [0.24, '#364853'], [0.42, '#60747d'], [0.56, '#93a2a4'], [0.68, '#c3cac4'], [0.77, '#dcddd4'], [1, '#dcddd4']], [176, 186, 186]), land: dry(), ...hillside() }),
  garden: () => ({
    sky: skyOf([[0, '#22303c'], [0.24, '#33454f'], [0.42, '#5e7078'], [0.56, '#939c98'], [0.68, '#c6c1aa'], [0.77, '#ddd3b8'], [1, '#ddd3b8']], [176, 176, 164]),
    ...grove(),
    mid: drawn(garden.groveMid, 0.85),
    right: drawn(garden.rightPalm, 0.9),
    left: drawn(garden.leftPalm, 0.9),
    close: drawn(garden.nearPalm, 0.9),
  }),
  whirl() {
    state.pull = 1.3;
    const layers = {
      sky: skyOf([[0, '#121013'], [0.24, '#1b171a'], [0.42, '#332b2a'], [0.56, '#5b483d'], [0.68, '#8b6b51'], [0.77, '#a5815f'], [1, '#a5815f']], [92, 74, 64]),
      ...grove(),
      ...Object.fromEntries([0, 1, 2].map((turn) => [`body${turn}`, drawn(() => garden.body((turn * Math.PI * 2) / 3), 0.36, { w: W + 620, left: -310 })])),
      strike: drawn(garden.strike, 0.6, { w: W + 120, left: -60 }),
      ...flames('far', [[-40, 1120, garden.HZ + 60, 250, 21]], 0.4),
      ...flames('mid', [[-40, 640, 1484, 330, 31], [500, 1120, 1456, 330, 34]], 0.45),
      ...flames('low', [[-40, 520, 1668, 190, 33], [380, 1120, 1622, 190, 36]], 0.5),
      mid: drawn(garden.groveMid, 0.6),
      right: drawn(garden.rightPalm, 0.65),
      left: drawn(garden.leftPalm, 0.65),
      close: drawn(garden.nearPalm, 0.65),
      ...Object.fromEntries(Object.entries(ashes()).map(([name, layer]) => [`burnt${name[0].toUpperCase()}${name.slice(1)}`, layer])),
    };
    state.pull = 0;
    return layers;
  },
  after: () => ({
    sky: skyOf([[0, '#222225'], [0.24, '#302f32'], [0.42, '#514e4e'], [0.56, '#7f7975'], [0.68, '#aaa299'], [0.77, '#bfb6aa'], [1, '#bfb6aa']], [140, 134, 128]),
    ...ashes(),
    smoke: drawn(garden.wisps, 0.4, { grain: false }),
  }),
};
const SCENES = live(LAYERS, LIVE.rabwah.frames);
