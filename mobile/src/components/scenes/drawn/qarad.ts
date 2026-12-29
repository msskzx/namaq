import type { SceneAssets } from './assets';
import places from './qarad.places.json';

export const qarad: SceneAssets = {
  sound: require('../../../../assets/scenes/qarad.m4a') as number,
  cover: require('../../../../assets/scenes/qarad.jpg') as number,
  coverPage: 5,
  sheets: {
    file: require('../../../../assets/scenes/layers/qarad.pack') as number,
    places: { pasture: [0, 190392], empty: [190392, 203762], hill: [394154, 244042], tree: [638196, 210704], gorge: [848900, 173710], cairns: [1022610, 219062], horn: [1241672, 158546], grove: [1400218, 210892], spear: [1611110, 177028], water: [1788138, 235040], pass: [2023178, 141060], skins: [2164238, 236912], night: [2401150, 145724], morning: [2546874, 189382] },
  },
  places: places as unknown as SceneAssets['places'],
};
