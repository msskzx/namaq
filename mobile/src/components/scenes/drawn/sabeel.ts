import type { SceneAssets } from './assets';
import places from './sabeel.places.json';

export const sabeel: SceneAssets = {
  sound: require('../../../../assets/scenes/sabeel.m4a') as number,
  cover: require('../../../../assets/scenes/sabeel.jpg') as number,
  coverPage: 1,
  sheets: {
    file: require('../../../../assets/scenes/layers/sabeel.pack') as number,
    places: { road: [0, 298500], dusk: [298500, 341386], dawn: [639886, 304944], tree: [944830, 369880], eve: [1314710, 410826] },
  },
  places: places as unknown as SceneAssets['places'],
};
