import { Fragment } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { placeRuns, placesLabel } from '@shared/quran/branches';
import { SURAH_NAMES, surahName } from '@shared/quran/surahNames';
import { FEATURE_ICON } from '@/components/featureIcons';
import { useLinked } from '@/lib/linksOff';
import { readAyah } from '@/lib/openReader';
import { washOf, type Palette } from '@/lib/theme';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';

export const PLACE_HEIGHT = 44;

export function PlaceName({ keys, note, palette }: { keys: string[]; note?: string; palette: Palette }) {
  return (
    <Text accessibilityRole="header" style={{ flexShrink: 1, color: palette.muted, fontSize: 16, lineHeight: 24, textAlign: 'right' }}>
      {placeRuns(keys).map((place, i) => (
        <Fragment key={place.surah}>
          {i > 0 ? '، ' : ''}<Text style={{ color: palette.ink, fontWeight: '700' }}>{surahName(place.surah)}</Text>{` ${place.ayat}`}
        </Fragment>
      ))}
      {note ? ` · ${note}` : ''}
    </Text>
  );
}

export default function AyahPlace({ keys, at = keys[0], read = 'tap', onRead = readAyah, label, role = 'button', note, mark, aside, edge = 0, pad = 14, style, palette }: {
  keys: string[];
  at?: string;
  read?: 'tap' | 'cue' | 'none';
  onRead?: (key: string) => void;
  label?: string;
  role?: 'button' | 'link';
  note?: string;
  mark?: React.ReactNode;
  aside?: React.ReactNode;
  edge?: number;
  pad?: number;
  style?: StyleProp<ViewStyle>;
  palette: Palette;
}) {
  const linked = useLinked();
  const shown = linked ? read : 'none';
  const row = { flexGrow: 1, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: PLACE_HEIGHT, paddingHorizontal: pad, paddingVertical: 6 } as const;
  const inside = <>
    <PlaceName keys={keys} note={note} palette={palette} />
    {mark}
    <View style={{ flex: 1 }} />
    {shown !== 'none' && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Text style={{ color: palette.muted, fontSize: 13 }}>اقرأ</Text>
      <FEATURE_ICON.mushaf size={18} color={palette.muted} />
    </View>}
  </>;
  return (
    <View {...({ dir: 'rtl' } as object)} style={[{ direction: 'rtl', flexDirection: 'row', alignItems: 'stretch', marginHorizontal: -edge, backgroundColor: washOf(palette, 'cardHead') }, style]}>
      {shown === 'tap'
        ? <Tap onPress={() => onRead(at)} accessibilityRole={role} accessibilityLabel={label ?? `اقرأ ${placesLabel(keys, SURAH_NAMES)} في المصحف`} style={({ pressed }) => ({ ...row, opacity: pressed ? 0.6 : 1 })}>{inside}</Tap>
        : <View style={row}>{inside}</View>}
      {aside}
    </View>
  );
}
