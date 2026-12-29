import type { SceneAssets } from './assets';
import places from './night.places.json';

export const night: SceneAssets = {
  sound: require('../../../../assets/scenes/night.m4a') as number,
  cover: require('../../../../assets/scenes/night.jpg') as number,
  coverPage: 8,
  sheets: {
    file: require('../../../../assets/scenes/layers/night.pack') as number,
    places: { night: [0, 1095382] },
  },
  places: places as unknown as SceneAssets['places'],
};
