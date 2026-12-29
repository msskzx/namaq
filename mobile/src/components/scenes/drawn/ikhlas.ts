import type { SceneAssets } from './assets';
import places from './ikhlas.places.json';

export const ikhlas: SceneAssets = {
  sound: require('../../../../assets/scenes/ikhlas.m4a') as number,
  cover: require('../../../../assets/scenes/ikhlas.jpg') as number,
  coverPage: 0,
  sheets: {
    file: require('../../../../assets/scenes/layers/ikhlas.pack') as number,
    places: { shelf: [0, 34388] },
  },
  places: places as unknown as SceneAssets['places'],
};
