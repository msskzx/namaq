import { DARK_SEA_KEY } from '../quran/scenes/darkSea';
import { RAHMAN_KEY } from '../quran/scenes/rahman';
import { UMAR_KEY } from './umar';

const OLDEST_FIRST: readonly string[] = [
  DARK_SEA_KEY, RAHMAN_KEY, UMAR_KEY, 'waqiah', 'abu-bakr', 'uthman', 'ali',
  'adiyat', 'shams', 'abasa', 'naziat', 'naba', 'qalam', 'hashr', 'qaf',
  'duha', 'inshiqaq', 'maeen', 'farsh', 'mahd',
  'falak', 'saba', 'zill', 'sahab', 'ibrahim', 'wadi', 'falaq', 'rabwah', 'habbah',
  'qamar', 'fulk',
  'dimad', 'hudaybiyah', 'trench', 'suraqah', 'rain', 'night', 'hijr', 'zawra', 'qiblah', 'jidh',
  'citron', 'ship', 'ghayth', 'river', 'sabeel',
  'salman', 'jiwar', 'sargh', 'haya', 'tasbih',
  'fatiha',
  'ikhlas',
  'subh',
  'nas',
  'castle',
  'hudhayfah',
  'ukhdud',
  'qarad',
  'itq',
  'tabuk',
];

export const SCENES_NEWEST_FIRST = [...OLDEST_FIRST].reverse();
