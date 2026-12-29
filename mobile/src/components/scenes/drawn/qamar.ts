import type { SceneAssets } from './assets';
import places from './qamar.places.json';

export const qamar: SceneAssets = {
  sound: require('../../../../assets/scenes/qamar.m4a') as number,
  cover: require('../../../../assets/scenes/qamar.jpg') as number,
  coverPage: 3,
  sheets: {
    file: require('../../../../assets/scenes/layers/qamar.pack') as number,
    places: { flood: [0, 481572] },
  },
  places: places as unknown as SceneAssets['places'],
};
