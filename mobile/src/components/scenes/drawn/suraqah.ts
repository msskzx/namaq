import type { SceneAssets } from './assets';
import places from './suraqah.places.json';

export const suraqah: SceneAssets = {
  sound: require('../../../../assets/scenes/suraqah.m4a') as number,
  cover: require('../../../../assets/scenes/suraqah.jpg') as number,
  coverPage: 12,
  sheets: {
    file: require('../../../../assets/scenes/layers/suraqah.pack') as number,
    places: { scroll: [0, 492686] },
  },
  places: places as unknown as SceneAssets['places'],
};
