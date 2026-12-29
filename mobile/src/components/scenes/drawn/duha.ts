import type { SceneAssets } from './assets';
import places from './duha.places.json';

export const duha: SceneAssets = {
  sound: require('../../../../assets/scenes/duha.m4a') as number,
  cover: require('../../../../assets/scenes/duha.jpg') as number,
  coverPage: 0,
  sheets: {
    file: require('../../../../assets/scenes/layers/duha.pack') as number,
    places: { duha: [0, 487844], night: [487844, 172848], dawn: [660692, 188060], home: [848752, 210384], path: [1059136, 226624], harvest: [1285760, 441424], threshold: [1727184, 251710] },
  },
  places: places as unknown as SceneAssets['places'],
};
