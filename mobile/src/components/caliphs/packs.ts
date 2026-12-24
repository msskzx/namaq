import type { Pack } from '@shared/pack';
import places from './places.json';

export type PackKey = keyof typeof places;

const placesOf = (key: PackKey) => places[key] as unknown as Pack['places'];

export const PACKS: Record<PackKey, Pack> = {
  'abu-bakr': { file: require('../../../assets/caliphs/abu-bakr.pack') as number, places: placesOf('abu-bakr') },
  uthman: { file: require('../../../assets/caliphs/uthman.pack') as number, places: placesOf('uthman') },
  ali: { file: require('../../../assets/caliphs/ali.pack') as number, places: placesOf('ali') },
  umar: { file: require('../../../assets/caliphs/umar.pack') as number, places: placesOf('umar') },
};

export const COVERS: Record<PackKey, number> = {
  'abu-bakr': require('../../../assets/caliphs/abu-bakr.jpg') as number,
  uthman: require('../../../assets/caliphs/uthman.jpg') as number,
  ali: require('../../../assets/caliphs/ali.jpg') as number,
  umar: require('../../../assets/caliphs/umar.jpg') as number,
};
