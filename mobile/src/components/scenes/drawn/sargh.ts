import type { SceneAssets } from './assets';
import places from './sargh.places.json';

export const sargh: SceneAssets = {
  sound: require('../../../../assets/scenes/sargh.m4a') as number,
  cover: require('../../../../assets/scenes/sargh.jpg') as number,
  coverPage: 10,
  sheets: {
    file: require('../../../../assets/scenes/layers/sargh.pack') as number,
    places: { camp: [0, 137238], tent: [137238, 92474], city: [229712, 91772], saddles: [321484, 119296], valley: [440780, 508814], gate: [949594, 70652], homeward: [1020246, 113368] },
  },
  places: places as unknown as SceneAssets['places'],
};
