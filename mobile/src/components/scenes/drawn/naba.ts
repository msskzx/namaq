import type { SceneAssets } from './assets';
import places from './naba.places.json';

export const naba: SceneAssets = {
  sound: require('../../../../assets/scenes/naba.m4a') as number,
  cover: require('../../../../assets/scenes/naba.jpg') as number,
  coverPage: 10,
  sheets: {
    file: require('../../../../assets/scenes/layers/naba.pack') as number,
    places: { land: [0, 729840] },
  },
  places: places as unknown as SceneAssets['places'],
};
