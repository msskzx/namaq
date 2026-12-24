import type { SceneAssets } from './assets';
import places from './mahd.places.json';

export const mahd: SceneAssets = {
  sound: require('../../../../assets/scenes/mahd.m4a') as number,
  cover: 2,
  stills: [
    require('../../../../assets/scenes/mahd-1.jpg') as number,
    require('../../../../assets/scenes/mahd-2.jpg') as number,
    require('../../../../assets/scenes/mahd-3.jpg') as number,
    require('../../../../assets/scenes/mahd-4.jpg') as number,
    require('../../../../assets/scenes/mahd-5.jpg') as number,
  ],
  sheets: {
    land: require('../../../../assets/scenes/mahd-land.webp') as number,
    rain: require('../../../../assets/scenes/mahd-rain.webp') as number,
    sea: require('../../../../assets/scenes/mahd-sea.webp') as number,
    home: require('../../../../assets/scenes/mahd-home.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
