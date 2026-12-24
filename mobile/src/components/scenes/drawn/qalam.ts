import type { SceneAssets } from './assets';
import places from './qalam.places.json';

export const qalam: SceneAssets = {
  sound: require('../../../../assets/scenes/qalam.m4a') as number,
  cover: 0,
  stills: [
    require('../../../../assets/scenes/qalam-1.jpg') as number,
    require('../../../../assets/scenes/qalam-2.jpg') as number,
    require('../../../../assets/scenes/qalam-3.jpg') as number,
    require('../../../../assets/scenes/qalam-4.jpg') as number,
    require('../../../../assets/scenes/qalam-5.jpg') as number,
    require('../../../../assets/scenes/qalam-6.jpg') as number,
    require('../../../../assets/scenes/qalam-7.jpg') as number,
    require('../../../../assets/scenes/qalam-8.jpg') as number,
    require('../../../../assets/scenes/qalam-9.jpg') as number,
  ],
  sheets: {
    eve: require('../../../../assets/scenes/qalam-eve.webp') as number,
    night: require('../../../../assets/scenes/qalam-night.webp') as number,
    morn: require('../../../../assets/scenes/qalam-morn.webp') as number,
    tools: require('../../../../assets/scenes/qalam-tools.webp') as number,
    road: require('../../../../assets/scenes/qalam-road.webp') as number,
    gate: require('../../../../assets/scenes/qalam-gate.webp') as number,
    grey: require('../../../../assets/scenes/qalam-grey.webp') as number,
    hope: require('../../../../assets/scenes/qalam-hope.webp') as number,
    last: require('../../../../assets/scenes/qalam-last.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
