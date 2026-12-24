import type { SceneAssets } from './assets';
import places from './rabwah.places.json';

export const rabwah: SceneAssets = {
  sound: require('../../../../assets/scenes/rabwah.m4a') as number,
  cover: require('../../../../assets/scenes/rabwah.jpg') as number,
  coverPage: 1,
  sheets: {
    file: require('../../../../assets/scenes/rabwah.pack') as number,
    places: { hill: [0, 72892], downpour: [72892, 111252], dew: [184144, 101922], garden: [286066, 66440], whirl: [352506, 179542], after: [532048, 54374] },
  },
  places: places as unknown as SceneAssets['places'],
};
