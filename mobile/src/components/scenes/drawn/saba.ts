import type { SceneAssets } from './assets';
import places from './saba.places.json';

export const saba: SceneAssets = {
  sound: require('../../../../assets/scenes/saba.m4a') as number,
  cover: 0,
  stills: [
    require('../../../../assets/scenes/saba-1.jpg') as number,
    require('../../../../assets/scenes/saba-2.jpg') as number,
    require('../../../../assets/scenes/saba-3.jpg') as number,
    require('../../../../assets/scenes/saba-4.jpg') as number,
    require('../../../../assets/scenes/saba-5.jpg') as number,
  ],
  sheets: {
    gardens: require('../../../../assets/scenes/saba-gardens.webp') as number,
    flood: require('../../../../assets/scenes/saba-flood.webp') as number,
    bitter: require('../../../../assets/scenes/saba-bitter.webp') as number,
    ruin: require('../../../../assets/scenes/saba-ruin.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
