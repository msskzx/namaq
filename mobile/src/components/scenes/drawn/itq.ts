import type { SceneAssets } from './assets';
import places from './itq.places.json';

export const itq: SceneAssets = {
  sound: require('../../../../assets/scenes/itq.m4a') as number,
  cover: require('../../../../assets/scenes/itq.jpg') as number,
  coverPage: 25,
  sheets: {
    file: require('../../../../assets/scenes/itq.pack') as number,
    places: { grove: [0, 172582], palmtop: [172582, 265518], foot: [438100, 144286], charity: [582386, 96936], gift: [679322, 139098], wall: [818420, 48560], bare: [866980, 102262], shoots: [969242, 210912], dug: [1180154, 125784], planted: [1305938, 204628], scale: [1510566, 119190], grown: [1629756, 214318] },
  },
  places: places as unknown as SceneAssets['places'],
};
