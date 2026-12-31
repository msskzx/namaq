import type { SceneAssets } from './assets';
import places from './ukhdud.places.json';

export const ukhdud: SceneAssets = {
  sound: require('../../../../assets/scenes/ukhdud.m4a') as number,
  cover: require('../../../../assets/scenes/ukhdud.jpg') as number,
  coverPage: 27,
  sheets: {
    file: require('../../../../assets/scenes/layers/ukhdud.pack') as number,
    places: { hall: [0, 215108], path: [215108, 138144], street: [353252, 240184], house: [593436, 271548], throne: [864984, 221178], cell: [1086162, 130776], peak: [1216938, 121404], boat: [1338342, 135756], plain: [1474098, 197744], city: [1671842, 281190], ditch: [1953032, 263598], mouth: [2216630, 185910], blazing: [2402540, 144006], glow: [2546546, 129566] },
  },
  places: places as unknown as SceneAssets['places'],
};
