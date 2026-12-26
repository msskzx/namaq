import type { SceneAssets } from './assets';
import places from './castle.places.json';

export const castle: SceneAssets = {
  sound: require('../../../../assets/scenes/castle.m4a') as number,
  cover: require('../../../../assets/scenes/castle.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/castle.pack') as number,
    places: { far: [0, 92238], gate: [92238, 183486], keys: [275724, 277012], upper: [552736, 121724], doors: [674460, 170642], room: [845102, 105370], stairs: [950472, 228694], inside: [1179166, 251014], wall: [1430180, 200556], road: [1630736, 194286] },
  },
  places: places as unknown as SceneAssets['places'],
};
