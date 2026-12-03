import { View } from 'react-native';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import { MIN_TAP } from '@/ui/tapSize';
import { num } from '@shared/quran/arabicNumber';
import { washOf, type Palette } from '@/lib/palette';

const DOT = 28;
const SIDE = 6;
const KNOT = 12;

export function ThreadList({ palette, children }: { palette: Palette; children: React.ReactNode }) {
  return (
    <View>
      <View style={{ position: 'absolute', right: SIDE + DOT / 2 - 0.75, width: 1.5, top: 22, bottom: 22, backgroundColor: palette.rule }} />
      {children}
    </View>
  );
}

export function ThreadRow({ number, title, end, on, surface, palette, onPress }: {
  number?: number; title: string; end: string; on: boolean; surface: string; palette: Palette; onPress?: () => void;
}) {
  const small = number === undefined;
  const ring = on ? palette.accent : palette.rule;
  const look = { flexDirection: 'row' as const, alignItems: 'center' as const, minHeight: MIN_TAP, gap: 10, paddingVertical: 4, paddingRight: small ? SIDE + DOT + 10 : SIDE, paddingLeft: 6, borderRadius: 10,
    backgroundColor: on ? washOf(palette, 'accent') : undefined };
  const content = (
    <>
      {small
        ? <View style={{ position: 'absolute', right: SIDE + DOT / 2 - KNOT / 2, width: KNOT, height: KNOT, borderRadius: KNOT / 2, borderWidth: 1.5, borderColor: ring, backgroundColor: on ? palette.accent : surface }} />
        : (
          <View style={{ width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 1.5, borderColor: ring, backgroundColor: surface, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 14, color: on ? palette.accent : palette.muted }}>{num(number)}</Text>
          </View>
        )}
      <Text style={{ flex: 1, textAlign: 'right', fontSize: small ? 15 : 17, lineHeight: small ? 24 : 28, color: on ? palette.accent : small ? palette.muted : palette.ink }}>{title}</Text>
      <Text style={{ fontSize: 14, lineHeight: 24, color: on ? palette.accent : palette.muted }}>{end}</Text>
    </>
  );
  return onPress
    ? <TapRow onPress={onPress} selected={on} label={`${number === undefined ? '' : `${num(number)}. `}${title} ${end}`} style={look}>{content}</TapRow>
    : <View style={look}>{content}</View>;
}
