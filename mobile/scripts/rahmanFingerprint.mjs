import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const repo = new URL('../../', import.meta.url);

export const DRAWN_FROM = [
  'shared/quran/scenes/rahman.ts',
  'shared/quran/scenes/rahmanText.ts',
  'shared/data/quran/rahmanHadith.json',
  'mobile/src/components/scenes/RahmanPage.tsx',
  'mobile/src/components/scenes/MercyGalaxy.tsx',
  'mobile/src/components/quran/text/AyahFlow.tsx',
  'mobile/src/components/quran/text/QuranLines.tsx',
  'mobile/src/ui/Preserved.tsx',
  'mobile/src/ui/Text.tsx',
  'mobile/src/lib/fonts.ts',
];

export function rahmanFingerprint() {
  const hash = createHash('sha256');
  for (const file of DRAWN_FROM) hash.update(file).update('\0').update(readFileSync(new URL(file, repo))).update('\0');
  return hash.digest('hex').slice(0, 16);
}
