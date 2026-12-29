import type { SceneAssets } from './assets';
import places from './fatiha.places.json';

export const fatiha: SceneAssets = {
  sound: require('../../../../assets/scenes/fatiha.m4a') as number,
  cover: require('../../../../assets/scenes/fatiha.jpg') as number,
  coverPage: 23,
  sheets: {
    file: require('../../../../assets/scenes/layers/fatiha.pack') as number,
    places: { night: [0, 127614], early: [127614, 139650], dawn: [267264, 151926], day: [419190, 165412], roadEarly: [584602, 10900], roadDawn: [595502, 11422], roadDay: [606924, 11856] },
  },
  places: places as unknown as SceneAssets['places'],
};
