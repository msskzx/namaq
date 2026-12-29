import type { SceneAssets } from './assets';
import places from './qaf.places.json';

export const qaf: SceneAssets = {
  sound: require('../../../../assets/scenes/qaf.m4a') as number,
  cover: require('../../../../assets/scenes/qaf.jpg') as number,
  coverPage: 1,
  sheets: {
    file: require('../../../../assets/scenes/layers/qaf.pack') as number,
    places: { earth: [0, 470012], rain: [470012, 695240], palms: [1165252, 754272], town: [1919524, 648996] },
  },
  places: places as unknown as SceneAssets['places'],
};
