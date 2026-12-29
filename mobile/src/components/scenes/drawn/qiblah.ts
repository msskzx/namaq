import type { SceneAssets } from './assets';
import places from './qiblah.places.json';

export const qiblah: SceneAssets = {
  sound: require('../../../../assets/scenes/qiblah.m4a') as number,
  cover: require('../../../../assets/scenes/qiblah.jpg') as number,
  coverPage: 10,
  sheets: {
    file: require('../../../../assets/scenes/layers/qiblah.pack') as number,
    places: { city: [0, 88728], months: [88728, 27908], road: [116636, 94126], turning: [210762, 81486], south: [292248, 69968] },
  },
  places: places as unknown as SceneAssets['places'],
};
