import type { SceneAssets } from './assets';
import places from './habbah.places.json';

export const habbah: SceneAssets = {
  sound: require('../../../../assets/scenes/habbah.m4a') as number,
  cover: require('../../../../assets/scenes/habbah.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/layers/habbah.pack') as number,
    places: { seed: [0, 149512], seven: [149512, 238570], hundred: [388082, 224848], field: [612930, 734602] },
  },
  places: places as unknown as SceneAssets['places'],
};
