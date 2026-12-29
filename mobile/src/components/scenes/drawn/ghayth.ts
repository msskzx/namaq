import type { SceneAssets } from './assets';
import places from './ghayth.places.json';

export const ghayth: SceneAssets = {
  sound: require('../../../../assets/scenes/ghayth.m4a') as number,
  cover: require('../../../../assets/scenes/ghayth.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/layers/ghayth.pack') as number,
    places: { dry: [0, 546862], rain: [546862, 318576], pure: [865438, 609728], rock: [1475166, 532772], plain: [2007938, 442216], gives: [2450154, 621588], bare: [3071742, 481790], sheet: [3553532, 546958] },
  },
  places: places as unknown as SceneAssets['places'],
};
