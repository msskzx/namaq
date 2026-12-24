import type { SceneAssets } from './assets';
import places from './adiyat.places.json';

export const adiyat: SceneAssets = {
  sound: require('../../../../assets/scenes/adiyat.m4a') as number,
  cover: require('../../../../assets/scenes/adiyat.jpg') as number,
  coverPage: 3,
  sheets: {
    file: require('../../../../assets/scenes/adiyat.pack') as number,
    places: { run: [0, 102914], sparks: [102914, 245962], dawn: [348876, 300162], dust: [649038, 286436], midst: [935474, 240542], barren: [1176016, 271906] },
  },
  places: places as unknown as SceneAssets['places'],
};
