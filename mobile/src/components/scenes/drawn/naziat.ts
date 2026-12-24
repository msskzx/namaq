import type { SceneAssets } from './assets';
import places from './naziat.places.json';

export const naziat: SceneAssets = {
  sound: require('../../../../assets/scenes/naziat.m4a') as number,
  cover: 6,
  stills: [
    require('../../../../assets/scenes/naziat-1.jpg') as number,
    require('../../../../assets/scenes/naziat-2.jpg') as number,
    require('../../../../assets/scenes/naziat-3.jpg') as number,
    require('../../../../assets/scenes/naziat-4.jpg') as number,
    require('../../../../assets/scenes/naziat-5.jpg') as number,
    require('../../../../assets/scenes/naziat-6.jpg') as number,
    require('../../../../assets/scenes/naziat-7.jpg') as number,
  ],
  sheets: {
    world: require('../../../../assets/scenes/naziat-world.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
