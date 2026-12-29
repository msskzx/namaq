import type { SceneAssets } from './assets';
import places from './dimad.places.json';

export const dimad: SceneAssets = {
  sound: require('../../../../assets/scenes/dimad.m4a') as number,
  cover: require('../../../../assets/scenes/dimad.jpg') as number,
  coverPage: 8,
  sheets: {
    file: require('../../../../assets/scenes/layers/dimad.pack') as number,
    places: { wind: [0, 73646], lane: [73646, 71610], calm: [145256, 75258], dusk: [220514, 38930], deep: [259444, 83796], sunrise: [343240, 227144], sarat: [570384, 85212], door: [655596, 117682] },
  },
  places: places as unknown as SceneAssets['places'],
};
