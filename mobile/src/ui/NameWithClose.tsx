import type { ReactNode } from 'react';
import { View } from 'react-native';
import { X } from 'lucide-react-native';
import { Tap } from './Tap';
import TapRow from './TapRow';
import { CARD, type Palette } from '@/lib/theme';
import { nameMiddle, nameTone } from '@/lib/palette';

const CLOSE_WIDTH = 34;
const SPLIT = 2;

export default function NameWithClose({ palette, name, role, middle = false, onPress, onRemove, mark, least, most, children }: { palette: Palette; name: string; role?: 'link' | 'button'; middle?: boolean; onPress?: () => void; onRemove: () => void; mark?: ReactNode; least?: number; most?: number; children: ReactNode }) {
  const fill = { backgroundColor: middle ? nameMiddle(palette) : nameTone(palette, 'nameTap') };
  const room = { ...fill, minHeight: 44, flexShrink: 1, flexGrow: 1, flexDirection: 'column' as const, justifyContent: 'center' as const, paddingVertical: 6, paddingHorizontal: middle ? 3 : 8 };
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'stretch', gap: SPLIT, minWidth: least, maxWidth: most, borderRadius: CARD.borderRadius, overflow: 'hidden' }}>
        {onPress ? <TapRow role={role} label={name} onPress={onPress} style={{ ...room, alignItems: 'center' }}>{children}</TapRow> : <View style={room}>{children}</View>}
        <Tap onPress={onRemove} hitSlop={{ right: middle ? 5 : 10 }} accessibilityRole="button" accessibilityLabel={`إزالة ${name}`}
          style={({ pressed }) => ({ ...fill, width: CLOSE_WIDTH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
          <X size={18} color={palette.muted} />
        </Tap>
      </View>
      {mark && <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: CLOSE_WIDTH }}>{mark}</View>}
    </View>
  );
}
