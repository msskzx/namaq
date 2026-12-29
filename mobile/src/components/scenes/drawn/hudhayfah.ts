import type { SceneAssets } from './assets';
import places from './hudhayfah.places.json';

export const hudhayfah: SceneAssets = {
  sound: require('../../../../assets/scenes/hudhayfah.m4a') as number,
  cover: require('../../../../assets/scenes/hudhayfah.jpg') as number,
  coverPage: 9,
  sheets: {
    file: require('../../../../assets/scenes/layers/hudhayfah.pack') as number,
    places: { lamp: [0, 210190], camp: [210190, 141586], trench: [351776, 144342], ropes: [496118, 150708], valley: [646826, 103864], fire: [750690, 151764], bow: [902454, 231614], tents: [1134068, 156480], shelter: [1290548, 196648], dawn: [1487196, 184836] },
  },
  places: places as unknown as SceneAssets['places'],
};
