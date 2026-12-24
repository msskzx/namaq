import type { SceneAssets } from './assets';
import places from './adiyat.places.json';

export const adiyat: SceneAssets = {
  sound: require('../../../../assets/scenes/adiyat.m4a') as number,
  cover: require('../../../../assets/scenes/adiyat.jpg') as number,
  coverPage: 4,
  sheets: {
    file: require('../../../../assets/scenes/adiyat.pack') as number,
    places: { run: [0, 145716], sparks: [145716, 61522], dawn: [207238, 173204], dust: [380442, 253212], midst: [633654, 119436], barren: [753090, 271906] },
  },
  places: places as unknown as SceneAssets['places'],
};
