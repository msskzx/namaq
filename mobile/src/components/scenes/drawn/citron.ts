import type { SceneAssets } from './assets';
import places from './citron.places.json';

export const citron: SceneAssets = {
  sound: require('../../../../assets/scenes/citron.m4a') as number,
  cover: require('../../../../assets/scenes/citron.jpg') as number,
  coverPage: 1,
  sheets: {
    file: require('../../../../assets/scenes/layers/citron.pack') as number,
    places: { citron: [0, 81352], date: [81352, 78310], basil: [159662, 34262], colocynth: [193924, 100366] },
  },
  places: places as unknown as SceneAssets['places'],
};
