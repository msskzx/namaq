import type { SceneAssets } from './assets';
import places from './inshiqaq.places.json';

export const inshiqaq: SceneAssets = {
  sound: require('../../../../assets/scenes/inshiqaq.m4a') as number,
  cover: 2,
  stills: [
    require('../../../../assets/scenes/inshiqaq-1.jpg') as number,
    require('../../../../assets/scenes/inshiqaq-2.jpg') as number,
    require('../../../../assets/scenes/inshiqaq-3.jpg') as number,
    require('../../../../assets/scenes/inshiqaq-4.jpg') as number,
  ],
  sheets: {
    world: require('../../../../assets/scenes/inshiqaq-world.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
