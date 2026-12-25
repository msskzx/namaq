import { Fragment } from 'react';
import { num } from '@shared/quran/arabicNumber';
import { ayahRuns } from '@shared/quran/ayahRuns';
import { placesLabel } from '@shared/quran/branches';
import { SURAH_NAMES } from '@shared/quran/surahNames';
import { ayahText } from '@/lib/mushaf';
import { useCopied } from '@/ui/copySlot';

export function CopyPlace({ keys }: { keys: string[] }) {
  useCopied(() => ({ kind: 'place', text: placesLabel(keys, SURAH_NAMES) }));
  return null;
}

function RunWords({ keys }: { keys: string[] }) {
  useCopied(() => ({ kind: 'ayah', text: keys.map(key => `${ayahText(key)} ${num(Number(key.split(':')[1]))}`).join(' ') }));
  return null;
}

export default function CopyAyat({ keys }: { keys: string[] }) {
  return <>{ayahRuns(keys, key => key).map(run => <Fragment key={run[0]}><CopyPlace keys={run} /><RunWords keys={run} /></Fragment>)}</>;
}
