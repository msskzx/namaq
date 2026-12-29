import type { SceneAssets } from './assets';
import places from './river.places.json';

export const river: SceneAssets = {
  sound: require('../../../../assets/scenes/river.m4a') as number,
  cover: require('../../../../assets/scenes/river.jpg') as number,
  coverPage: 1,
  sheets: {
    file: require('../../../../assets/scenes/layers/river.pack') as number,
    places: { door: [0, 634250], cloth: [634250, 171006], five: [805256, 20274] },
  },
  places: places as unknown as SceneAssets['places'],
};
