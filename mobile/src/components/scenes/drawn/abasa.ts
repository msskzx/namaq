import type { SceneAssets } from './assets';
import places from './abasa.places.json';

export const abasa: SceneAssets = {
  sound: require('../../../../assets/scenes/abasa.m4a') as number,
  cover: require('../../../../assets/scenes/abasa.jpg') as number,
  coverPage: 12,
  sheets: {
    file: require('../../../../assets/scenes/layers/abasa.pack') as number,
    places: { path: [0, 595430], food: [595430, 594660], earth: [1190090, 1119340] },
  },
  places: places as unknown as SceneAssets['places'],
};
