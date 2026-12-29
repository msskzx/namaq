import type { SceneAssets } from './assets';
import places from './naziat.places.json';

export const naziat: SceneAssets = {
  sound: require('../../../../assets/scenes/naziat.m4a') as number,
  cover: require('../../../../assets/scenes/naziat.jpg') as number,
  coverPage: 6,
  sheets: {
    file: require('../../../../assets/scenes/layers/naziat.pack') as number,
    places: { world: [0, 878428] },
  },
  places: places as unknown as SceneAssets['places'],
};
