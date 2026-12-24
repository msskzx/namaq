import type { SceneAssets } from './assets';
import places from './adiyat.places.json';

export const adiyat: SceneAssets = {
  sound: require('../../../../assets/scenes/adiyat.m4a') as number,
  cover: require('../../../../assets/scenes/adiyat.jpg') as number,
  coverPage: 3,
  sheets: {
    file: require('../../../../assets/scenes/adiyat.pack') as number,
    places: { run: [0, 101300], sparks: [101300, 247726], dawn: [349026, 300162], dust: [649188, 286436], midst: [935624, 239048], barren: [1174672, 271906] },
  },
  places: places as unknown as SceneAssets['places'],
};
