const STORY = {
  title: ['سورة الإخلاص'],
  sub: 'سورة الإخلاص',
  ref: 'سورة الإخلاص',
  hold: 2,
  beat: 8,
  fps: 12,
  shade: '12,16,32',
  veil: [13, 17, 31],
  colors: { ink: '#f3efe4', gold: '#e8ba62' },
  pages: {},
  shots: [{ n: 'shelf', shade: 0 }],
};
const { RIBBONS, SPREAD } = LIVE.ikhlas;
const COLOURS = [[84, 118, 104], [92, 112, 142], [232, 186, 98]];
const NAMES = ['أحكام', 'أخبار', 'توحيد'];
const LAYERS = {
  shelf() {
    const room = cv(W, H);
    plaster(room, [[0, [15, 20, 31]], [1004, [24, 29, 40]], [1506, [42, 44, 52]], [H, [22, 23, 29]]], 4);
    board(room, 1628, 1670, 1700, 6);
    mushaf(room, { left: 238, right: 842, back: 1476, front: 1548, foot: 1642, slant: 58 });
    const strands = Object.fromEntries(RIBBONS.map((name, i) => [name, { ...placed(ribbon(COLOURS[i], { from: SPREAD.top, foot: 1642, edge: 1670, to: SPREAD.end, sway: i }), SPREAD.at[i] - 40, SPREAD.top), scale: 1 }]));
    const words = Object.fromEntries(RIBBONS.map((name, i) => [`${name}Name`, { ...placed(named(NAMES[i], i === 2 ? '#f0c878' : '#b9b6ae'), SPREAD.at[i] - 90, SPREAD.end + 14), scale: 1 }]));
    return { room: { ...placed(room.c), scale: 0.8 }, ...strands, ...words };
  },
};
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.ikhlas);
