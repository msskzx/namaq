import type { SceneAssets } from './assets';
import places from './naba.places.json';

export const naba: SceneAssets = {
  sound: require('../../../../assets/scenes/naba.m4a') as number,
  cover: 10,
  stills: [
    require('../../../../assets/scenes/naba-1.jpg') as number,
    require('../../../../assets/scenes/naba-2.jpg') as number,
    require('../../../../assets/scenes/naba-3.jpg') as number,
    require('../../../../assets/scenes/naba-4.jpg') as number,
    require('../../../../assets/scenes/naba-5.jpg') as number,
    require('../../../../assets/scenes/naba-6.jpg') as number,
    require('../../../../assets/scenes/naba-7.jpg') as number,
    require('../../../../assets/scenes/naba-8.jpg') as number,
    require('../../../../assets/scenes/naba-9.jpg') as number,
    require('../../../../assets/scenes/naba-10.jpg') as number,
    require('../../../../assets/scenes/naba-11.jpg') as number,
  ],
  sheets: {
    land: require('../../../../assets/scenes/naba-land.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
