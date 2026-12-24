import type { SceneAssets } from './assets';
import places from './adiyat.places.json';

export const adiyat: SceneAssets = {
  sound: require('../../../../assets/scenes/adiyat.m4a') as number,
  cover: 4,
  stills: [
    require('../../../../assets/scenes/adiyat-1.jpg') as number,
    require('../../../../assets/scenes/adiyat-2.jpg') as number,
    require('../../../../assets/scenes/adiyat-3.jpg') as number,
    require('../../../../assets/scenes/adiyat-4.jpg') as number,
    require('../../../../assets/scenes/adiyat-5.jpg') as number,
    require('../../../../assets/scenes/adiyat-6.jpg') as number,
    require('../../../../assets/scenes/adiyat-7.jpg') as number,
    require('../../../../assets/scenes/adiyat-8.jpg') as number,
  ],
  sheets: {
    run: require('../../../../assets/scenes/adiyat-run.webp') as number,
    sparks: require('../../../../assets/scenes/adiyat-sparks.webp') as number,
    dawn: require('../../../../assets/scenes/adiyat-dawn.webp') as number,
    dust: require('../../../../assets/scenes/adiyat-dust.webp') as number,
    midst: require('../../../../assets/scenes/adiyat-midst.webp') as number,
    barren: require('../../../../assets/scenes/adiyat-barren.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
