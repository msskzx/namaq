import type { SceneAssets } from './assets';
import places from './saba.places.json';

export const saba: SceneAssets = {
  sound: require('../../../../assets/scenes/saba.m4a') as number,
  cover: require('../../../../assets/scenes/saba.jpg') as number,
  coverPage: 0,
  sheets: {
    file: require('../../../../assets/scenes/layers/saba.pack') as number,
    places: { gardens: [0, 309288], flood: [309288, 502418], bitter: [811706, 226560], ruin: [1038266, 103936] },
  },
  places: places as unknown as SceneAssets['places'],
};
