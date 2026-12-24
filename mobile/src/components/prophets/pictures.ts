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
};

export const scenePicture = (slug: string, scene: ToldScene): Picture => PROPHET_PICTURES[slug].scenes[sceneName(scene)] ?? PROPHET_PICTURES[slug].plain;

export function coverPicture(slug: string): Picture {
  const { cover, scenes, plain } = PROPHET_PICTURES[slug];
  return cover ? scenes[cover] : plain;
}
