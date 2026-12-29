import type { SceneAssets } from './assets';
import places from './wadi.places.json';

export const wadi: SceneAssets = {
  sound: require('../../../../assets/scenes/wadi.m4a') as number,
  cover: require('../../../../assets/scenes/wadi.jpg') as number,
  coverPage: 3,
  sheets: {
    file: require('../../../../assets/scenes/layers/wadi.pack') as number,
    places: { dry: [0, 46974], storm: [46974, 48070], day: [95044, 55296], dusk: [150340, 39736], green: [190076, 59966], foam: [250042, 141508], part: [391550, 106100], shore: [497650, 77274], fire: [574924, 5342] },
  },
  places: places as unknown as SceneAssets['places'],
};
