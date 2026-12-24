import type { SceneAssets } from './assets';
import places from './zill.places.json';

export const zill: SceneAssets = {
  sound: require('../../../../assets/scenes/zill.m4a') as number,
  cover: 5,
  stills: [
    require('../../../../assets/scenes/zill-1.jpg') as number,
    require('../../../../assets/scenes/zill-2.jpg') as number,
    require('../../../../assets/scenes/zill-3.jpg') as number,
    require('../../../../assets/scenes/zill-4.jpg') as number,
    require('../../../../assets/scenes/zill-5.jpg') as number,
    require('../../../../assets/scenes/zill-6.jpg') as number,
  ],
  sheets: {
    shade: require('../../../../assets/scenes/zill-shade.webp') as number,
    sun: require('../../../../assets/scenes/zill-sun.webp') as number,
    drawn: require('../../../../assets/scenes/zill-drawn.webp') as number,
    night: require('../../../../assets/scenes/zill-night.webp') as number,
    wind: require('../../../../assets/scenes/zill-wind.webp') as number,
    alive: require('../../../../assets/scenes/zill-alive.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
