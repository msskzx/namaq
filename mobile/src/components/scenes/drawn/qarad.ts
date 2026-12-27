import type { SceneAssets } from './assets';
import places from './qarad.places.json';

export const qarad: SceneAssets = {
  sound: require('../../../../assets/scenes/qarad.m4a') as number,
  cover: require('../../../../assets/scenes/qarad.jpg') as number,
  coverPage: 5,
  sheets: {
    file: require('../../../../assets/scenes/qarad.pack') as number,
    places: { pasture: [0, 190392], empty: [190392, 203762], hill: [394154, 244406], tree: [638560, 210704], gorge: [849264, 173710], cairns: [1022974, 219062], horn: [1242036, 158546], grove: [1400582, 210892], spear: [1611474, 177028], water: [1788502, 235040], pass: [2023542, 141060], skins: [2164602, 236912], night: [2401514, 145724], morning: [2547238, 189382] },
  },
  places: places as unknown as SceneAssets['places'],
};
