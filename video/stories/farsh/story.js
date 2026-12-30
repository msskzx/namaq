const page = (d, s = 96) => ({ d, s, f: 'Hf' });
const STORY = {
  title: ['والأرض فرشناها'],
  sub: 'سورة الذاريات، الآيات ٤٧ إلى ٥١',
  ref: 'سورة الذاريات، الآيات ٤٧ إلى ٥١',
  meaningsFrom: 'المعاني من «تفسير غريب القرآن» لابن قتيبة\nو«تفسير السعدي»',
  hold: 3.6,
  fps: 15,
  flat: 1,
  shade: '10,14,34',
  colors: { ink: '#fff8e6', gold: '#ffe9bb' },
  pages: { 0: page(12), 1: page(12), 2: page(15, 88) },
  painted: ['sky', 'plain', 'palms', 'night'].map((name) => `farsh/pictures/${name}.webp`),
  shots: [
    { n: 'sky' },
    { n: 'plain', from: [1, -0.8], fade: 0.8 },
    { n: 'palms', from: [2, -0.8], fade: 0.8 },
    { n: 'night', from: [3, -0.8], fade: 0.8 },
  ],
};
const LAYERS = Object.fromEntries(STORY.shots.map(({ n }, i) => [n, () => ({ painted: { ...placed(PAINTED[i], 0, 0), scale: 1 } })]));
const SCENES = liveOver(LAYERS, LIVE.LIVE_SHOTS.farsh);
