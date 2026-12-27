import type { SceneAssets } from './assets';
import places from './tabuk.places.json';

export const tabuk: SceneAssets = {
  sound: require('../../../../assets/scenes/tabuk.m4a') as number,
  cover: require('../../../../assets/scenes/tabuk.jpg') as number,
  coverPage: 4,
  sheets: {
    file: require('../../../../assets/scenes/tabuk.pack') as number,
    places: { road: [0, 186254], garden: [186254, 247054], dates: [433308, 205962], camp: [639270, 171972], rope: [811242, 225798], storm: [1037040, 172406], mountains: [1209446, 179342], burd: [1388788, 219166], sea: [1607954, 207462], harvest: [1815416, 250848], town: [2066264, 273816], uhud: [2340080, 200746], homes: [2540826, 229312] },
  },
  places: places as unknown as SceneAssets['places'],
};
