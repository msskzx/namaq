import type { SceneAssets } from './assets';
import places from './farsh.places.json';

export const farsh: SceneAssets = {
  sound: require('../../../../assets/scenes/farsh.m4a') as number,
  cover: 1,
  stills: [
    require('../../../../assets/scenes/farsh-1.jpg') as number,
    require('../../../../assets/scenes/farsh-2.jpg') as number,
    require('../../../../assets/scenes/farsh-3.jpg') as number,
  ],
  sheets: {
    sky: require('../../../../assets/scenes/farsh-sky.webp') as number,
    plain: require('../../../../assets/scenes/farsh-plain.webp') as number,
    pairs: require('../../../../assets/scenes/farsh-pairs.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
