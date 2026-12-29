import type { SceneAssets } from './assets';
import places from './hashr.places.json';

export const hashr: SceneAssets = {
  sound: require('../../../../assets/scenes/hashr.m4a') as number,
  cover: require('../../../../assets/scenes/hashr.jpg') as number,
  coverPage: 0,
  sheets: {
    file: require('../../../../assets/scenes/layers/hashr.pack') as number,
    places: { near: [0, 76126], far: [76126, 34632] },
  },
  places: places as unknown as SceneAssets['places'],
};
