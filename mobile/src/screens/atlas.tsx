import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useLocalSearchParams } from 'expo-router';
import { atlasStops, atStop, battlesAt, rulerMarks, screenBox, stopPins, type AtlasStop } from '@shared/battles/atlas';
import { dotKind, yearTitle, type DotKind } from '@shared/battles/timeline';
import { courseLine, searchBattles, type AppBattle } from '@shared/battles/battle';
import { quotedPlace } from '@shared/battles/places';
import { yearPlaceSources } from '@shared/drawingCards';
import { num } from '@shared/quran/arabicNumber';
import { holdsTerms } from '@shared/quran/searchAll';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import TapRow from '@/ui/TapRow';
import QuoteBar from '@/ui/QuoteBar';
import EdgeBar from '@/ui/EdgeBar';
import DrawerSheet, { type DrawerRest, type DrawerSpot } from '@/ui/DrawerSheet';
import { HERE_SAID, hereRow } from '@/ui/hereRow';
import Reference from '@/ui/Reference';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { isWide } from '@/ui/column';
import { sourcesOf } from '@/ui/SourceLine';
import { usePalette, type Palette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back, openBattle } from '@/lib/ways';
import { BATTLES } from '@/lib/battles';
import BattleMap from '@/components/battles/BattleMap';
import YearRuler, { stopTitle } from '@/components/battles/YearRuler';
import { ArmyNumbers, isBigBattle, KindDot, Legend as KindLegend } from '@/components/battles/BattleTimeline';

const PIN_ROOM = 12;
const PEEK = 96;
const LEGEND = 28;
const DRAWER_PAD = 16;
const KINDS = (['ghazwah', 'sariyyah', 'battle'] as const).filter((kind: DotKind) => BATTLES.some(battle => dotKind(battle.kind?.value) === kind));

type Found = { stop: AtlasStop; slugs: string[]; places: string[] };

const yearLine = (battle: Pick<AppBattle, 'year'>) => (battle.year ? `${yearTitle(battle.year.value)} للهجرة` : '');
const stopOf = (battle: Pick<AppBattle, 'year'>): AtlasStop => (typeof battle.year?.value === 'number' ? battle.year.value : 'undated');

const NO_PLACE = 'لا موضع';

function BattleRow({ battle, onPress, palette }: { battle: AppBattle; onPress?: () => void; palette: Palette }) {
  return (
    <TapRow role={onPress ? 'button' : 'link'} label={onPress ? battle.name : `افتح ${battle.name}`} onPress={onPress ?? (() => openBattle(battle.slug))}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <View style={{ flexShrink: 1 }}>
        <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{battle.name}</Text>
        {yearLine(battle) ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{yearLine(battle)}</Text> : null}
      </View>
      {!battle.place && <Text style={{ color: palette.muted, fontSize: 13 }}>{NO_PLACE}</Text>}
    </TapRow>
  );
}

