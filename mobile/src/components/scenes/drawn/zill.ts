import type { SceneAssets } from './assets';
import places from './zill.places.json';

export const zill: SceneAssets = {
  sound: require('../../../../assets/scenes/zill.m4a') as number,
  cover: require('../../../../assets/scenes/zill.jpg') as number,
  coverPage: 5,
  sheets: {
    file: require('../../../../assets/scenes/layers/zill.pack') as number,
    places: { shade: [0, 20276], sun: [20276, 136606], drawn: [156882, 293416], night: [450298, 16830], wind: [467128, 50810], alive: [517938, 264598] },
  },
  places: places as unknown as SceneAssets['places'],
};
