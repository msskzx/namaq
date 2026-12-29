import type { SceneAssets } from './assets';
import places from './qalam.places.json';

export const qalam: SceneAssets = {
  sound: require('../../../../assets/scenes/qalam.m4a') as number,
  cover: require('../../../../assets/scenes/qalam.jpg') as number,
  coverPage: 0,
  sheets: {
    file: require('../../../../assets/scenes/layers/qalam.pack') as number,
    places: { eve: [0, 75920], night: [75920, 14554], morn: [90474, 18308], tools: [108782, 36734], road: [145516, 10228], gate: [155744, 24236], grey: [179980, 73784], hope: [253764, 45872], last: [299636, 22132] },
  },
  places: places as unknown as SceneAssets['places'],
};
