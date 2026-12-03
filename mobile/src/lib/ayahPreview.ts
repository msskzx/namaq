import { mushafText } from '@shared/quran/mushafText';
import { normalizeWord } from '@shared/quran/normalize';
import { BOTH_KINDS_LIST, branchList } from './branchList';
import { ayahOf } from './branches';
import { compareTargetsOfAyah, type CompareTarget } from './compare';

export const PREVIEW_MAX = 10;

export function treePiecesOfAyah(key: string) {
  return branchList({ ...BOTH_KINDS_LIST, ayah: key }).slice(0, PREVIEW_MAX);
}

export function compareOfAyah(key: string): { target: CompareTarget; partner: string; words: { text: string; shared: boolean }[] }[] {
  const own = new Set((ayahOf(key)?.words ?? []).map(word => normalizeWord(word)));
  return compareTargetsOfAyah(key).slice(0, PREVIEW_MAX).map(target => {
    const partner = `${target.other}:${target.ayat[1]}`;
    const words = (ayahOf(partner)?.words ?? []).filter(word => !word.startsWith('﴿')).map(word => ({ text: mushafText(word), shared: own.has(normalizeWord(word)) }));
    return { target, partner, words };
  });
}

