import type { SceneAssets } from './assets';
import places from './qamar.places.json';

export const qamar: SceneAssets = {
  sound: require('../../../../assets/scenes/qamar.m4a') as number,
  cover: 3,
  stills: [
    require('../../../../assets/scenes/qamar-1.jpg') as number,
    require('../../../../assets/scenes/qamar-2.jpg') as number,
    require('../../../../assets/scenes/qamar-3.jpg') as number,
    require('../../../../assets/scenes/qamar-4.jpg') as number,
    require('../../../../assets/scenes/qamar-5.jpg') as number,
  ],
  sheets: {
    flood: require('../../../../assets/scenes/qamar-flood.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
