import { Fragment } from 'react';
import { num } from '@shared/quran/arabicNumber';
import { ayahRuns } from '@shared/quran/ayahRuns';
import type { CopyPiece } from '@shared/copyText';
import { placesLabel } from '@shared/quran/branches';
import { SURAH_NAMES } from '@shared/quran/surahNames';
import { ayahText } from '@/lib/mushaf';
import { useCopied } from '@/ui/copySlot';

const placePiece = (keys: string[]): CopyPiece => ({ kind: 'place', text: placesLabel(keys, SURAH_NAMES) });
const wordsPiece = (keys: string[]): CopyPiece => ({ kind: 'ayah', text: keys.map(key => `${ayahText(key)} ${num(Number(key.split(':')[1]))}`).join(' ') });
export const ayatPieces = (keys: string[]) => ayahRuns(keys, key => key).flatMap(run => [placePiece(run), wordsPiece(run)]);

export function CopyPlace({ keys }: { keys: string[] }) {
  useCopied(() => placePiece(keys));
  return null;
}

function RunWords({ keys }: { keys: string[] }) {
  useCopied(() => wordsPiece(keys));
  return null;
}

export default function CopyAyat({ keys }: { keys: string[] }) {
  return <>{ayahRuns(keys, key => key).map(run => <Fragment key={run[0]}><CopyPlace keys={run} /><RunWords keys={run} /></Fragment>)}</>;
}
