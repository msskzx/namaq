import type { SceneAssets } from './assets';
import places from './duha.places.json';

export const duha: SceneAssets = {
  sound: require('../../../../assets/scenes/duha.m4a') as number,
  cover: 0,
  stills: [
    require('../../../../assets/scenes/duha-1.jpg') as number,
    require('../../../../assets/scenes/duha-2.jpg') as number,
    require('../../../../assets/scenes/duha-3.jpg') as number,
    require('../../../../assets/scenes/duha-4.jpg') as number,
    require('../../../../assets/scenes/duha-5.jpg') as number,
    require('../../../../assets/scenes/duha-6.jpg') as number,
    require('../../../../assets/scenes/duha-7.jpg') as number,
    require('../../../../assets/scenes/duha-8.jpg') as number,
    require('../../../../assets/scenes/duha-9.jpg') as number,
    require('../../../../assets/scenes/duha-10.jpg') as number,
    require('../../../../assets/scenes/duha-11.jpg') as number,
  ],
  sheets: {
    duha: require('../../../../assets/scenes/duha-duha.webp') as number,
    night: require('../../../../assets/scenes/duha-night.webp') as number,
    dawn: require('../../../../assets/scenes/duha-dawn.webp') as number,
    home: require('../../../../assets/scenes/duha-home.webp') as number,
    path: require('../../../../assets/scenes/duha-path.webp') as number,
    harvest: require('../../../../assets/scenes/duha-harvest.webp') as number,
    threshold: require('../../../../assets/scenes/duha-threshold.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
