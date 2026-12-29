import type { SceneAssets } from './assets';
import places from './waqiah.places.json';

export const waqiah: SceneAssets = {
  sound: require('../../../../assets/scenes/waqiah.m4a') as number,
  cover: require('../../../../assets/scenes/waqiah.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/layers/waqiah.pack') as number,
    places: { dawn: [0, 24146], sun: [24146, 28612], crop: [52758, 1040642], dry: [1093400, 286530], rain: [1379930, 251562], salt: [1631492, 85618], fire: [1717110, 134762], still: [1851872, 25308], paper: [1877180, 4848] },
  },
  places: places as unknown as SceneAssets['places'],
};
