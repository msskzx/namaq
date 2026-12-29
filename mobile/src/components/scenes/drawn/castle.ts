import type { SceneAssets } from './assets';
import places from './castle.places.json';

export const castle: SceneAssets = {
  sound: require('../../../../assets/scenes/castle.m4a') as number,
  cover: require('../../../../assets/scenes/castle.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/layers/castle.pack') as number,
    places: { afar: [0, 73466], beneath: [73466, 122198], waiting: [195664, 68364], keeper: [264028, 173134], hiding: [437162, 224090], keys: [661252, 277012], upper: [938264, 121724], doors: [1059988, 170642], room: [1230630, 105370], dark: [1336000, 65116], corridor: [1401116, 107908], ajar: [1509024, 43048], stairs: [1552072, 228694], inside: [1780766, 251014], wall: [2031780, 118270], road: [2150050, 194286] },
  },
  places: places as unknown as SceneAssets['places'],
};
