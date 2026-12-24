import type { SceneAssets } from './assets';
import places from './falak.places.json';

export const falak: SceneAssets = {
  sound: require('../../../../assets/scenes/falak.m4a') as number,
  cover: 6,
  stills: [
    require('../../../../assets/scenes/falak-1.jpg') as number,
    require('../../../../assets/scenes/falak-2.jpg') as number,
    require('../../../../assets/scenes/falak-3.jpg') as number,
    require('../../../../assets/scenes/falak-4.jpg') as number,
    require('../../../../assets/scenes/falak-5.jpg') as number,
    require('../../../../assets/scenes/falak-6.jpg') as number,
    require('../../../../assets/scenes/falak-7.jpg') as number,
    require('../../../../assets/scenes/falak-8.jpg') as number,
  ],
  sheets: {
    ground: require('../../../../assets/scenes/falak-ground.webp') as number,
    garden: require('../../../../assets/scenes/falak-garden.webp') as number,
    fruit: require('../../../../assets/scenes/falak-fruit.webp') as number,
    kinds: require('../../../../assets/scenes/falak-kinds.webp') as number,
    night: require('../../../../assets/scenes/falak-night.webp') as number,
    sun: require('../../../../assets/scenes/falak-sun.webp') as number,
    moon: require('../../../../assets/scenes/falak-moon.webp') as number,
    orbits: require('../../../../assets/scenes/falak-orbits.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
