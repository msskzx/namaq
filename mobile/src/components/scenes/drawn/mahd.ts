import type { SceneAssets } from './assets';
import places from './mahd.places.json';

export const mahd: SceneAssets = {
  sound: require('../../../../assets/scenes/mahd.m4a') as number,
  cover: require('../../../../assets/scenes/mahd.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/layers/mahd.pack') as number,
    places: { land: [0, 141848], rain: [141848, 228964], sea: [370812, 236260], home: [607072, 228100] },
  },
  places: places as unknown as SceneAssets['places'],
};
