import type { SceneAssets } from './assets';
import places from './habbah.places.json';

export const habbah: SceneAssets = {
  sound: require('../../../../assets/scenes/habbah.m4a') as number,
  cover: 2,
  stills: [
    require('../../../../assets/scenes/habbah-1.jpg') as number,
    require('../../../../assets/scenes/habbah-2.jpg') as number,
    require('../../../../assets/scenes/habbah-3.jpg') as number,
    require('../../../../assets/scenes/habbah-4.jpg') as number,
  ],
  sheets: {
    seed: require('../../../../assets/scenes/habbah-seed.webp') as number,
    seven: require('../../../../assets/scenes/habbah-seven.webp') as number,
    hundred: require('../../../../assets/scenes/habbah-hundred.webp') as number,
    field: require('../../../../assets/scenes/habbah-field.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
