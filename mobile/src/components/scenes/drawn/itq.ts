import type { SceneAssets } from './assets';
import places from './itq.places.json';

export const itq: SceneAssets = {
  sound: require('../../../../assets/scenes/itq.m4a') as number,
  cover: require('../../../../assets/scenes/itq.jpg') as number,
  coverPage: 25,
  sheets: {
    file: require('../../../../assets/scenes/layers/itq.pack') as number,
    places: { grove: [0, 172582], palmtop: [172582, 265518], foot: [438100, 144286], charity: [582386, 96936], gift: [679322, 140284], wall: [819606, 48560], bare: [868166, 102262], shoots: [970428, 210912], dug: [1181340, 125784], planted: [1307124, 193688], scale: [1500812, 119190], grown: [1620002, 214318] },
  },
  places: places as unknown as SceneAssets['places'],
};
