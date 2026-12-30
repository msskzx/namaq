import type { SceneAssets } from './assets';
import places from './farsh.places.json';

export const farsh: SceneAssets = {
  sound: require('../../../../assets/scenes/farsh.m4a') as number,
  cover: require('../../../../assets/scenes/farsh.jpg') as number,
  coverPage: 1,
  sheets: {
    file: require('../../../../assets/scenes/layers/farsh.pack') as number,
    places: { sky: [0, 61068], plain: [61068, 126716], palms: [187784, 92924], night: [280708, 57528] },
  },
  places: places as unknown as SceneAssets['places'],
};
