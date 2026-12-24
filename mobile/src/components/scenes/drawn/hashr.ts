import type { SceneAssets } from './assets';
import places from './hashr.places.json';

export const hashr: SceneAssets = {
  sound: require('../../../../assets/scenes/hashr.m4a') as number,
  cover: 0,
  stills: [
    require('../../../../assets/scenes/hashr-1.jpg') as number,
    require('../../../../assets/scenes/hashr-2.jpg') as number,
  ],
  sheets: {
    near: require('../../../../assets/scenes/hashr-near.webp') as number,
    far: require('../../../../assets/scenes/hashr-far.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
