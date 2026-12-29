import type { SceneAssets } from './assets';
import places from './rain.places.json';

export const rain: SceneAssets = {
  sound: require('../../../../assets/scenes/rain.m4a') as number,
  cover: require('../../../../assets/scenes/rain.jpg') as number,
  coverPage: 8,
  sheets: {
    file: require('../../../../assets/scenes/layers/rain.pack') as number,
    places: { dry: [0, 413620], door: [413620, 404110], sky: [817730, 432424], six: [1250154, 405114], open: [1655268, 427372], flood: [2082640, 228648], part: [2311288, 955206], sun: [3266494, 381890] },
  },
  places: places as unknown as SceneAssets['places'],
};
