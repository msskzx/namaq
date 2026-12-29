import type { SceneAssets } from './assets';
import places from './falak.places.json';

export const falak: SceneAssets = {
  sound: require('../../../../assets/scenes/falak.m4a') as number,
  cover: require('../../../../assets/scenes/falak.jpg') as number,
  coverPage: 6,
  sheets: {
    file: require('../../../../assets/scenes/layers/falak.pack') as number,
    places: { ground: [0, 173138], garden: [173138, 292072], fruit: [465210, 191142], kinds: [656352, 120354], night: [776706, 64600], sun: [841306, 79854], moon: [921160, 77580], orbits: [998740, 125092] },
  },
  places: places as unknown as SceneAssets['places'],
};
