import type { SceneAssets } from './assets';
import places from './wadi.places.json';

export const wadi: SceneAssets = {
  sound: require('../../../../assets/scenes/wadi.m4a') as number,
  cover: 2,
  stills: [
    require('../../../../assets/scenes/wadi-1.jpg') as number,
    require('../../../../assets/scenes/wadi-2.jpg') as number,
    require('../../../../assets/scenes/wadi-3.jpg') as number,
    require('../../../../assets/scenes/wadi-4.jpg') as number,
    require('../../../../assets/scenes/wadi-5.jpg') as number,
    require('../../../../assets/scenes/wadi-6.jpg') as number,
  ],
  sheets: {
    valleys: require('../../../../assets/scenes/wadi-valleys.webp') as number,
    torrent: require('../../../../assets/scenes/wadi-torrent.webp') as number,
    furnace: require('../../../../assets/scenes/wadi-furnace.webp') as number,
    cast: require('../../../../assets/scenes/wadi-cast.webp') as number,
    stays: require('../../../../assets/scenes/wadi-stays.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
