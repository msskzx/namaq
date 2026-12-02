import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';

export default function IsnadText({ isnad, palette }: { isnad: string; palette: Palette }) {
  return <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 27, textAlign: 'right' }}>{isnad}</Text>;
}
