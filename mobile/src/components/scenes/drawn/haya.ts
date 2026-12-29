import type { SceneAssets } from './assets';
import places from './haya.places.json';

export const haya: SceneAssets = {
  sound: require('../../../../assets/scenes/haya.m4a') as number,
  cover: require('../../../../assets/scenes/haya.jpg') as number,
  coverPage: 5,
  sheets: {
    file: require('../../../../assets/scenes/layers/haya.pack') as number,
    places: { rooms: [0, 139224], door: [139224, 110388], fronds: [249612, 117934], ring: [367546, 96368] },
  },
  places: places as unknown as SceneAssets['places'],
};
