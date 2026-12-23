import type { Passage } from '@shared/bookText';
import Preserved from '@/ui/Preserved';
import type { Palette } from '@/lib/theme';

export default function IsnadText({ isnad, palette, selectable = true }: { isnad: Passage; palette: Palette; selectable?: boolean }) {
  return <Preserved inline passage={isnad} quran={palette.quote} selectable={selectable} style={{ color: palette.muted, fontSize: 15, lineHeight: 27, textAlign: 'right' }} />;
}
