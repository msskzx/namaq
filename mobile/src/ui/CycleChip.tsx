import type { Palette } from '@/lib/theme';
import { Tap } from './Tap';
import { Text } from './Text';

export default function CycleChip({ label, text, onPress, palette, active }: { label: string; text: string; onPress: () => void; palette: Palette; active?: boolean }) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}
      style={{ minWidth: 44, height: 36, paddingHorizontal: 8, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: active ? palette.accent : palette.rule }}>
      <Text style={{ color: palette.ink, fontWeight: active ? '700' : 'normal', fontSize: 14, fontVariant: ['tabular-nums'], writingDirection: 'ltr' }}>{text}</Text>
    </Tap>
  );
}
