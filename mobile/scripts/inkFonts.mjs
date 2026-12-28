import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const repo = new URL('../../', import.meta.url);
const APP_TEXT = ['mobile/src', 'shared'];
const QURAN_ONLY_SIGNS = /[ۖ-ۭ࣓-ࣿ]/;

export const INK_FONTS = [
  { family: 'Amiri', role: 'ui', file: 'mobile/assets/fonts/Amiri-Regular.ttf', corpus: APP_TEXT, skip: QURAN_ONLY_SIGNS },
  { family: 'Amiri-Bold', role: 'uiBold', file: 'mobile/assets/fonts/Amiri-Bold.ttf', corpus: APP_TEXT, skip: QURAN_ONLY_SIGNS },
  { family: 'KFGQPC Hafs', role: 'quran', file: 'mobile/assets/fonts/UthmanicHafs1Ver18.ttf', corpus: ['data/quran/hafsData_v18.json'] },
  { family: 'ArefRuqaa-Bold', role: 'poster', file: 'mobile/assets/fonts/ArefRuqaa-Bold.ttf', corpus: APP_TEXT, skip: QURAN_ONLY_SIGNS },
];

export function fontsFingerprint() {
  const hash = createHash('sha256');
  for (const font of INK_FONTS) hash.update(font.file).update('\0').update(readFileSync(new URL(font.file, repo))).update('\0');
  return hash.digest('hex').slice(0, 16);
}
