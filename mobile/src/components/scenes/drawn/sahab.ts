import type { SceneAssets } from './assets';
import places from './sahab.places.json';

export const sahab: SceneAssets = {
  sound: require('../../../../assets/scenes/sahab.m4a') as number,
  cover: 1,
  stills: [
    require('../../../../assets/scenes/sahab-1.jpg') as number,
    require('../../../../assets/scenes/sahab-2.jpg') as number,
    require('../../../../assets/scenes/sahab-3.jpg') as number,
    require('../../../../assets/scenes/sahab-4.jpg') as number,
    require('../../../../assets/scenes/sahab-5.jpg') as number,
  ],
  sheets: {
    driven: require('../../../../assets/scenes/sahab-driven.webp') as number,
    heaped: require('../../../../assets/scenes/sahab-heaped.webp') as number,
    rain: require('../../../../assets/scenes/sahab-rain.webp') as number,
    hail: require('../../../../assets/scenes/sahab-hail.webp') as number,
    lightning: require('../../../../assets/scenes/sahab-lightning.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
