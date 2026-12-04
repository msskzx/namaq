import { useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useLocalSearchParams } from 'expo-router';
import { atlasStops, atStop, battlesAt, rulerMarks, screenBox, stopPins, type AtlasStop } from '@shared/battles/atlas';
import { UNDATED_TITLE, yearTitle } from '@shared/battles/timeline';
import { searchBattles, type AppBattle } from '@shared/battles/battle';
import { quotedPlace } from '@shared/battles/places';
import { battleCardSources, placeSources } from '@shared/drawingCards';
import { num } from '@shared/quran/arabicNumber';
import { holdsTerms } from '@shared/quran/searchAll';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import Sheet from '@/ui/Sheet';
import TapRow from '@/ui/TapRow';
import OpenButton from '@/ui/OpenButton';
import QuoteBar from '@/ui/QuoteBar';
import EdgeBar from '@/ui/EdgeBar';
import DrawerSheet, { type DrawerRest } from '@/ui/DrawerSheet';
import Reference from '@/ui/Reference';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { sourcesOf } from '@/ui/SourceLine';
import { usePalette, type Palette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back, goTo } from '@/lib/ways';
import { BATTLES } from '@/lib/battles';
import BattleMap from '@/components/battles/BattleMap';
import YearRuler from '@/components/battles/YearRuler';

const PIN_ROOM = 12;
const PEEK = 96;
const LEGEND = 28;

const openBattle = (slug: string) => goTo({ pathname: '/battle', params: { slug } });
const stopTitle = (stop: AtlasStop) => (stop === 'undated' ? UNDATED_TITLE : yearTitle(stop));
const yearLine = (battle: Pick<AppBattle, 'year'>) => (battle.year ? `${yearTitle(battle.year.value)} للهجرة` : '');
const stopOf = (battle: Pick<AppBattle, 'year'>): AtlasStop => (typeof battle.year?.value === 'number' ? battle.year.value : 'undated');

function BattleRow({ battle, onPress, palette }: { battle: AppBattle; onPress?: () => void; palette: Palette }) {
  return (
    <TapRow role={onPress ? 'button' : 'link'} label={onPress ? battle.name : `افتح ${battle.name}`} onPress={onPress ?? (() => openBattle(battle.slug))}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <View style={{ flexShrink: 1 }}>
        <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{battle.name}</Text>
        {yearLine(battle) ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{yearLine(battle)}</Text> : null}
      </View>
      {!battle.place && <Text style={{ color: palette.muted, fontSize: 13 }}>لا موضع</Text>}
    </TapRow>
  );
}

function AtlasBattle({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const said = battle.place?.refs.find(ref => ref.text && quotedPlace(ref.cite));
  return (
    <EdgeBar tone={battle.place ? palette.accent : palette.rule} width={2} gap={4}>
      <Text style={{ color: palette.ink, fontSize: 21, textAlign: 'right' }}>{battle.name}</Text>
      {said ? <QuoteBar pieces={[{ text: said.text, name: false }]} tone={palette.rule} size={16} palette={palette} /> : null}
      {!battle.place && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>لم يعيّن كتاب موضعها، فلا دبوس لها</Text>}
      <View style={{ alignItems: 'flex-start' }}>
        <OpenButton label={`افتح ${battle.name}`} onPress={() => openBattle(battle.slug)} palette={palette} />
      </View>
      <Reference sources={sourcesOf(battleCardSources(battle))} palette={palette} />
    </EdgeBar>
  );
}

function PlaceSheet({ battles, onClose, palette }: { battles: AppBattle[]; onClose: () => void; palette: Palette }) {
  const places = [...new Set(battles.map(battle => battle.place!.name))];
  return (
    <Sheet open={battles.length > 0} onClose={onClose} palette={palette}>
      {battles.length ? (
        <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          {places.map((place, i) => {
            const here = battles.filter(battle => battle.place!.name === place);
            return (
              <View key={place} style={{ gap: 6, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: palette.rule }}>
                <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 22, textAlign: 'right' }}>{place}</Text>
                {here.map(battle => (
                  <View key={battle.slug} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <View style={{ flexShrink: 1 }}>
                      <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{battle.name}</Text>
                      {yearLine(battle) ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{yearLine(battle)}</Text> : null}
                    </View>
                    <OpenButton label={`افتح ${battle.name}`} onPress={() => { onClose(); openBattle(battle.slug); }} palette={palette} />
                  </View>
                ))}
                <Reference sources={sourcesOf(placeSources(here.slice(0, 1)))} palette={palette} />
              </View>
            );
          })}
        </View>
      ) : <View />}
    </Sheet>
  );
}

function Legend({ palette }: { palette: Palette }) {
  const dot = (color: string) => <Svg width={9} height={9}><Circle cx={4.5} cy={4.5} r={4.5} fill={color} /></Svg>;
  return (
    <View accessible={false} style={{ flexDirection: 'row', gap: 16, paddingHorizontal: 16 }}>
      {[[palette.accent, 'مواضع السنة المختارة'], [palette.muted, 'مواضع أخرى']].map(([color, text]) => (
        <View key={text} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {dot(color)}
          <Text style={{ color: palette.muted, fontSize: 13 }}>{text}</Text>
        </View>
      ))}
    </View>
  );
}

