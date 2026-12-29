import type { SceneAssets } from './assets';
import places from './inshiqaq.places.json';

export const inshiqaq: SceneAssets = {
  sound: require('../../../../assets/scenes/inshiqaq.m4a') as number,
  cover: require('../../../../assets/scenes/inshiqaq.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/layers/inshiqaq.pack') as number,
    places: { world: [0, 833688] },
  },
  places: places as unknown as SceneAssets['places'],
};
