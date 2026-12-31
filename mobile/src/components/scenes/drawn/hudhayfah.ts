import type { SceneAssets } from './assets';
import places from './hudhayfah.places.json';

export const hudhayfah: SceneAssets = {
  sound: require('../../../../assets/scenes/hudhayfah.m4a') as number,
  cover: require('../../../../assets/scenes/hudhayfah.jpg') as number,
  coverPage: 9,
  sheets: {
    file: require('../../../../assets/scenes/layers/hudhayfah.pack') as number,
    places: { lamp: [0, 210244], camp: [210244, 141586], trench: [351830, 144342], ropes: [496172, 150708], valley: [646880, 103864], fire: [750744, 151764], bow: [902508, 231614], tents: [1134122, 156480], shelter: [1290602, 196648], dawn: [1487250, 184836] },
  },
  places: places as unknown as SceneAssets['places'],
};
