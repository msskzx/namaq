import type { SceneAssets } from './assets';
import places from './tasbih.places.json';

export const tasbih: SceneAssets = {
  sound: require('../../../../assets/scenes/tasbih.m4a') as number,
  cover: require('../../../../assets/scenes/tasbih.jpg') as number,
  coverPage: 0,
  sheets: {
    file: require('../../../../assets/scenes/layers/tasbih.pack') as number,
    places: { mill: [0, 124604], path: [124604, 93262] },
  },
  places: places as unknown as SceneAssets['places'],
};
