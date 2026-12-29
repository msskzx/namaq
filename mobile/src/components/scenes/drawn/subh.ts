import type { SceneAssets } from './assets';
import places from './subh.places.json';

export const subh: SceneAssets = {
  sound: require('../../../../assets/scenes/subh.m4a') as number,
  cover: require('../../../../assets/scenes/subh.jpg') as number,
  coverPage: 0,
  sheets: {
    file: require('../../../../assets/scenes/layers/subh.pack') as number,
    places: { pass: [0, 205000] },
  },
  places: places as unknown as SceneAssets['places'],
};
