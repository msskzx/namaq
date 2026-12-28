import type { SceneAssets } from './assets';
import places from './castle.places.json';

export const castle: SceneAssets = {
  sound: require('../../../../assets/scenes/castle.m4a') as number,
  cover: require('../../../../assets/scenes/castle.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/castle.pack') as number,
    places: { far: [0, 92238], gate: [92238, 183486], hiding: [275724, 201568], keys: [477292, 277012], upper: [754304, 121724], doors: [876028, 170642], room: [1046670, 105370], dark: [1152040, 65116], corridor: [1217156, 107908], ajar: [1325064, 43048], stairs: [1368112, 228694], inside: [1596806, 251014], caller: [1847820, 118432], road: [1966252, 194286] },
  },
  places: places as unknown as SceneAssets['places'],
};
