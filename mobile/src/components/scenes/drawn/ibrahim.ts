import type { SceneAssets } from './assets';
import places from './ibrahim.places.json';

export const ibrahim: SceneAssets = {
  sound: require('../../../../assets/scenes/ibrahim.m4a') as number,
  cover: 2,
  stills: [
    require('../../../../assets/scenes/ibrahim-1.jpg') as number,
    require('../../../../assets/scenes/ibrahim-2.jpg') as number,
    require('../../../../assets/scenes/ibrahim-3.jpg') as number,
    require('../../../../assets/scenes/ibrahim-4.jpg') as number,
  ],
  sheets: {
    palm: require('../../../../assets/scenes/ibrahim-palm.webp') as number,
    root: require('../../../../assets/scenes/ibrahim-root.webp') as number,
    fruit: require('../../../../assets/scenes/ibrahim-fruit.webp') as number,
    cut: require('../../../../assets/scenes/ibrahim-cut.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
