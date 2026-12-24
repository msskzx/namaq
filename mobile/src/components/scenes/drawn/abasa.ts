import type { SceneAssets } from './assets';
import places from './abasa.places.json';

export const abasa: SceneAssets = {
  sound: require('../../../../assets/scenes/abasa.m4a') as number,
  cover: 12,
  stills: [
    require('../../../../assets/scenes/abasa-1.jpg') as number,
    require('../../../../assets/scenes/abasa-2.jpg') as number,
    require('../../../../assets/scenes/abasa-3.jpg') as number,
    require('../../../../assets/scenes/abasa-4.jpg') as number,
    require('../../../../assets/scenes/abasa-5.jpg') as number,
    require('../../../../assets/scenes/abasa-6.jpg') as number,
    require('../../../../assets/scenes/abasa-7.jpg') as number,
    require('../../../../assets/scenes/abasa-8.jpg') as number,
    require('../../../../assets/scenes/abasa-9.jpg') as number,
    require('../../../../assets/scenes/abasa-10.jpg') as number,
    require('../../../../assets/scenes/abasa-11.jpg') as number,
    require('../../../../assets/scenes/abasa-12.jpg') as number,
    require('../../../../assets/scenes/abasa-13.jpg') as number,
    require('../../../../assets/scenes/abasa-14.jpg') as number,
    require('../../../../assets/scenes/abasa-15.jpg') as number,
    require('../../../../assets/scenes/abasa-16.jpg') as number,
  ],
  sheets: {
    path: require('../../../../assets/scenes/abasa-path.webp') as number,
    food: require('../../../../assets/scenes/abasa-food.webp') as number,
    earth: require('../../../../assets/scenes/abasa-earth.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
