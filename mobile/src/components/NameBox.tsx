import { type ComponentProps, type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import Card from '@/ui/Card';
import { ICON_BUTTON, StandardButton } from '@/ui/IconButton';
import TapRow from '@/ui/TapRow';
import { CARD, type Palette } from '@/lib/theme';
import { nameMiddle, nameTone } from '@/lib/palette';

export default function NameBox({ palette, marked = false, middle = false, style, ...card }: Omit<ComponentProps<typeof Card>, 'node' | 'outline' | 'picked' | 'style'> & { marked?: boolean; middle?: boolean; style?: ViewStyle }) {
  return <Card {...card} palette={palette} node outline={marked ? palette.green : 'transparent'} style={[{ backgroundColor: middle ? nameMiddle(palette) : nameTone(palette, 'nameTap') }, style]} />;
}

export function NameWithClose({ palette, name, role, middle = false, onPress, onRemove, least, most, children }: { palette: Palette; name: string; role?: 'link' | 'button'; middle?: boolean; onPress?: () => void; onRemove: () => void; least?: number; most?: number; children: ReactNode }) {
  const room = { minHeight: 44, flexShrink: 1, flexGrow: 1, flexDirection: 'column' as const, justifyContent: 'center' as const, paddingVertical: 6, paddingHorizontal: 6 };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minWidth: least, maxWidth: most, paddingHorizontal: 6, borderRadius: CARD.borderRadius, backgroundColor: middle ? nameMiddle(palette) : nameTone(palette, 'nameTap') }}>
      {middle && <View style={{ width: ICON_BUTTON.small.box }} />}
      {onPress ? <TapRow role={role} label={name} onPress={onPress} style={{ ...room, alignItems: 'center' }}>{children}</TapRow> : <View style={room}>{children}</View>}
      <StandardButton kind="close" size="small" tone="ink" label={`إزالة ${name}`} onPress={onRemove} />
    </View>
  );
}
