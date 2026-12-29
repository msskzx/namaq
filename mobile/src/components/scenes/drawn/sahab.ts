import type { SceneAssets } from './assets';
import places from './sahab.places.json';

export const sahab: SceneAssets = {
  sound: require('../../../../assets/scenes/sahab.m4a') as number,
  cover: require('../../../../assets/scenes/sahab.jpg') as number,
  coverPage: 1,
  sheets: {
    file: require('../../../../assets/scenes/layers/sahab.pack') as number,
    places: { driven: [0, 70230], heaped: [70230, 97296], rain: [167526, 83072], hail: [250598, 107206], lightning: [357804, 83792] },
  },
  places: places as unknown as SceneAssets['places'],
};
