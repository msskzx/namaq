import type { SceneAssets } from './assets';
import places from './shams.places.json';

export const shams: SceneAssets = {
  sound: require('../../../../assets/scenes/shams.m4a') as number,
  cover: 1,
  stills: [
    require('../../../../assets/scenes/shams-1.jpg') as number,
    require('../../../../assets/scenes/shams-2.jpg') as number,
    require('../../../../assets/scenes/shams-3.jpg') as number,
    require('../../../../assets/scenes/shams-4.jpg') as number,
    require('../../../../assets/scenes/shams-5.jpg') as number,
    require('../../../../assets/scenes/shams-6.jpg') as number,
    require('../../../../assets/scenes/shams-7.jpg') as number,
    require('../../../../assets/scenes/shams-8.jpg') as number,
    require('../../../../assets/scenes/shams-9.jpg') as number,
    require('../../../../assets/scenes/shams-10.jpg') as number,
  ],
  sheets: {
    pond: require('../../../../assets/scenes/shams-pond.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
