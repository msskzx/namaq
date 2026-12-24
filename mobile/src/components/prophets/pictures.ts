import type { ToldScene } from '@shared/quran/prophets/told';

type Picture = { file: number; focus: number };
type Pictures = { cover: string; plain: Picture; scenes: Record<string, Picture> };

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
};

export const sceneName = ({ ayat: [surah, from] }: ToldScene) => `${surah}:${from}`;

export const scenePicture = (slug: string, scene: ToldScene): Picture => PROPHET_PICTURES[slug].scenes[sceneName(scene)] ?? PROPHET_PICTURES[slug].plain;

export const coverPicture = (slug: string): Picture => PROPHET_PICTURES[slug].scenes[PROPHET_PICTURES[slug].cover];