function AtlasBattle({ battle, here, onSpot, palette }: { battle: AppBattle; here: boolean; onSpot: (y: number) => void; palette: Palette }) {
  const said = battle.place?.refs.find(ref => ref.text && quotedPlace(ref.cite));
  const mark = hereRow(palette, here, { padding: DRAWER_PAD, label: battle.name });
  return (
    <View style={[mark.style, { marginHorizontal: -DRAWER_PAD, paddingVertical: here ? 8 : 0 }]} onLayout={event => onSpot(event.nativeEvent.layout.y)}>
    <EdgeBar tone={battle.place ? palette.accent : palette.rule} width={2} gap={4}>
      <TapRow hint={here ? `${HERE_SAID}، يفتح المعركة` : 'يفتح المعركة'} onPress={() => openBattle(battle.slug)} style={{ flexDirection: 'column', gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <KindDot battle={battle} palette={palette} />
          <Text style={{ flexShrink: 1, color: palette.ink, fontSize: isBigBattle(battle) ? 23 : 21, textAlign: 'right' }}>{battle.name}</Text>
          {!battle.place && <Text style={{ color: palette.muted, fontSize: 13 }}>{NO_PLACE}</Text>}
        </View>
        {said ? <QuoteBar pieces={[{ text: said.text, name: false }]} tone={palette.rule} size={16} palette={palette} /> : null}
        {battle.moments.length ? <Text style={{ color: palette.amber, fontSize: 14, textAlign: 'right' }}>{courseLine(battle)}</Text> : null}
      </TapRow>
      <ArmyNumbers battle={battle} palette={palette} />
      <Reference sources={sourcesOf(yearPlaceSources(battle))} palette={palette} />
    </EdgeBar>
    </View>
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
  const [found, setFound] = useState<Found>();
  const [spot, setSpot] = useState<DrawerSpot>();
  const [rest, setRest] = useState<DrawerRest>('half');
  const wide = isWide(size.width, size.height);
  const panelW = wide ? Math.min(400, Math.round(size.width * 0.36)) : 0;
  const low = Math.round(size.height * 0.56);
  const floor = size.height - bottom - PEEK;
  const mapEnd = wide ? size.height - bottom - LEGEND - 8 : (rest === 'down' ? floor : low) - LEGEND;
  const box = useMemo(() => (size.width && barsEnd ? screenBox(BATTLES, { width: size.width - panelW, height: size.height, top: barsEnd, bottom: mapEnd - PIN_ROOM }) : undefined),
    [size.width, size.height, barsEnd, mapEnd, panelW]);
  const pins = useMemo(() => stopPins(BATTLES, stop), [stop]);
  const matches = useMemo(() => searchBattles(BATTLES, query), [query]);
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
  const unplaced = stop !== 'undated' && battles.every(battle => !battle.place);
  const pickStop = (to: AtlasStop) => { setStop(to); setFound(undefined); };
  const spots = useRef(new Map<string, number>());
  const panel = useRef<ComponentRef<typeof ScrollView>>(null);
  useOnChange([spot], () => { if (wide && spot) panel.current?.scrollTo({ y: Math.max(0, spot.y - 12), animated: true }); });
  const find = (to: AtlasStop, here: AppBattle[]) => {
    setQuery('');
    setStop(to);
    const y = to === stop && here.length ? (here[0] === battles[0] ? 0 : spots.current.get(here[0].slug)) : undefined;
    if (y !== undefined) setSpot({ y });
    setFound({ stop: to, slugs: here.map(battle => battle.slug), places: [...new Set(here.flatMap(battle => (battle.place ? [battle.place.name] : [])))] });
  };
  const findPlaces = (names: string[]) => {
    const to = stopOf(battlesAt(BATTLES, names, stop)[0]);
    find(to, battlesAt(BATTLES, names, to).filter(battle => atStop(battle, to)));
  };
  const pickFound = (battle: AppBattle) => find(stopOf(battle), [battle]);
  const shown = found?.stop === stop ? found : undefined;
  const lookedUp = useMemo(() => pins.map(pin => (shown?.places.includes(pin.name) ? { ...pin, look: 'found' as const } : pin)), [pins, shown]);
  const firstFound = battles.find(battle => shown?.slugs.includes(battle.slug));
  useAdjustOn([params.year, params.place, params.at, stops], () => {
    setQuery('');
    const at = params.place ? BATTLES.find(battle => battle.place?.name === params.place) : undefined;
    const to = at ? stopOf(at) : params.year && stops.includes(Number(params.year)) ? Number(params.year) : undefined;
    if (at) findPlaces([at.place!.name]);
    else if (to !== undefined) pickStop(to);
  });
  const list = (
    <>
          {query.trim() ? (
            matches.length || foundPlaces.length || foundYear
              ? <View style={{ gap: 6 }}>
                {foundYear ? <TapRow role="button" label={`السنة ${num(foundYear)} للهجرة`} onPress={() => { setQuery(''); pickStop(foundYear); }}>
                  <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{`السنة ${num(foundYear)}`}<Text style={{ color: palette.muted, fontSize: 14 }}> للهجرة</Text></Text>
                </TapRow> : null}
                {foundPlaces.length > 0 && <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>المواضع</Text>}
                {foundPlaces.map(battle => (
                  <TapRow key={battle.place!.name} role="button" label={battle.place!.name} onPress={() => findPlaces([battle.place!.name])}>
                    <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{battle.place!.name}</Text>
                  </TapRow>
                ))}
                {matches.length > 0 && <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>الغزوات والمعارك</Text>}
                {matches.map(battle => <BattleRow key={battle.slug} battle={battle} onPress={() => pickFound(battle)} palette={palette} />)}
              </View>
              : <Empty text="لا سنة ولا موضع ولا غزوة بهذا الاسم" palette={palette} />
          ) : <>
            <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 28, textAlign: 'right' }}>
              {stopTitle(stop)}{stop !== 'undated' && <Text style={{ color: palette.muted, fontSize: 15 }}> للهجرة</Text>}
            </Text>
            <YearRuler marks={marks} picked={stop} onPick={pickStop} palette={palette} />
            <KindLegend kinds={KINDS} palette={palette} />
            {unplaced ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>لم يعيّن كتاب موضع شيء من هذه السنة، فلا دبوس مضيء</Text>
              : battles.some(battle => !battle.place) && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{`«${NO_PLACE}»: لم يعيّن كتاب موضعها، فلا دبوس لها`}</Text>}
            {battles.map(battle => <AtlasBattle key={battle.slug} battle={battle} here={!!shown?.slugs.includes(battle.slug)} onSpot={y => { spots.current.set(battle.slug, y); if (battle === firstFound) setSpot({ y: battle === battles[0] ? 0 : y }); }} palette={palette} />)}
          </>}
    </>
  );
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper, overflow: 'hidden' }} onLayout={event => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
      {box && <View style={{ position: 'absolute', top: 0, left: 0, right: panelW, bottom: 0, overflow: 'hidden' }}>
        <BattleMap places={lookedUp} box={box} room={{ top: barsEnd, bottom: mapEnd }} palette={palette} onPin={findPlaces} />
      </View>}
      {barsEnd > 0 && <View pointerEvents="none" style={wide
        ? { position: 'absolute', left: 0, right: panelW, bottom: bottom + 8 }
        : { position: 'absolute', left: 0, right: 0, top: mapEnd }}>
        <Legend palette={palette} />
      </View>}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: palette.paper }} onLayout={event => setBarsEnd(Math.round(event.nativeEvent.layout.height))}>
        <TopBar pinned back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الغزوات والمعارك', label: 'ابحث في الغزوات والمعارك' }} />
      </View>
      {size.height > 0 && barsEnd > 0 && (wide ? (
        <View style={{ position: 'absolute', right: 0, top: barsEnd, bottom: 0, width: panelW, backgroundColor: palette.card, borderLeftWidth: 1, borderColor: palette.rule }}>
          <ScrollView ref={panel} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: bottom + 12, gap: 12 }}>
            {list}
          </ScrollView>
        </View>
      ) : (
        <DrawerSheet low={low} high={barsEnd} floor={floor} bottom={bottom} raised={query.trim() !== ''} keep={spot} onRest={setRest} palette={palette}>
          {list}
        </DrawerSheet>
      ))}
    </View>
  );
}
