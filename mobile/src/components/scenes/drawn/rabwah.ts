import type { SceneAssets } from './assets';
import places from './rabwah.places.json';

export const rabwah: SceneAssets = {
  sound: require('../../../../assets/scenes/rabwah.m4a') as number,
  cover: require('../../../../assets/scenes/rabwah.jpg') as number,
  coverPage: 4,
  sheets: {
    file: require('../../../../assets/scenes/layers/rabwah.pack') as number,
    places: { hill: [0, 906662], downpour: [906662, 171286], dew: [1077948, 40444], garden: [1118392, 782348], whirl: [1900740, 2078688], after: [3979428, 60602] },
  },
  places: places as unknown as SceneAssets['places'],
};
