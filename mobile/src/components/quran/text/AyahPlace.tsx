import { Fragment, useContext } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { placeRuns, placesLabel } from '@shared/quran/branches';
import { SURAH_NAMES, surahName } from '@shared/quran/surahNames';
import { FEATURE_ICON } from '@/components/featureIcons';
import { useLinked } from '@/lib/linksOff';
import { readAyah } from '@/lib/openReader';
import { CARD, washOf, type Palette } from '@/lib/theme';
import { HeadPictures } from '@/ui/headArt';
import Ring from '@/ui/Ring';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import { useCopied } from '@/ui/copySlot';

export const PLACE_HEIGHT = 44;

export function PlaceName({ keys, note, palette }: { keys: string[]; note?: string; palette: Palette }) {
  useCopied(() => ({ kind: 'place', text: placesLabel(keys, SURAH_NAMES) }));
  return (
    <Text accessibilityRole="header" style={{ flexShrink: 1, color: palette.muted, fontSize: 16, lineHeight: 24, textAlign: 'right' }}>
      {placeRuns(keys).map((place, i) => (
        <Fragment key={place.surah}>
          {i > 0 ? '، ' : ''}<Text style={{ color: palette.ink, fontWeight: '700' }}>{surahName(place.surah)}</Text>{` ${place.ayat}`}
        </Fragment>
      ))}
      {note ? `، ${note}` : ''}
    </Text>
  );
}

export function PlaceBand({ children, edge = 0, square = false, style, palette }: { children: React.ReactNode; edge?: number; square?: boolean; style?: StyleProp<ViewStyle>; palette: Palette }) {
  const round = useContext(HeadPictures) && !square;
  return <View testID="ayah-place" {...({ dir: 'rtl' } as object)} style={[{ direction: 'rtl', flexDirection: 'row', alignItems: 'stretch', marginHorizontal: -edge, backgroundColor: washOf(palette, 'cardHead') }, round && { ...CARD, overflow: 'hidden' }, style]}>{children}</View>;
}

const ROW = { flexGrow: 1, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: PLACE_HEIGHT, paddingVertical: 6 } as const;

function BandRow({ pad, onPress, role, label, again = false, children }: { pad: number; onPress?: () => void; role?: 'button' | 'link'; label?: string; again?: boolean; children: React.ReactNode }) {
  const row = { ...ROW, paddingHorizontal: pad, ...(again ? { flexGrow: 0, flexShrink: 0 } : {}) };
  if (!onPress) return <View style={row}>{children}</View>;
  return <Tap onPress={onPress} accessible={!again} aria-hidden={again} accessibilityRole={again ? undefined : role} accessibilityLabel={label} style={({ pressed }) => ({ ...row, opacity: pressed ? 0.6 : 1 })}>{children}</Tap>;
}

export function PlaceHead({ label, open, pad = 12, palette }: { label: string; open?: { onPress: () => void; label: string }; pad?: number; palette: Palette }) {
  const linked = useLinked();
  const words = <Text style={{ flex: 1, color: open ? palette.ink : palette.muted, fontSize: 15, lineHeight: 24, textAlign: 'right' }}>{label}</Text>;
  return (
    <PlaceBand palette={palette}>
      {open && linked
        ? <BandRow pad={pad} onPress={open.onPress} role="link" label={open.label}>{words}<ChevronLeft size={18} color={palette.muted} /></BandRow>
        : <BandRow pad={pad}>{words}</BandRow>}
    </PlaceBand>
  );
}

export function SurahBand({ surah, says, ring = true, edge, palette }: { surah: number; says: string; ring?: boolean; edge: number; palette: Palette }) {
  return (
    <PlaceBand edge={edge} palette={palette}>
      <View style={{ ...ROW, paddingHorizontal: edge }}>
        {ring && <Ring palette={palette} size={26}><Text style={{ color: palette.muted, fontSize: 12 }}>{num(surah)}</Text></Ring>}
        <Text accessibilityRole="header" style={{ flex: 1, color: palette.ink, fontSize: 16, fontWeight: '700', textAlign: 'right' }}>{surahName(surah)}</Text>
        <Text style={{ color: palette.muted, fontSize: 13 }}>{says}</Text>
      </View>
    </PlaceBand>
  );
}

export default function AyahPlace({ keys, at = keys[0], read = 'tap', onRead = readAyah, label, role = 'button', note, mark, tool, aside, edge = 0, square, pad = 14, style, palette }: {
  keys: string[];
  at?: string;
  read?: 'tap' | 'cue' | 'none';
  onRead?: (key: string) => void;
  label?: string;
  role?: 'button' | 'link';
  note?: string;
  mark?: React.ReactNode;
  tool?: React.ReactNode;
  aside?: React.ReactNode;
  edge?: number;
  square?: boolean;
  pad?: number;
  style?: StyleProp<ViewStyle>;
  palette: Palette;
}) {
  const linked = useLinked();
  const shown = linked ? read : 'none';
  const cue = shown !== 'none' && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
    <Text style={{ color: palette.muted, fontSize: 13 }}>اقرأ</Text>
    <FEATURE_ICON.mushaf size={18} color={palette.muted} />
  </View>;
  const inside = <>
    <PlaceName keys={keys} note={note} palette={palette} />
    {mark}
    <View style={{ flex: 1 }} />
    {!tool && cue}
  </>;
  return (
    <PlaceBand edge={edge} square={square} style={style} palette={palette}>
      {shown === 'tap'
        ? <BandRow pad={pad} onPress={() => onRead(at)} role={role} label={label ?? `اقرأ ${placesLabel(keys, SURAH_NAMES)} في المصحف`}>{inside}</BandRow>
        : <BandRow pad={pad}>{inside}</BandRow>}
      {tool && <View style={{ justifyContent: 'center', paddingEnd: cue ? 0 : pad }}>{tool}</View>}
      {tool && cue && <BandRow pad={pad} again onPress={shown === 'tap' ? () => onRead(at) : undefined}>{cue}</BandRow>}
      {aside}
    </PlaceBand>
  );
}
