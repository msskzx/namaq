import type { SceneAssets } from './assets';
import places from './rabwah.places.json';

export const rabwah: SceneAssets = {
  sound: require('../../../../assets/scenes/rabwah.m4a') as number,
  cover: 1,
  stills: [
    require('../../../../assets/scenes/rabwah-1.jpg') as number,
    require('../../../../assets/scenes/rabwah-2.jpg') as number,
    require('../../../../assets/scenes/rabwah-3.jpg') as number,
    require('../../../../assets/scenes/rabwah-4.jpg') as number,
    require('../../../../assets/scenes/rabwah-5.jpg') as number,
    require('../../../../assets/scenes/rabwah-6.jpg') as number,
  ],
  sheets: {
    hill: require('../../../../assets/scenes/rabwah-hill.webp') as number,
    downpour: require('../../../../assets/scenes/rabwah-downpour.webp') as number,
    dew: require('../../../../assets/scenes/rabwah-dew.webp') as number,
    garden: require('../../../../assets/scenes/rabwah-garden.webp') as number,
    whirl: require('../../../../assets/scenes/rabwah-whirl.webp') as number,
    after: require('../../../../assets/scenes/rabwah-after.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
