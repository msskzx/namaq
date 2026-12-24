import type { SceneAssets } from './assets';
import places from './dimad.places.json';

export const dimad: SceneAssets = {
  sound: require('../../../../assets/scenes/dimad.m4a') as number,
  cover: require('../../../../assets/scenes/dimad.jpg') as number,
  coverPage: 10,
  sheets: {
    file: require('../../../../assets/scenes/dimad.pack') as number,
    places: { wind: [0, 50808], lane: [50808, 50006], calm: [100814, 52022], shore: [152836, 146220], deep: [299056, 122990], sunrise: [422046, 170612], sarat: [592658, 58162], packs: [650820, 44796], door: [695616, 87272] },
  },
  places: places as unknown as SceneAssets['places'],
};
