import type { SceneAssets } from './assets';
import places from './ship.places.json';

export const ship: SceneAssets = {
  sound: require('../../../../assets/scenes/ship.m4a') as number,
  cover: require('../../../../assets/scenes/ship.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/layers/ship.pack') as number,
    places: { sea: [0, 248048], hold: [248048, 80544], sink: [328592, 83976], safe: [412568, 130896] },
  },
  places: places as unknown as SceneAssets['places'],
};
