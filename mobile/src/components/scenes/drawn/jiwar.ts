import type { SceneAssets } from './assets';
import places from './jiwar.places.json';

export const jiwar: SceneAssets = {
  sound: require('../../../../assets/scenes/jiwar.m4a') as number,
  cover: require('../../../../assets/scenes/jiwar.jpg') as number,
  coverPage: 10,
  sheets: {
    file: require('../../../../assets/scenes/layers/jiwar.pack') as number,
    places: { lane: [0, 77004], road: [77004, 109786], hearth: [186790, 55906], makkah: [242696, 119882], room: [362578, 72084], court: [434662, 69990], council: [504652, 97882], knot: [602534, 82004], sky: [684538, 82654] },
  },
  places: places as unknown as SceneAssets['places'],
};
