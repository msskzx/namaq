import type { SceneAssets } from './assets';
import places from './ukhdud.places.json';

export const ukhdud: SceneAssets = {
  sound: require('../../../../assets/scenes/ukhdud.m4a') as number,
  cover: require('../../../../assets/scenes/ukhdud.jpg') as number,
  coverPage: 27,
  sheets: {
    file: require('../../../../assets/scenes/ukhdud.pack') as number,
    places: { hall: [0, 215028], path: [215028, 138144], street: [353172, 240184], house: [593356, 271548], throne: [864904, 220776], cell: [1085680, 130776], peak: [1216456, 121404], boat: [1337860, 135756], plain: [1473616, 197744], city: [1671360, 281190], ditch: [1952550, 243852], mouth: [2196402, 201076], blazing: [2397478, 175996], glow: [2573474, 129566] },
  },
  places: places as unknown as SceneAssets['places'],
};
