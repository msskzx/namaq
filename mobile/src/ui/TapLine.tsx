import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import { usePalette } from '@/lib/theme';

export default function TapLine({ text, label, onPress, hidden = false, disabled = false }: { text: string; label: string; onPress: () => void; hidden?: boolean; disabled?: boolean }) {
  const palette = usePalette();
  return (
    <Tap onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} style={{ opacity: hidden ? 0 : 1 }}>
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'center' }}>{text}</Text>
    </Tap>
  );
}
