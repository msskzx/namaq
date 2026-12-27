import type { SceneAssets } from './assets';
import places from './itq.places.json';

export const itq: SceneAssets = {
  sound: require('../../../../assets/scenes/itq.m4a') as number,
  cover: require('../../../../assets/scenes/itq.jpg') as number,
  coverPage: 25,
  sheets: {
    file: require('../../../../assets/scenes/itq.pack') as number,
    places: { grove: [0, 172582], palmtop: [172582, 265518], foot: [438100, 144286], charity: [582386, 96936], gift: [679322, 139098], wall: [818420, 40572], bare: [858992, 102262], shoots: [961254, 210912], dug: [1172166, 125784], planted: [1297950, 204628], scale: [1502578, 119190], grown: [1621768, 214318] },
  },
  places: places as unknown as SceneAssets['places'],
};
