import type { SceneAssets } from './assets';
import places from './dimad.places.json';

export const dimad: SceneAssets = {
  sound: require('../../../../assets/scenes/dimad.m4a') as number,
  cover: require('../../../../assets/scenes/dimad.jpg') as number,
  coverPage: 8,
  sheets: {
    file: require('../../../../assets/scenes/dimad.pack') as number,
    places: { wind: [0, 73646], lane: [73646, 71610], calm: [145256, 75258], shore: [220514, 192086], deep: [412600, 86824], sunrise: [499424, 227144], sarat: [726568, 85212], door: [811780, 117682] },
  },
  places: places as unknown as SceneAssets['places'],
};