export default function AtlasScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [barsEnd, setBarsEnd] = useState(0);
  const params = useLocalSearchParams<{ year?: string; place?: string; at?: string }>();
  const stops = useMemo(() => atlasStops(BATTLES), []);
  const marks = useMemo(() => rulerMarks(stops), [stops]);
  const [stop, setStop] = useState<AtlasStop>(stops[0]);
  const [query, setQuery] = useState('');
  const [sheet, setSheet] = useState<AppBattle[]>([]);
  const [rest, setRest] = useState<DrawerRest>('half');
  useAdjustOn([params.year, params.place, params.at, stops], () => {
    setQuery('');
    const at = params.place ? BATTLES.find(battle => battle.place?.name === params.place) : undefined;
    const to = at ? stopOf(at) : params.year && stops.includes(Number(params.year)) ? Number(params.year) : undefined;
    if (to !== undefined) setStop(to);
    if (at) setSheet(battlesAt(BATTLES, [at.place!.name], to!));
  });
  const low = Math.round(size.height * 0.56);
  const floor = size.height - bottom - PEEK;
  const mapEnd = (rest === 'down' ? floor : low) - LEGEND;
  const box = useMemo(() => (size.width && barsEnd ? screenBox(BATTLES, { width: size.width, height: size.height, top: barsEnd, bottom: mapEnd - PIN_ROOM }) : undefined),
    [size.width, size.height, barsEnd, mapEnd]);
  const pins = useMemo(() => stopPins(BATTLES, stop), [stop]);
  const found = useMemo(() => searchBattles(BATTLES, query), [query]);
  const foundPlaces = useMemo(() => {
    const typed = query.trim();
    if (!typed) return [];
    const last = new Map<string, AppBattle>();
    for (const battle of BATTLES) if (battle.place && holdsTerms(battle.place.name, typed)) last.set(battle.place.name, battle);
    return [...last.values()];
  }, [query]);
  const foundYear = useMemo(() => {
    const typed = Number(query.trim().replace(/^السنة\s*/, '').replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)));
    return query.trim() && stops.includes(typed) ? typed : undefined;
  }, [query, stops]);
  const battles = BATTLES.filter(battle => atStop(battle, stop));
  const unplaced = battles.every(battle => !battle.place);
  const showPlace = (names: string[]) => setSheet(battlesAt(BATTLES, names, stop));
  const pickFound = (battle: AppBattle) => {
    setQuery('');
    if (!battle.place) return openBattle(battle.slug);
    const to = stopOf(battle);
    setStop(to);
    setSheet(battlesAt(BATTLES, [battle.place.name], to));
  };
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper, overflow: 'hidden' }} onLayout={event => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
      {box && <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
        <BattleMap places={pins} box={box} room={{ top: barsEnd, bottom: mapEnd }} palette={palette} onPin={showPlace} />
      </View>}
      {barsEnd > 0 && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: mapEnd, gap: 8 }}>
        {unplaced && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right', paddingHorizontal: 16 }}>لم يعيّن كتاب موضع شيء من هذه السنة، فلا دبوس مضيء</Text>}
        <Legend palette={palette} />
      </View>}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: palette.paper }} onLayout={event => setBarsEnd(Math.round(event.nativeEvent.layout.height))}>
        <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الخرائط', label: 'ابحث في الخرائط' }} />
      </View>
      {size.height > 0 && barsEnd > 0 && (
        <DrawerSheet low={low} high={barsEnd} floor={floor} bottom={bottom} raised={query.trim() !== ''} onRest={setRest} palette={palette}>
          {query.trim() ? (
            found.length || foundPlaces.length || foundYear
              ? <View style={{ gap: 6 }}>
                {foundYear ? <TapRow role="button" label={`السنة ${num(foundYear)} للهجرة`} onPress={() => { setQuery(''); setStop(foundYear); }}>
                  <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{`السنة ${num(foundYear)}`}<Text style={{ color: palette.muted, fontSize: 14 }}> للهجرة</Text></Text>
                </TapRow> : null}
                {foundPlaces.length > 0 && <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>المواضع</Text>}
                {foundPlaces.map(battle => (
                  <TapRow key={battle.place!.name} role="button" label={battle.place!.name} onPress={() => pickFound(battle)}>
                    <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{battle.place!.name}</Text>
                  </TapRow>
                ))}
                {found.length > 0 && <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>الغزوات والمعارك</Text>}
                {found.map(battle => <BattleRow key={battle.slug} battle={battle} onPress={() => pickFound(battle)} palette={palette} />)}
              </View>
              : <Empty text="لا سنة ولا موضع ولا غزوة بهذا الاسم" palette={palette} />
          ) : <>
            <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 28, textAlign: 'right' }}>
              {stopTitle(stop)}{stop !== 'undated' && <Text style={{ color: palette.muted, fontSize: 15 }}> للهجرة</Text>}
            </Text>
            <YearRuler marks={marks} picked={stop} onPick={setStop} palette={palette} />
            {battles.map(battle => <AtlasBattle key={battle.slug} battle={battle} palette={palette} />)}
          </>}
        </DrawerSheet>
      )}
      <PlaceSheet battles={sheet} onClose={() => setSheet([])} palette={palette} />
    </View>
  );
}
