import type { SceneAssets } from './assets';
import places from './wadi.places.json';

export const wadi: SceneAssets = {
  sound: require('../../../../assets/scenes/wadi.m4a') as number,
  cover: require('../../../../assets/scenes/wadi.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/wadi.pack') as number,
    places: { valleys: [0, 81374], torrent: [81374, 169068], furnace: [250442, 137030], cast: [387472, 172386], stays: [559858, 140778] },
  },
  places: places as unknown as SceneAssets['places'],
};
