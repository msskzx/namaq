import type { SceneAssets } from './assets';
import places from './waqiah.places.json';

export const waqiah: SceneAssets = {
  sound: require('../../../../assets/scenes/waqiah.m4a') as number,
  cover: 2,
  stills: [
    require('../../../../assets/scenes/waqiah-1.jpg') as number,
    require('../../../../assets/scenes/waqiah-2.jpg') as number,
    require('../../../../assets/scenes/waqiah-3.jpg') as number,
    require('../../../../assets/scenes/waqiah-4.jpg') as number,
    require('../../../../assets/scenes/waqiah-5.jpg') as number,
    require('../../../../assets/scenes/waqiah-6.jpg') as number,
    require('../../../../assets/scenes/waqiah-7.jpg') as number,
    require('../../../../assets/scenes/waqiah-8.jpg') as number,
  ],
  sheets: {
    dawn: require('../../../../assets/scenes/waqiah-dawn.webp') as number,
    sun: require('../../../../assets/scenes/waqiah-sun.webp') as number,
    crop: require('../../../../assets/scenes/waqiah-crop.webp') as number,
    dry: require('../../../../assets/scenes/waqiah-dry.webp') as number,
    rain: require('../../../../assets/scenes/waqiah-rain.webp') as number,
    salt: require('../../../../assets/scenes/waqiah-salt.webp') as number,
    fire: require('../../../../assets/scenes/waqiah-fire.webp') as number,
    still: require('../../../../assets/scenes/waqiah-still.webp') as number,
    paper: require('../../../../assets/scenes/waqiah-paper.webp') as number,
  },
  places: places as unknown as SceneAssets['places'],
};
