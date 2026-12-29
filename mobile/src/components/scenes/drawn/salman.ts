import type { SceneAssets } from './assets';
import places from './salman.places.json';

export const salman: SceneAssets = {
  sound: require('../../../../assets/scenes/salman.m4a') as number,
  cover: require('../../../../assets/scenes/salman.jpg') as number,
  coverPage: 2,
  sheets: {
    file: require('../../../../assets/scenes/layers/salman.pack') as number,
    places: { hall: [0, 122286], estate: [122286, 134626], church: [256912, 69208], door: [326120, 187506], sham: [513626, 113036], vault: [626662, 84514], lamp: [711176, 49980], mosul: [761156, 87446], nasibin: [848602, 96040], ammuriyah: [944642, 104074], promise: [1048716, 169838], wadi: [1218554, 132654] },
  },
  places: places as unknown as SceneAssets['places'],
};
