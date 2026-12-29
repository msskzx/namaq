import type { SceneAssets } from './assets';
import places from './maeen.places.json';

export const maeen: SceneAssets = {
  sound: require('../../../../assets/scenes/maeen.m4a') as number,
  cover: require('../../../../assets/scenes/maeen.jpg') as number,
  coverPage: 1,
  sheets: {
    file: require('../../../../assets/scenes/layers/maeen.pack') as number,
    places: { well: [0, 215602], spring: [215602, 257950] },
  },
  places: places as unknown as SceneAssets['places'],
};
