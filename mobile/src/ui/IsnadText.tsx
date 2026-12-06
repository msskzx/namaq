import type { Passage } from '@shared/bookText';
import Preserved from '@/ui/Preserved';
import type { Palette } from '@/lib/theme';

export default function IsnadText({ isnad, palette }: { isnad: Passage; palette: Palette }) {
  return <Preserved passage={isnad} quran={palette.quote} style={{ color: palette.muted, fontSize: 15, lineHeight: 27, textAlign: 'right' }} />;
}
