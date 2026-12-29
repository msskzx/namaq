import type { SceneAssets } from './assets';
import places from './zawra.places.json';

export const zawra: SceneAssets = {
  sound: require('../../../../assets/scenes/zawra.m4a') as number,
  cover: require('../../../../assets/scenes/zawra.jpg') as number,
  coverPage: 4,
  sheets: {
    file: require('../../../../assets/scenes/layers/zawra.pack') as number,
    places: { vessel: [0, 31032] },
  },
  places: places as unknown as SceneAssets['places'],
};
