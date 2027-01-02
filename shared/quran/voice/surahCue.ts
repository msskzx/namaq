import { SURAH_NAMES } from '../surahNames';
import { expectedSounds } from './spoken';

export const WORD_SURAH = 'سرت';
const MOON_LAM = /ال(?![ء-ي][\u064B-\u0650]?\u0651)/;
const SUKUN = '\u06E1';

const lettersOf = (surah: string) => {
  const name = surah.replace(/\u0652/g, SUKUN).replace(MOON_LAM, `ال${SUKUN}`);
  const spoken = expectedSounds(name.split(' ')).map(({ letter }) => letter).join('');
  return `${WORD_SURAH}${/ة\P{L}*$/u.test(name) ? `${spoken.slice(0, -1)}ه` : spoken}`.replace(/(.)\1+/gu, '$1');
};

let names: string[] | null = null;
export const surahNameLetters = () => (names ??= Object.values(SURAH_NAMES).map(lettersOf));
