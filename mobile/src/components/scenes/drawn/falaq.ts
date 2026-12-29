import type { SceneAssets } from './assets';
import places from './falaq.places.json';

export const falaq: SceneAssets = {
  sound: require('../../../../assets/scenes/falaq.m4a') as number,
  cover: require('../../../../assets/scenes/falaq.jpg') as number,
  coverPage: 7,
  sheets: {
    file: require('../../../../assets/scenes/layers/falaq.pack') as number,
    places: { split: [0, 310640], living: [310640, 448686], dawn: [759326, 207954], stars: [967280, 296398], rain: [1263678, 395660], orchard: [1659338, 350892], ripe: [2010230, 196348] },
  },
  places: places as unknown as SceneAssets['places'],
};
