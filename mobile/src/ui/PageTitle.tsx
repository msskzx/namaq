import { Text } from '@/ui/Text';
import { usePalette } from '@/lib/theme';

export default function PageTitle({ text }: { text: string }) {
  const palette = usePalette();
  return <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 24, fontWeight: '700', lineHeight: 36, textAlign: 'right' }}>{text}</Text>;
}
