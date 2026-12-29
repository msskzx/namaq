import type { SceneAssets } from './assets';
import places from './nas.places.json';

export const nas: SceneAssets = {
  sound: require('../../../../assets/scenes/nas.m4a') as number,
  cover: require('../../../../assets/scenes/nas.jpg') as number,
  coverPage: 0,
  sheets: {
    file: require('../../../../assets/scenes/layers/nas.pack') as number,
    places: { hills: [0, 151754] },
  },
  places: places as unknown as SceneAssets['places'],
};
