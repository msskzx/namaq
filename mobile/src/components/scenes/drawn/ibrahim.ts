import type { SceneAssets } from './assets';
import places from './ibrahim.places.json';

export const ibrahim: SceneAssets = {
  sound: require('../../../../assets/scenes/ibrahim.m4a') as number,
  cover: require('../../../../assets/scenes/ibrahim.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/layers/ibrahim.pack') as number,
    places: { palm: [0, 537700], root: [537700, 641078], fruit: [1178778, 747352], cut: [1926130, 303488] },
  },
  places: places as unknown as SceneAssets['places'],
};
