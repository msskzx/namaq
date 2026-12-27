import type { SceneAssets } from './assets';
import places from './ukhdud.places.json';

export const ukhdud: SceneAssets = {
  sound: require('../../../../assets/scenes/ukhdud.m4a') as number,
  cover: require('../../../../assets/scenes/ukhdud.jpg') as number,
  coverPage: 28,
  sheets: {
    file: require('../../../../assets/scenes/ukhdud.pack') as number,
    places: { hall: [0, 215028], path: [215028, 138144], street: [353172, 240184], house: [593356, 271548], throne: [864904, 220776], cell: [1085680, 130776], peak: [1216456, 69428], boat: [1285884, 135756], plain: [1421640, 197744], city: [1619384, 281190], ditch: [1900574, 227288], glow: [2127862, 143378] },
  },
  places: places as unknown as SceneAssets['places'],
};
