import type { SceneAssets } from './assets';
import places from './falaq.places.json';

export const falaq: SceneAssets = {
  sound: require('../../../../assets/scenes/falaq.m4a') as number,
  cover: 7,
  stills: [
    require('../../../../assets/scenes/falaq-1.jpg') as number,
    require('../../../../assets/scenes/falaq-2.jpg') as number,
    require('../../../../assets/scenes/falaq-3.jpg') as number,
    require('../../../../assets/scenes/falaq-4.jpg') as number,
    require('../../../../assets/scenes/falaq-5.jpg') as number,
    require('../../../../assets/scenes/falaq-6.jpg') as number,
    require('../../../../assets/scenes/falaq-7.jpg') as number,
    require('../../../../assets/scenes/falaq-8.jpg') as number,
  ],
  sheets: {
    split: require('../../../../assets/scenes/falaq-split.webp') as number,
    living: require('../../../../assets/scenes/falaq-living.webp') as number,
    dawn: require('../../../../assets/scenes/falaq-dawn.webp') as number,
    stars: require('../../../../assets/scenes/falaq-stars.webp') as number,
    rain: require('../../../../assets/scenes/falaq-rain.webp') as number,
    orchard: require('../../../../assets/scenes/falaq-orchard.webp') as number,
    ripe: require('../../../../assets/scenes/falaq-ripe.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
