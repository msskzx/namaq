import { View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import type { Palette } from '@/lib/theme';
import type { Way } from '@/lib/ways';
import ZoomOpen from '@/ui/ZoomOpen';

export const TILE_CELL = { flexBasis: '47%', flexGrow: 1 } as const;
export const TILE_THIRD = { flexBasis: '30%', flexGrow: 1 } as const;

export default function IconTile({ label, Icon, onPress, palette, wide = false, cell = false, third = false, line }: {
  label: string; Icon: (props: LucideProps) => React.ReactNode; onPress: () => void; palette: Palette;
  wide?: boolean;
  third?: boolean;
  cell?: boolean;
  line?: string;
}) {
  if (wide) return (
    <Card tile palette={palette} onPress={onPress} accessibilityRole="link" accessibilityLabel={line ? undefined : label}
      style={{ width: '100%', minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Icon size={30} color={palette.ink} strokeWidth={1.75} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{label}</Text>
        {line ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
      </View>
    </Card>
  );
  return (
    <Card tile palette={palette} gap={third ? 6 : 10} onPress={onPress} accessibilityRole="link" accessibilityLabel={line ? undefined : label}
      style={{ ...(cell ? { flexGrow: 1 } : third ? TILE_THIRD : TILE_CELL), ...(line ? { minHeight: 132 } : { height: third ? 92 : 112 }), alignItems: 'center', justifyContent: 'center', ...(third ? { paddingHorizontal: 4 } : {}) }}>
      <Icon size={third ? 26 : 30} color={palette.ink} strokeWidth={1.75} />
      <View style={{ gap: 2 }}>
        <Text style={{ color: palette.ink, fontSize: third ? 15 : 17, textAlign: 'center' }}>{label}</Text>
        {line ? <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 20, textAlign: 'center' }}>{line}</Text> : null}
      </View>
    </Card>
  );
}

export function ZoomTile({ way, ...tile }: { way: Way } & Omit<Parameters<typeof IconTile>[0], 'onPress' | 'cell'>) {
  return (
    <View style={tile.wide ? { width: '100%' } : tile.third ? TILE_THIRD : TILE_CELL}>
      <ZoomOpen way={way} fill>{open => <IconTile {...tile} cell onPress={open} />}</ZoomOpen>
    </View>
  );
}
