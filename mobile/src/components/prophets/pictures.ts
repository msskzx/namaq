import { PROPHET_VEIL } from '@/lib/palette';
import type { ToldScene } from '@shared/quran/prophets/told';

type Picture = { file: number; focus: number; tone: string };
type Pictures = { cover: string; plain: Picture; scenes: Record<string, Picture> };

// see docs/plans/prophet-stories.md
export const PROPHET_PICTURES: Record<string, Pictures> = {
  nuh: {
    cover: '11:42',
    plain: { file: require('../../../assets/prophets/nuh-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.nuh.plain },
    scenes: {
      '71:5': { file: require('../../../assets/prophets/nuh-71-5.webp'), focus: 0.72, tone: PROPHET_VEIL.nuh['71:5'] },
      '11:38': { file: require('../../../assets/prophets/nuh-11-38.webp'), focus: 0.77, tone: PROPHET_VEIL.nuh['11:38'] },
      '11:41': { file: require('../../../assets/prophets/nuh-11-41.webp'), focus: 0.74, tone: PROPHET_VEIL.nuh['11:41'] },
      '11:42': { file: require('../../../assets/prophets/nuh-11-42.webp'), focus: 0.63, tone: PROPHET_VEIL.nuh['11:42'] },
      '11:44': { file: require('../../../assets/prophets/nuh-11-44.webp'), focus: 0.6, tone: PROPHET_VEIL.nuh['11:44'] },
      '11:48': { file: require('../../../assets/prophets/nuh-11-48.webp'), focus: 0.75, tone: PROPHET_VEIL.nuh['11:48'] },
    },
  },
  hud: {
    cover: '69:6',
    plain: { file: require('../../../assets/prophets/hud-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.hud.plain },
    scenes: {
      '7:65': { file: require('../../../assets/prophets/hud-7-65.webp'), focus: 0.62, tone: PROPHET_VEIL.hud['7:65'] },
      '26:128': { file: require('../../../assets/prophets/hud-26-128.webp'), focus: 0.57, tone: PROPHET_VEIL.hud['26:128'] },
      '69:6': { file: require('../../../assets/prophets/hud-69-6.webp'), focus: 0.57, tone: PROPHET_VEIL.hud['69:6'] },
    },
  },
};

export const sceneName = ({ ayat: [surah, from] }: ToldScene) => `${surah}:${from}`;

export const scenePicture = (slug: string, scene: ToldScene): Picture => PROPHET_PICTURES[slug].scenes[sceneName(scene)] ?? PROPHET_PICTURES[slug].plain;

export const coverPicture = (slug: string): Picture => PROPHET_PICTURES[slug].scenes[PROPHET_PICTURES[slug].cover];

export const coverScene = (slug: string, scenes: ToldScene[]): ToldScene => scenes.find(scene => sceneName(scene) === PROPHET_PICTURES[slug].cover) ?? scenes[0];
