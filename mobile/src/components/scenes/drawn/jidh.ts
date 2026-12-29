import type { SceneAssets } from './assets';
import places from './jidh.places.json';

export const jidh: SceneAssets = {
  sound: require('../../../../assets/scenes/jidh.m4a') as number,
  cover: require('../../../../assets/scenes/jidh.jpg') as number,
  coverPage: 6,
  sheets: {
    file: require('../../../../assets/scenes/layers/jidh.pack') as number,
    places: { dusk: [0, 268116], workshop: [268116, 392872], friday: [660988, 209112], trunk: [870100, 265630], dawn: [1135730, 249774] },
  },
  places: places as unknown as SceneAssets['places'],
};
