import type { SceneAssets } from './assets';
import places from './qaf.places.json';

export const qaf: SceneAssets = {
  sound: require('../../../../assets/scenes/qaf.m4a') as number,
  cover: 1,
  stills: [
    require('../../../../assets/scenes/qaf-1.jpg') as number,
    require('../../../../assets/scenes/qaf-2.jpg') as number,
    require('../../../../assets/scenes/qaf-3.jpg') as number,
    require('../../../../assets/scenes/qaf-4.jpg') as number,
    require('../../../../assets/scenes/qaf-5.jpg') as number,
    require('../../../../assets/scenes/qaf-6.jpg') as number,
  ],
  sheets: {
    earth: require('../../../../assets/scenes/qaf-earth.webp') as number,
    rain: require('../../../../assets/scenes/qaf-rain.webp') as number,
    palms: require('../../../../assets/scenes/qaf-palms.webp') as number,
    town: require('../../../../assets/scenes/qaf-town.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
