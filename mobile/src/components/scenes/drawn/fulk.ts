import type { SceneAssets } from './assets';
import places from './fulk.places.json';

export const fulk: SceneAssets = {
  sound: require('../../../../assets/scenes/fulk.m4a') as number,
  cover: require('../../../../assets/scenes/fulk.jpg') as number,
  coverPage: 5,
  sheets: {
    file: require('../../../../assets/scenes/layers/fulk.pack') as number,
    places: { waves: [0, 270042], apart: [270042, 20564], covered: [290606, 60684], swallow: [351290, 69120], judi: [420410, 93928] },
  },
  places: places as unknown as SceneAssets['places'],
};
