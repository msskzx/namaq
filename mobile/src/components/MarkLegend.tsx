import { useState } from 'react';
import BandKey from '@/ui/BandKey';
import { markTone } from '@/lib/marks';
import type { Palette } from '@/lib/theme';
import { LIKENESS_SHORT, SHARED_SHORT, type Likeness } from '@shared/quran/wordMatch';
import HelpSheet from './HelpSheet';

export default function MarkLegend({ kinds, palette }: { kinds: Likeness[]; palette: Palette }) {
  const [open, setOpen] = useState(false);
  const toned = kinds.flatMap(kind => { const tone = markTone(palette, { kind }); return tone ? [{ kind, tone }] : []; });
  if (!toned.length) return null;
  const oneTone = toned.length > 1 && toned[0].kind === 'exact' && new Set(toned.map(item => item.tone)).size === 1;
  const items = oneTone ? [{ name: SHARED_SHORT, tone: toned[0].tone }] : toned.map(item => ({ name: LIKENESS_SHORT[item.kind], tone: item.tone })).filter((item, i, all) => all.findIndex(other => other.name === item.name && other.tone === item.tone) === i);
  return (
    <>
      <BandKey items={items} onPress={() => setOpen(true)} palette={palette} />
      <HelpSheet topic={open ? 'branches' : null} onClose={() => setOpen(false)} palette={palette} />
    </>
  );
}
