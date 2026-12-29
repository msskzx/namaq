import type { SceneAssets } from './assets';
import places from './trench.places.json';

export const trench: SceneAssets = {
  sound: require('../../../../assets/scenes/trench.m4a') as number,
  cover: require('../../../../assets/scenes/trench.jpg') as number,
  coverPage: 4,
  sheets: {
    file: require('../../../../assets/scenes/layers/trench.pack') as number,
    places: { dig: [0, 361416], days: [361416, 139442], strike: [500858, 107302], house: [608160, 181632], grain: [789792, 115444], pot: [905236, 147944], door: [1053180, 123592], spread: [1176772, 177710], rest: [1354482, 112402] },
  },
  places: places as unknown as SceneAssets['places'],
};
