import type { SceneAssets } from './assets';
import places from './maeen.places.json';

export const maeen: SceneAssets = {
  sound: require('../../../../assets/scenes/maeen.m4a') as number,
  cover: 1,
  stills: [
    require('../../../../assets/scenes/maeen-1.jpg') as number,
    require('../../../../assets/scenes/maeen-2.jpg') as number,
  ],
  sheets: {
    well: require('../../../../assets/scenes/maeen-well.webp') as number,
    spring: require('../../../../assets/scenes/maeen-spring.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
