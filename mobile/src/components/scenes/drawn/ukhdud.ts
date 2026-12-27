import type { SceneAssets } from './assets';
import places from './ukhdud.places.json';

export const ukhdud: SceneAssets = {
  sound: require('../../../../assets/scenes/ukhdud.m4a') as number,
  cover: require('../../../../assets/scenes/ukhdud.jpg') as number,
  coverPage: 27,
  sheets: {
    file: require('../../../../assets/scenes/ukhdud.pack') as number,
    places: { hall: [0, 215028], path: [215028, 138144], street: [353172, 240142], house: [593314, 271548], throne: [864862, 220776], cell: [1085638, 130776], peak: [1216414, 121404], boat: [1337818, 135756], plain: [1473574, 197744], city: [1671318, 281190], ditch: [1952508, 263598], mouth: [2216106, 185910], blazing: [2402016, 144006], glow: [2546022, 129566] },
  },
  places: places as unknown as SceneAssets['places'],
};
