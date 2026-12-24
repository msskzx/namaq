import { sceneName, type ToldScene } from '@shared/quran/prophets/told';

type Picture = { file: number; focus: number };
type Pictures = { cover?: string; plain: Picture; scenes: Record<string, Picture> };

// see docs/plans/prophet-stories.md
export const PROPHET_PICTURES: Record<string, Pictures> = {
  nuh: {
    cover: '11:42',
    plain: { file: require('../../../assets/prophets/nuh-plain.webp'), focus: 0.5 },
    scenes: {
      '71:5': { file: require('../../../assets/prophets/nuh-71-5.webp'), focus: 0.72 },
      '11:38': { file: require('../../../assets/prophets/nuh-11-38.webp'), focus: 0.77 },
      '11:41': { file: require('../../../assets/prophets/nuh-11-41.webp'), focus: 0.74 },
      '11:42': { file: require('../../../assets/prophets/nuh-11-42.webp'), focus: 0.63 },
      '11:44': { file: require('../../../assets/prophets/nuh-11-44.webp'), focus: 0.6 },
      '11:48': { file: require('../../../assets/prophets/nuh-11-48.webp'), focus: 0.75 },
    },
  },
  hud: {
    cover: '69:6',
    plain: { file: require('../../../assets/prophets/hud-plain.webp'), focus: 0.5 },
    scenes: {
      '7:65': { file: require('../../../assets/prophets/hud-7-65.webp'), focus: 0.62 },
      '26:128': { file: require('../../../assets/prophets/hud-26-128.webp'), focus: 0.57 },
      '69:6': { file: require('../../../assets/prophets/hud-69-6.webp'), focus: 0.57 },
    },
  },
  lut: {
    cover: '11:81',
    plain: { file: require('../../../assets/prophets/lut-plain.webp'), focus: 0.5 },
    scenes: {
      '29:29': { file: require('../../../assets/prophets/lut-29-29.webp'), focus: 0.66 },
      '54:37': { file: require('../../../assets/prophets/lut-54-37.webp'), focus: 0.69 },
      '11:81': { file: require('../../../assets/prophets/lut-11-81.webp'), focus: 0.62 },
      '11:82': { file: require('../../../assets/prophets/lut-11-82.webp'), focus: 0.68 },
      '15:76': { file: require('../../../assets/prophets/lut-15-76.webp'), focus: 0.68 },
    },
  },
  shuayb: {
    cover: '7:85-18',
    plain: { file: require('../../../assets/prophets/shuayb-plain.webp'), focus: 0.5 },
    scenes: {
      '7:85-18': { file: require('../../../assets/prophets/shuayb-7-85-18.webp'), focus: 0.7 },
      '7:86': { file: require('../../../assets/prophets/shuayb-7-86.webp'), focus: 0.72 },
      '7:91': { file: require('../../../assets/prophets/shuayb-7-91.webp'), focus: 0.72 },
    },
  },
  ismail: {
    cover: '14:37',
    plain: { file: require('../../../assets/prophets/ismail-plain.webp'), focus: 0.5 },
    scenes: {
      '14:37': { file: require('../../../assets/prophets/ismail-14-37.webp'), focus: 0.63 },
    },
  },
  adam: {
    cover: '15:28',
    plain: { file: require('../../../assets/prophets/adam-plain.webp'), focus: 0.5 },
    scenes: {
      '2:30': { file: require('../../../assets/prophets/adam-2-30.webp'), focus: 0.57 },
      '15:28': { file: require('../../../assets/prophets/adam-15-28.webp'), focus: 0.63 },
      '7:24': { file: require('../../../assets/prophets/adam-7-24.webp'), focus: 0.58 },
      '4:1': { file: require('../../../assets/prophets/adam-4-1.webp'), focus: 0.57 },
    },
  },
  idris: {
    cover: '19:57',
    plain: { file: require('../../../assets/prophets/idris-plain.webp'), focus: 0.5 },
    scenes: {
      '19:57': { file: require('../../../assets/prophets/idris-19-57.webp'), focus: 0.68 },
    },
  },
  ayyub: {
    cover: '38:42',
    plain: { file: require('../../../assets/prophets/ayyub-plain.webp'), focus: 0.5 },
    scenes: {
      '38:42': { file: require('../../../assets/prophets/ayyub-38-42.webp'), focus: 0.66 },
      '38:44': { file: require('../../../assets/prophets/ayyub-38-44.webp'), focus: 0.7 },
    },
  },
  yunus: {
    cover: '37:140',
    plain: { file: require('../../../assets/prophets/yunus-plain.webp'), focus: 0.5 },
    scenes: {
      '37:139': { file: require('../../../assets/prophets/yunus-37-139.webp'), focus: 0.6 },
      '10:98': { file: require('../../../assets/prophets/yunus-10-98.webp'), focus: 0.64 },
      '37:140': { file: require('../../../assets/prophets/yunus-37-140.webp'), focus: 0.61 },
      '37:142': { file: require('../../../assets/prophets/yunus-37-142.webp'), focus: 0.7 },
      '21:87-10': { file: require('../../../assets/prophets/yunus-21-87-10.webp'), focus: 0.62 },
      '37:145': { file: require('../../../assets/prophets/yunus-37-145.webp'), focus: 0.66 },
      '37:146': { file: require('../../../assets/prophets/yunus-37-146.webp'), focus: 0.68 },
    },
  },
  ilyas: {
    cover: '37:123',
    plain: { file: require('../../../assets/prophets/ilyas-plain.webp'), focus: 0.5 },
    scenes: {
      '37:123': { file: require('../../../assets/prophets/ilyas-37-123.webp'), focus: 0.62 },
    },
  },
  'dhul-kifl': {
    plain: { file: require('../../../assets/prophets/dhul-kifl-plain.webp'), focus: 0.5 },
    scenes: {},
  },
  alyasa: {
    plain: { file: require('../../../assets/prophets/alyasa-plain.webp'), focus: 0.5 },
    scenes: {},
  },
  salih: {
    cover: '7:74',
    plain: { file: require('../../../assets/prophets/salih-plain.webp'), focus: 0.72 },
    scenes: {
      '7:73': { file: require('../../../assets/prophets/salih-7-73.webp'), focus: 0.67 },
      '7:74': { file: require('../../../assets/prophets/salih-7-74.webp'), focus: 0.71 },
      '26:146': { file: require('../../../assets/prophets/salih-26-146.webp'), focus: 0.7 },
      '26:155': { file: require('../../../assets/prophets/salih-26-155.webp'), focus: 0.745 },
      '7:79': { file: require('../../../assets/prophets/salih-7-79.webp'), focus: 0.67 },
    },
  },
  ibrahim: {
    cover: '6:76',
    plain: { file: require('../../../assets/prophets/ibrahim-plain.webp'), focus: 0.5 },
    scenes: {
      '6:76': { file: require('../../../assets/prophets/ibrahim-6-76.webp'), focus: 0.55 },
      '6:77': { file: require('../../../assets/prophets/ibrahim-6-77.webp'), focus: 0.55 },
      '6:78': { file: require('../../../assets/prophets/ibrahim-6-78.webp'), focus: 0.55 },
      '21:57': { file: require('../../../assets/prophets/ibrahim-21-57.webp'), focus: 0.68 },
      '21:69': { file: require('../../../assets/prophets/ibrahim-21-69.webp'), focus: 0.63 },
      '2:258-23': { file: require('../../../assets/prophets/ibrahim-2-258-23.webp'), focus: 0.6 },
      '29:26': { file: require('../../../assets/prophets/ibrahim-29-26.webp'), focus: 0.58 },
      '14:37': { file: require('../../../assets/prophets/ibrahim-14-37.webp'), focus: 0.6 },
      '2:260-16': { file: require('../../../assets/prophets/ibrahim-2-260-16.webp'), focus: 0.58 },
    },
  },
  ishaq: {
    cover: '21:71',
    plain: { file: require('../../../assets/prophets/ishaq-plain.webp'), focus: 0.5 },
    scenes: {
      '21:71': { file: require('../../../assets/prophets/ishaq-21-71.webp'), focus: 0.62 },
    },
  },
  yusuf: {
    cover: '12:4',
    plain: { file: require('../../../assets/prophets/yusuf-plain.webp'), focus: 0.5 },
    scenes: {
      '12:4': { file: require('../../../assets/prophets/yusuf-12-4.webp'), focus: 0.62 },
      '12:15': { file: require('../../../assets/prophets/yusuf-12-15.webp'), focus: 0.66 },
      '12:19': { file: require('../../../assets/prophets/yusuf-12-19.webp'), focus: 0.62 },
      '12:21': { file: require('../../../assets/prophets/yusuf-12-21.webp'), focus: 0.62 },
      '12:23': { file: require('../../../assets/prophets/yusuf-12-23.webp'), focus: 0.62 },
      '12:39': { file: require('../../../assets/prophets/yusuf-12-39.webp'), focus: 0.7 },
      '12:47': { file: require('../../../assets/prophets/yusuf-12-47.webp'), focus: 0.63 },
      '12:54': { file: require('../../../assets/prophets/yusuf-12-54.webp'), focus: 0.67 },
      '12:58': { file: require('../../../assets/prophets/yusuf-12-58.webp'), focus: 0.68 },
    },
  },
  musa: {
    cover: '26:63',
    plain: { file: require('../../../assets/prophets/musa-plain.webp'), focus: 0.5 },
    scenes: {
      '28:7': { file: require('../../../assets/prophets/musa-28-7.webp'), focus: 0.7 },
      '28:15': { file: require('../../../assets/prophets/musa-28-15.webp'), focus: 0.74 },
      '28:21': { file: require('../../../assets/prophets/musa-28-21.webp'), focus: 0.68 },
      '28:23': { file: require('../../../assets/prophets/musa-28-23.webp'), focus: 0.73 },
      '28:29': { file: require('../../../assets/prophets/musa-28-29.webp'), focus: 0.62 },
      '20:17': { file: require('../../../assets/prophets/musa-20-17.webp'), focus: 0.79 },
      '26:23': { file: require('../../../assets/prophets/musa-26-23.webp'), focus: 0.6 },
      '20:59': { file: require('../../../assets/prophets/musa-20-59.webp'), focus: 0.66 },
      '20:66': { file: require('../../../assets/prophets/musa-20-66.webp'), focus: 0.72 },
      '40:36': { file: require('../../../assets/prophets/musa-40-36.webp'), focus: 0.62 },
      '7:130': { file: require('../../../assets/prophets/musa-7-130.webp'), focus: 0.68 },
      '26:61': { file: require('../../../assets/prophets/musa-26-61.webp'), focus: 0.62 },
      '26:63': { file: require('../../../assets/prophets/musa-26-63.webp'), focus: 0.62 },
      '26:65': { file: require('../../../assets/prophets/musa-26-65.webp'), focus: 0.68 },
      '7:138': { file: require('../../../assets/prophets/musa-7-138.webp'), focus: 0.7 },
      '5:21': { file: require('../../../assets/prophets/musa-5-21.webp'), focus: 0.68 },
      '5:26': { file: require('../../../assets/prophets/musa-5-26.webp'), focus: 0.74 },
      '2:57': { file: require('../../../assets/prophets/musa-2-57.webp'), focus: 0.62 },
      '2:60': { file: require('../../../assets/prophets/musa-2-60.webp'), focus: 0.74 },
      '2:61': { file: require('../../../assets/prophets/musa-2-61.webp'), focus: 0.74 },
      '7:143': { file: require('../../../assets/prophets/musa-7-143.webp'), focus: 0.66 },
      '20:97-15': { file: require('../../../assets/prophets/musa-20-97-15.webp'), focus: 0.7 },
      '7:171': { file: require('../../../assets/prophets/musa-7-171.webp'), focus: 0.68 },
      '18:60': { file: require('../../../assets/prophets/musa-18-60.webp'), focus: 0.7 },
      '18:63': { file: require('../../../assets/prophets/musa-18-63.webp'), focus: 0.68 },
      '18:71': { file: require('../../../assets/prophets/musa-18-71.webp'), focus: 0.68 },
      '18:77': { file: require('../../../assets/prophets/musa-18-77.webp'), focus: 0.72 },
      '18:82': { file: require('../../../assets/prophets/musa-18-82.webp'), focus: 0.72 },
      '28:76': { file: require('../../../assets/prophets/musa-28-76.webp'), focus: 0.76 },
      '28:81': { file: require('../../../assets/prophets/musa-28-81.webp'), focus: 0.76 },
      '2:58': { file: require('../../../assets/prophets/musa-2-58.webp'), focus: 0.66 },
    },
  },
  isa: {
    cover: '19:24',
    plain: { file: require('../../../assets/prophets/isa-plain.webp'), focus: 0.5 },
    scenes: {
      '3:37': { file: require('../../../assets/prophets/isa-3-37.webp'), focus: 0.74 },
      '19:16': { file: require('../../../assets/prophets/isa-19-16.webp'), focus: 0.66 },
      '19:22': { file: require('../../../assets/prophets/isa-19-22.webp'), focus: 0.65 },
      '19:24': { file: require('../../../assets/prophets/isa-19-24.webp'), focus: 0.64 },
    },
  },
  zakariyya: {
    cover: '3:37-9',
    plain: { file: require('../../../assets/prophets/zakariyya-plain.webp'), focus: 0.8 },
    scenes: {
      '3:37-9': { file: require('../../../assets/prophets/zakariyya-3-37-9.webp'), focus: 0.7 },
      '19:11': { file: require('../../../assets/prophets/zakariyya-19-11.webp'), focus: 0.7 },
      '19:12': { file: require('../../../assets/prophets/zakariyya-19-12.webp'), focus: 0.73 },
    },
  },
  sulayman: {
    cover: '27:44',
    plain: { file: require('../../../assets/prophets/sulayman-plain.webp'), focus: 0.5 },
    scenes: {
      '27:17': { file: require('../../../assets/prophets/sulayman-27-17.webp'), focus: 0.75 },
      '27:22': { file: require('../../../assets/prophets/sulayman-27-22.webp'), focus: 0.75 },
      '27:28': { file: require('../../../assets/prophets/sulayman-27-28.webp'), focus: 0.78 },
      '27:35': { file: require('../../../assets/prophets/sulayman-27-35.webp'), focus: 0.7 },
      '27:40': { file: require('../../../assets/prophets/sulayman-27-40.webp'), focus: 0.74 },
      '27:44': { file: require('../../../assets/prophets/sulayman-27-44.webp'), focus: 0.65 },
      '21:78': { file: require('../../../assets/prophets/sulayman-21-78.webp'), focus: 0.7 },
      '38:36': { file: require('../../../assets/prophets/sulayman-38-36.webp'), focus: 0.6 },
      '34:12-6': { file: require('../../../assets/prophets/sulayman-34-12-6.webp'), focus: 0.72 },
    },
  },
  dawud: {
    cover: '34:10-9',
    plain: { file: require('../../../assets/prophets/dawud-plain.webp'), focus: 0.5 },
    scenes: {
      '34:10-9': { file: require('../../../assets/prophets/dawud-34-10-9.webp'), focus: 0.65 },
      '38:18': { file: require('../../../assets/prophets/dawud-38-18.webp'), focus: 0.65 },
    },
  },
};

export const scenePicture = (slug: string, scene: ToldScene): Picture => PROPHET_PICTURES[slug].scenes[sceneName(scene)] ?? PROPHET_PICTURES[slug].plain;

export function coverPicture(slug: string): Picture {
  const { cover, scenes, plain } = PROPHET_PICTURES[slug];
  return cover ? scenes[cover] : plain;
}
