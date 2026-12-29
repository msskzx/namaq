import type { ReactNode } from 'react';
import { View } from 'react-native';
import FitLine from '@/ui/FitLine';
import { Tap } from '@/ui/Tap';
import type { Palette } from '@/lib/theme';

export function Cell({ title, line, label, onPress, action, palette }: { title: string; line: string; label: string; onPress: () => void; action?: ReactNode; palette: Palette }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: palette.rule, borderRadius: 12, overflow: 'hidden' }}>
      <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
        style={({ pressed }) => ({ flex: 1, minHeight: CELL_HEIGHT, justifyContent: 'center', gap: 3, paddingHorizontal: 6, opacity: pressed ? 0.7 : 1 })}>
        <FitLine text={title} size={17} lineHeight={28} style={{ color: palette.ink, fontWeight: '700' }} />
        <FitLine text={line} size={14} lineHeight={22} style={{ color: palette.muted }} />
      </Tap>
      {action && <>
        <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: palette.rule }} />
        <View style={{ width: ACTION_WIDTH, alignItems: 'center' }}>{action}</View>
      </>}
    </View>
  );
}

const CELL_HEIGHT = 64;
const ACTION_WIDTH = 48;

export default function CellRow({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', gap: 8 }}>{children}</View>;
}
