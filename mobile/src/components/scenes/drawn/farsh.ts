import type { SceneAssets } from './assets';
import places from './farsh.places.json';

export const farsh: SceneAssets = {
  sound: require('../../../../assets/scenes/farsh.m4a') as number,
  cover: require('../../../../assets/scenes/farsh.jpg') as number,
  coverPage: 1,
  sheets: {
    file: require('../../../../assets/scenes/layers/farsh.pack') as number,
    places: { sky: [0, 255600], plain: [255600, 234168], pairs: [489768, 349802] },
  },
  places: places as unknown as SceneAssets['places'],
};
