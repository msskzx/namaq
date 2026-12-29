import type { SceneAssets } from './assets';
import places from './hijr.places.json';

export const hijr: SceneAssets = {
  sound: require('../../../../assets/scenes/hijr.m4a') as number,
  cover: require('../../../../assets/scenes/hijr.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/layers/hijr.pack') as number,
    places: { valley: [0, 356394] },
  },
  places: places as unknown as SceneAssets['places'],
};
