import type { SceneAssets } from './assets';
import places from './qarad.places.json';

export const qarad: SceneAssets = {
  sound: require('../../../../assets/scenes/qarad.m4a') as number,
  cover: require('../../../../assets/scenes/qarad.jpg') as number,
  coverPage: 5,
  sheets: {
    file: require('../../../../assets/scenes/qarad.pack') as number,
    places: { pasture: [0, 190392], empty: [190392, 204448], hill: [394840, 243752], tree: [638592, 210704], gorge: [849296, 173710], cairns: [1023006, 219062], horn: [1242068, 158546], grove: [1400614, 210892], spear: [1611506, 177124], water: [1788630, 235040], pass: [2023670, 141060], skins: [2164730, 215332], night: [2380062, 145724], morning: [2525786, 189382] },
  },
  places: places as unknown as SceneAssets['places'],
};
