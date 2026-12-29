import type { SceneAssets } from './assets';
import places from './ukhdud.places.json';

export const ukhdud: SceneAssets = {
  sound: require('../../../../assets/scenes/ukhdud.m4a') as number,
  cover: require('../../../../assets/scenes/ukhdud.jpg') as number,
  coverPage: 27,
  sheets: {
    file: require('../../../../assets/scenes/layers/ukhdud.pack') as number,
    places: { hall: [0, 215028], path: [215028, 138144], street: [353172, 240184], house: [593356, 271548], throne: [864904, 220776], cell: [1085680, 130776], peak: [1216456, 121404], boat: [1337860, 135756], plain: [1473616, 197744], city: [1671360, 281190], ditch: [1952550, 263598], mouth: [2216148, 185910], blazing: [2402058, 144006], glow: [2546064, 129566] },
  },
  places: places as unknown as SceneAssets['places'],
};
