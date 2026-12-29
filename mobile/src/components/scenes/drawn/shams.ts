import type { SceneAssets } from './assets';
import places from './shams.places.json';

export const shams: SceneAssets = {
  sound: require('../../../../assets/scenes/shams.m4a') as number,
  cover: require('../../../../assets/scenes/shams.jpg') as number,
  coverPage: 1,
  sheets: {
    file: require('../../../../assets/scenes/layers/shams.pack') as number,
    places: { pond: [0, 348466] },
  },
  places: places as unknown as SceneAssets['places'],
};
