import { View } from 'react-native';
import { ChevronRight, Search, X, type LucideProps } from 'lucide-react-native';
import { usePalette } from '@/lib/theme';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import { BUTTON_HEIGHT } from '@/ui/Button';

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
const NAME = { fontSize: 11, lineHeight: 14 } as const;

type Look = {
  onPress: () => void;
  size?: 'bar' | 'small';
  tone?: 'muted' | 'ink' | 'accent' | 'green';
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
  framed?: boolean;
};

export default function IconButton({ Icon, name, label = name, onPress, size = 'bar', tone = 'muted', on, fill = false, round = false, big = false, disabled, render, dot, expanded, role = 'button', centre = ICON_CENTRE, framed = false }: Props) {
  const palette = usePalette();
  const dims = round ? ICON_BUTTON[big ? 'roundBig' : 'round'] : ICON_BUTTON[size];
  const off = tone === 'ink' ? palette.ink : tone === 'accent' ? palette.accent : tone === 'green' ? palette.green : palette.muted;
  const lit = on ? (tone === 'green' ? palette.green : palette.accent) : off;
  const color = round ? palette.onAccent : lit;
  const filled = !round && on && fill ? palette.accent : 'none';
  const nameColor = on ? lit : framed ? palette.ink : palette.muted;
  const glyph = render ? render({ size: dims.icon, color, fill: round ? color : filled }) : <Icon size={dims.icon} color={color} fill={round ? color : filled} strokeWidth={on ? 2.25 : 2} />;
  const small = !round && size === 'small';
  return (
    <Tap onPress={onPress} disabled={disabled} hitSlop={HIT} accessibilityRole={role} accessibilityLabel={label}
      accessibilityState={{ ...(on === undefined ? {} : { selected: on }), ...(expanded === undefined ? {} : { expanded }), ...(disabled ? { disabled } : {}) }}
      style={({ pressed }) => ({
        minWidth: small ? dims.box : 44, height: small ? dims.box : undefined, minHeight: small ? undefined : NAMED_HEIGHT,
        flexDirection: small ? 'row' : 'column', alignItems: 'center', justifyContent: small ? 'center' : 'flex-start', gap: small ? 4 : 2, paddingHorizontal: framed ? 14 : 4,
        paddingTop: small ? 0 : Math.max(0, centre - (round ? dims.box : dims.icon) / 2), paddingBottom: framed ? 6 : 0,
        opacity: disabled && !round ? 0.4 : pressed ? 0.6 : 1,
      })}>
      {framed && <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, start: 0, end: 0, borderRadius: 12, borderWidth: 1, borderColor: palette.rule }} />}
      <View style={round ? { width: dims.box, height: dims.box, borderRadius: dims.box / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: disabled ? palette.rule : palette.accent } : null}>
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
  const color = tone === 'ink' ? palette.ink : tone === 'accent' ? palette.accent : tone === 'green' ? palette.green : palette.muted;
  return (
    <Tap onPress={onPress} disabled={disabled} hitSlop={HIT} accessibilityRole="button" accessibilityLabel={label} accessibilityState={disabled ? { disabled } : {}}
      style={({ pressed }) => ({ width: dims.box, height: dims.box, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : pressed ? 0.6 : 1 })}>
      <Icon size={dims.icon} color={color} strokeWidth={2} />
    </Tap>
  );
}
