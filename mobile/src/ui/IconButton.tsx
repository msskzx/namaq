import { useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { ChevronRight, Search, X, type LucideProps } from 'lucide-react-native';
import { usePalette } from '@/lib/theme';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import { BUTTON_HEIGHT } from '@/ui/Button';
import { InCardRow } from '@/ui/cardContext';
import { useMarkIn } from '@/ui/motion';
import { buzz } from '@/lib/haptics';

type IconType = (props: LucideProps) => React.ReactNode;

export const ICON_BUTTON = {
  bar: { icon: 22, box: 44 },
  small: { icon: 18, box: 28 },
  round: { icon: 22, box: 44 },
  roundBig: { icon: 26, box: 56 },
} as const;
export const NAMED_HEIGHT = 48;
export const ICON_CENTRE = BUTTON_HEIGHT / 2;
export const roundCentre = (big = false) => ICON_BUTTON[big ? 'roundBig' : 'round'].box / 2;
const HIT = 8;
const NAME = { fontSize: 11, lineHeight: 20, marginVertical: -3 } as const;

type Look = {
  onPress: () => void;
  size?: 'bar' | 'small';
  tone?: 'muted' | 'ink' | 'green';
  on?: boolean;
  fill?: boolean;
  disabled?: boolean;
  dot?: boolean;
  expanded?: boolean;
  role?: 'button' | 'link';
};

type Props = Look & {
  Icon: IconType;
  name: string;
  label?: string;
  round?: boolean;
  big?: boolean;
  render?: (icon: { size: number; color: string; fill: string }) => React.ReactNode;
  centre?: number;
  iconLast?: boolean;
};

function FillGlyph({ Icon, on, size, color, tint }: { Icon: IconType; on: boolean; size: number; color: string; tint: string }) {
  const grown = useMarkIn(on);
  return (
    <>
      <Icon size={size} color={color} fill="none" strokeWidth={on ? 2.25 : 2} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, grown]}><Icon size={size} color={tint} fill={tint} strokeWidth={2.25} /></Animated.View>
    </>
  );
}

export default function IconButton({ Icon, name, label = name, onPress, size = 'bar', tone: given, on, fill = false, round = false, big = false, disabled, render, dot, expanded, role = 'button', centre = ICON_CENTRE, iconLast = false }: Props) {
  const palette = usePalette();
  const inRow = useContext(InCardRow);
  const tone = given ?? (inRow ? 'ink' : 'muted');
  const dims = round ? ICON_BUTTON[big ? 'roundBig' : 'round'] : ICON_BUTTON[size];
  const off = tone === 'ink' ? palette.ink : tone === 'green' ? palette.green : palette.muted;
  const lit = on ? (tone === 'green' ? palette.green : palette.accent) : off;
  const color = round ? palette.onAccent : lit;
  const nameColor = on ? palette.ink : palette.muted;
  const glyph = render ? render({ size: dims.icon, color, fill: round ? color : 'none' })
    : fill && !round ? <FillGlyph Icon={Icon} on={!!on} size={dims.icon} color={color} tint={palette.accent} />
    : <Icon size={dims.icon} color={color} fill={round ? color : 'none'} strokeWidth={on ? 2.25 : 2} />;
  const press = fill && !on ? () => { buzz(); onPress(); } : onPress;
  const small = !round && size === 'small';
  return (
    <Tap onPress={press} disabled={disabled} hitSlop={HIT} accessibilityRole={role} accessibilityLabel={label}
      accessibilityState={{ ...(on === undefined ? {} : { selected: on }), ...(expanded === undefined ? {} : { expanded }), ...(disabled ? { disabled } : {}) }}
      style={({ pressed }) => ({
        minWidth: small ? dims.box : 44, height: small ? dims.box : undefined, minHeight: small ? undefined : NAMED_HEIGHT,
        flexDirection: small ? (iconLast ? 'row-reverse' : 'row') : 'column', alignItems: 'center', justifyContent: small ? 'center' : 'flex-start', gap: small ? 4 : 2, paddingHorizontal: 4,
        paddingTop: small ? 0 : Math.max(0, centre - (round ? dims.box : dims.icon) / 2),
        opacity: disabled && !round ? 0.4 : pressed ? 0.6 : 1,
      })}>
      <View style={round ? { width: dims.box, height: dims.box, borderRadius: dims.box / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: disabled ? palette.rule : palette.accentFill, borderWidth: 1, borderColor: disabled ? palette.rule : palette.accent } : null}>
        {glyph}
        {dot && <View style={{ position: 'absolute', top: -2, end: -4, width: 7, height: 7, borderRadius: 4, backgroundColor: palette.accent }} />}
      </View>
      <Text numberOfLines={1} style={{ ...(small ? { fontSize: 13, lineHeight: 18 } : NAME), color: nameColor }}>{name}</Text>
    </Tap>
  );
}

const STANDARD = { close: X, search: Search, back: ChevronRight } as const;

export function StandardButton({ kind, label, onPress, size = 'bar', tone = 'muted', disabled }: Pick<Look, 'onPress' | 'size' | 'tone' | 'disabled'> & { kind: keyof typeof STANDARD; label: string }) {
  const palette = usePalette();
  const Icon = STANDARD[kind];
  const dims = ICON_BUTTON[size];
  const color = tone === 'ink' ? palette.ink : tone === 'green' ? palette.green : palette.muted;
  return (
    <Tap onPress={onPress} disabled={disabled} hitSlop={HIT} accessibilityRole="button" accessibilityLabel={label} accessibilityState={disabled ? { disabled } : {}}
      style={({ pressed }) => ({ width: dims.box, height: dims.box, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : pressed ? 0.6 : 1 })}>
      <Icon size={dims.icon} color={color} strokeWidth={2} />
    </Tap>
  );
}
