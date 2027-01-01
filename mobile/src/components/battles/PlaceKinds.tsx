import { GuideHand, HAND_ROOM } from '@/components/HubGuide';
import { useGuiding } from '@/lib/guides';
import { ScrollView, View } from 'react-native';
import { MAP_KINDS, type KnownPlace, type PlaceMatch, type MapChoice, type MapKind } from '@shared/mapPlaces';
import { placeQuote } from '@shared/battles/places';
import { placeWords } from '@shared/hadith/reportText';
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import Chip from '@/ui/Chip';
import Preserved from '@/ui/Preserved';
import QuoteBar from '@/ui/QuoteBar';
import Reference from '@/ui/Reference';
import TapRow from '@/ui/TapRow';
import { CutWindow } from '@/ui/FadeCut';
import { sourcesOf } from '@/ui/SourceLine';
import { openPlace } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import { FEATURE_ICON } from '@/components/featureIcons';

const KIND_ICON = { battles: FEATURE_ICON.battles, ayat: FEATURE_ICON.mushaf, people: FEATURE_ICON.person } as const;
const KINDS = Object.keys(MAP_KINDS) as MapKind[];

export const choiceName = (choice: MapChoice | undefined) => (!choice ? 'الخريطة' : choice === 'all' ? 'كل المواضع' : MAP_KINDS[choice]);

export function KindRow({ first, picked, onPick, inset, palette }: { first?: { label: string; on: boolean; onPick: () => void }; picked: MapChoice | undefined; onPick: (choice: MapChoice) => void; inset: number; palette: Palette }) {
  const pointed = useGuiding('battle') && picked !== 'battles';
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" accessibilityRole="radiogroup" accessibilityLabel="ما يظهر على الخريطة"
      style={{ flexGrow: 0, marginHorizontal: -inset, ...(pointed && { marginBottom: -HAND_ROOM, zIndex: 1 }) }} contentContainerStyle={{ gap: 8, paddingHorizontal: inset, alignItems: 'flex-start', paddingBottom: pointed ? HAND_ROOM : 0 }}>
      {first && <Chip solid role="radio" label={first.label} Icon={KIND_ICON.people} on={first.on} palette={palette} onPress={first.onPick} />}
      <Chip solid role="radio" label="الكل" on={picked === 'all'} palette={palette} onPress={() => onPick('all')} />
      {KINDS.map(kind => (
        <View key={kind}>
          <Chip solid role="radio" label={MAP_KINDS[kind]} Icon={KIND_ICON[kind]} on={picked === kind} palette={palette} onPress={() => onPick(kind)} />
          {pointed && kind === 'battles' && <GuideHand step="battle" at="under" bubble />}
        </View>
      ))}
    </ScrollView>
  );
}

export const kindsLine = (place: KnownPlace) => place.kinds.map(kind => MAP_KINDS[kind]).join('، ');

export function PlaceCard({ place, height, peeks, palette }: { place: KnownPlace; height?: number; peeks: boolean; palette: Palette }) {
  const quote = placeQuote(place.refs);
  const words = (
    <TapRow hint="يفتح صفحة المكان" onPress={() => openPlace(place.name)} style={{ flexDirection: 'column', gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <Text style={{ flexShrink: 1, color: palette.ink, fontSize: 21, textAlign: 'right' }}>{place.name}</Text>
        <Text style={{ flexShrink: 0, color: palette.muted, fontSize: 14 }}>{kindsLine(place)}</Text>
      </View>
      {quote && <QuoteBar tone={palette.rule} palette={palette}><Preserved passage={placeWords(quote)} quran={palette.quote} style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }} /></QuoteBar>}
    </TapRow>
  );
  return (
    <Card palette={palette} gap={6} style={height ? { maxHeight: height, marginStart: 16, marginEnd: peeks ? 6 : 16, marginTop: 'auto' } : undefined}>
      {height ? <View style={{ flexShrink: 1, overflow: 'hidden' }}><CutWindow most={height - 92} fade={36} palette={palette} gap={6}>{words}</CutWindow></View> : words}
      <Reference sources={sourcesOf(uniqueSources(place.refs.map(citeSource)))} palette={palette} />
    </Card>
  );
}

export function PlaceRow({ place, onPick, palette }: { place: PlaceMatch; onPick: (name: string) => void; palette: Palette }) {
  const label = place.alias ? `${place.name} (${place.alias})` : place.name;
  return (
    <TapRow role={place.at ? 'button' : 'link'} label={label} onPress={() => (place.at ? onPick(place.name) : openPlace(place.name))}
      style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
      <Text style={{ flexShrink: 1, color: palette.ink, fontSize: 18, textAlign: 'right' }}>{label}</Text>
      <Text style={{ color: palette.muted, fontSize: 14 }}>{place.at ? kindsLine(place) : `${kindsLine(place)}، ليس على الخريطة`}</Text>
    </TapRow>
  );
}
