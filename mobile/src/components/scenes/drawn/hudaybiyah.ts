import type { SceneAssets } from './assets';
import places from './hudaybiyah.places.json';

export const hudaybiyah: SceneAssets = {
  sound: require('../../../../assets/scenes/hudaybiyah.m4a') as number,
  cover: require('../../../../assets/scenes/hudaybiyah.jpg') as number,
  coverPage: 6,
  sheets: {
    file: require('../../../../assets/scenes/layers/hudaybiyah.pack') as number,
    places: { tree: [0, 384590], camp: [384590, 437490], dry: [822080, 620034], rim: [1442114, 363944], pour: [1806058, 401786] },
  },
  places: places as unknown as SceneAssets['places'],
};
