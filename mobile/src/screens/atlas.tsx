import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { atlasStops, atStop, battlesAt, stopBattles, rulerMarks, screenBox, stopPins, type AtlasStop } from '@shared/battles/atlas';
import { battleKind, kindBesideName, yearTitle } from '@shared/battles/timeline';
import { courseLine, searchBattles, type AppBattle } from '@shared/battles/battle';
import { homeView, squeezeOf, worldOf } from '@shared/battles/map';
import { knownPlaces, placesOfKind, searchPlaces, type MapChoice } from '@shared/mapPlaces';
import { yearPlaceSources } from '@shared/drawingCards';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import TopBar, { FLOAT_DROP, TOP_BAR } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import TapRow from '@/ui/TapRow';
import QuoteBar from '@/ui/QuoteBar';
import EdgeBar from '@/ui/EdgeBar';
import GlassBar from '@/ui/GlassBar';
import GlassPill from '@/ui/GlassPill';
import Card from '@/ui/Card';
import Pager from '@/ui/Pager';
import StepDots from '@/ui/StepDots';
import ZoomPan from '@/ui/ZoomPan';
import IconButton from '@/ui/IconButton';
import { Layers } from 'lucide-react-native';
import type { Camera } from '@/lib/camera';
import { CutWindow } from '@/ui/FadeCut';
import { hiddenProps, useSlideAway } from '@/ui/motion';
import Animated from 'react-native-reanimated';
import { HERE_SAID, hereRow } from '@/ui/hereRow';
import Reference from '@/ui/Reference';
import { useBackButton } from '@/lib/hooks/useBackButton';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';
import { useLatest } from '@/lib/hooks/useLatest';
import { holdImmersive } from '@/lib/chrome';
import { columnSide, isWide } from '@/ui/column';
import { sourcesOf } from '@/ui/SourceLine';
import { usePalette, type Palette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back, openBattle } from '@/lib/ways';
import { BATTLES, placeOf, placeSlugOf, placeTies } from '@shared/history';
import { MapFrame, Relief } from '@/components/battles/BattleMap';
import MapMarks, { placeMarks, useNearCities, type MapPlace } from '@/components/battles/MapMarks';
import YearRuler, { stopTitle } from '@/components/battles/YearRuler';
import { ArmyNumbers, isBigBattle } from '@/components/battles/BattleTimeline';
import { BattleKindIcon, KindLegend } from '@/components/battles/KindIcon';
import { choiceName, KindRow, PlaceCard, PlaceRow } from '@/components/battles/PlaceKinds';

const PIN_ROOM = 12;
const PANEL_PAD = 16;
const GAP = 8;
const CARDS = 200;
const CARD_PEEK = 30;
const MOST_ZOOM = 8;

type Found = { stop: AtlasStop; slugs: string[]; places: string[] };

const yearLine = (battle: Pick<AppBattle, 'year'>) => (battle.year ? `${yearTitle(battle.year.value)} للهجرة` : '');
const stopOf = (battle: Pick<AppBattle, 'year'>): AtlasStop => (typeof battle.year?.value === 'number' ? battle.year.value : 'undated');

const NO_PLACE = 'لم يُعيَّن موضعها';

function NameNote({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const note = [kindBesideName(battle), battle.place ? '' : NO_PLACE].filter(Boolean).join(' · ');
  return note ? <Text style={{ color: palette.muted, fontSize: 14 }}>{note}</Text> : null;
}

function BattleRow({ battle, onPress, grouped = false, palette }: { battle: AppBattle; onPress?: () => void; grouped?: boolean; palette: Palette }) {
  return (
    <TapRow role={onPress ? 'button' : 'link'} label={onPress ? battle.name : `افتح ${battle.name}`} onPress={onPress ?? (() => openBattle(battle.slug))}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      {grouped && <BattleKindIcon battle={battle} palette={palette} />}
      <View style={{ flexShrink: 1, flexGrow: 1 }}>
        <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{battle.name}</Text>
        {!grouped && yearLine(battle) ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{yearLine(battle)}</Text> : null}
      </View>
    </TapRow>
  );
}

function AtlasBattle({ battle, here, dated, onSpot, palette }: { battle: AppBattle; here: boolean; dated: boolean; onSpot: (y: number) => void; palette: Palette }) {
  const said = battle.place?.quote;
  const mark = hereRow(palette, here, { padding: PANEL_PAD, label: battle.name });
  return (
    <View style={[mark.style, { marginHorizontal: -PANEL_PAD, paddingVertical: here ? 8 : 0 }]} onLayout={event => onSpot(event.nativeEvent.layout.y)}>
    <EdgeBar tone={battle.place ? palette.accent : palette.rule} width={2} gap={4}>
      <TapRow hint={here ? `${HERE_SAID}، يفتح المعركة` : 'يفتح المعركة'} onPress={() => openBattle(battle.slug)} style={{ flexDirection: 'column', gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <BattleKindIcon battle={battle} palette={palette} />
          <Text style={{ flexShrink: 1, color: palette.ink, fontSize: isBigBattle(battle) ? 23 : 21, textAlign: 'right' }}>{battle.name}</Text>
          <NameNote battle={battle} palette={palette} />
        </View>
        {dated && yearLine(battle) ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{yearLine(battle)}</Text> : null}
        {said ? <QuoteBar pieces={[{ text: said.text, name: false }]} tone={palette.rule} size={16} palette={palette} /> : null}
        {battle.moments.length ? <Text style={{ color: palette.amber, fontSize: 14, textAlign: 'right' }}>{courseLine(battle)}</Text> : null}
      </TapRow>
      <ArmyNumbers battle={battle} palette={palette} />
      <Reference sources={sourcesOf(yearPlaceSources(battle))} palette={palette} />
    </EdgeBar>
    </View>
  );
}

function BattleCard({ battle, height, peeks, dated, palette }: { battle: AppBattle; height: number; peeks: boolean; dated: boolean; palette: Palette }) {
  const said = battle.place?.quote;
  return (
    <Card palette={palette} gap={6} style={{ maxHeight: height, marginStart: 16, marginEnd: peeks ? 6 : 16, marginTop: 'auto' }}>
      <View style={{ flexShrink: 1, overflow: 'hidden' }}>
        <CutWindow most={height - 92} fade={36} palette={palette} gap={6}>
          <TapRow hint="يفتح المعركة" onPress={() => openBattle(battle.slug)} style={{ flexDirection: 'column', gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <BattleKindIcon battle={battle} palette={palette} />
              <Text style={{ flexShrink: 1, color: palette.ink, fontSize: isBigBattle(battle) ? 23 : 21, textAlign: 'right' }}>{battle.name}</Text>
              <NameNote battle={battle} palette={palette} />
            </View>
            {dated && yearLine(battle) ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{yearLine(battle)}</Text> : null}
            {said ? <QuoteBar pieces={[{ text: said.text, name: false }]} tone={palette.rule} size={16} palette={palette} /> : null}
            {battle.moments.length ? <Text style={{ color: palette.amber, fontSize: 14, textAlign: 'right' }}>{courseLine(battle)}</Text> : null}
          </TapRow>
          <ArmyNumbers battle={battle} palette={palette} />
        </CutWindow>
      </View>
      <Reference sources={sourcesOf(yearPlaceSources(battle))} palette={palette} />
    </Card>
  );
}

function Legend({ palette }: { palette: Palette }) {
  const dot = (color: string) => <Svg width={9} height={9}><Circle cx={4.5} cy={4.5} r={4.5} fill={color} /></Svg>;
  return (
    <View accessible={false} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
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
  const insets = useSafeAreaInsets();
  const tabBar = useTabBarSpace();
  const focused = useIsFocused();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [panelEnd, setPanelEnd] = useState(0);
  const params = useLocalSearchParams<{ year?: string; place?: string; asked?: string }>();
  const stops = useMemo(() => atlasStops(BATTLES), []);
  const marks = useMemo(() => rulerMarks(stops), [stops]);
  const [stop, setStop] = useState<AtlasStop>(stops.find(each => each !== 'all') ?? 'all');
  const [choice, setChoice] = useState<MapChoice>('battles');
  const [picked, setPicked] = useState<string[]>([]);
  const byBattles = choice === 'battles';
  const known = useMemo(() => knownPlaces(BATTLES, placeTies(), { bySlug: placeOf, byName: name => placeOf(placeSlugOf(name) ?? '') }), []);
  const chosen = useMemo(() => placesOfKind(known, choice), [known, choice]);
  const pickedPlaces = useMemo(() => picked.flatMap(name => known.find(place => place.name === name) ?? []), [known, picked]);
  const [query, setQuery] = useState('');
  const [listing, setListing] = useState(false);
  const clearSearch = () => { setQuery(''); setListing(false); };
  const closeList = () => { clearSearch(); Keyboard.dismiss(); };
  const [found, setFound] = useState<Found>();
  const [at, setAt] = useState(0);
  const [view, setView] = useState<Camera>();
  const [homeTurn, setHomeTurn] = useState(0);
  const [bare, setBare] = useState(false);
  const [keyOpen, setKeyOpen] = useState(false);
  const wide = isWide(size.width, size.height);
  const panelW = wide ? Math.min(400, Math.round(size.width * 0.36)) : 0;
  const mapW = size.width - panelW;
  const side = columnSide(size.width);
  const barsEnd = insets.top + TOP_BAR;
  const searching = query.trim() !== '' || listing;
  const cardsTop = size.height - tabBar - CARDS;
  const band = wide ? { top: barsEnd, bottom: size.height - insets.bottom - PIN_ROOM } : { top: panelEnd + GAP, bottom: cardsTop - GAP - PIN_ROOM };
  const framed = useMemo(() => (mapW > 0 && band.bottom > band.top ? screenBox(chosen.flatMap(place => (place.at ? [place.at] : [])), { width: mapW, height: size.height, top: band.top, bottom: band.bottom }) : undefined),
    [chosen, mapW, size.height, band.top, band.bottom]);
  const squeeze = framed ? squeezeOf(framed) : 1;
  const world = useMemo(() => (framed ? worldOf(framed, mapW, squeeze) : undefined), [framed, mapW, squeeze]);
  const home = useMemo(() => (world && framed ? homeView(world, framed) : undefined), [world, framed]);
  const goHome = () => { setView(undefined); setHomeTurn(turn => turn + 1); };
  const battles = useMemo(() => stopBattles(BATTLES, stop), [stop]);
  const current = wide || !byBattles ? undefined : battles[Math.min(at, battles.length - 1)];
  const unplaced = stop !== 'undated' && battles.every(battle => !battle.place);
  const matches = useMemo(() => searchBattles(BATTLES, query), [query]);
  const foundPlaces = useMemo(() => searchPlaces(known, query), [known, query]);
  const foundYear = useMemo(() => {
    const typed = Number(query.trim().replace(/^السنة\s*/, '').replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)));
    return query.trim() && stops.includes(typed) ? typed : undefined;
  }, [query, stops]);
  const pickChoice = (to: MapChoice) => { setChoice(to); setPicked([]); setAt(0); setFound(undefined); goHome(); };
  const pickPlaces = (names: string[]) => { setPicked(names); setAt(0); setBare(false); setSpot({ y: 0 }); };
  const pickStop = (to: AtlasStop) => { setChoice('battles'); setPicked([]); setStop(to); setAt(0); goHome(); setFound(undefined); };
  const spots = useRef(new Map<string, number>());
  const panel = useRef<ComponentRef<typeof ScrollView>>(null);
  const [spot, setSpot] = useState<{ y: number }>();
  useOnChange([spot], () => { if (wide && spot) panel.current?.scrollTo({ y: Math.max(0, spot.y - 12), animated: true }); });
  const find = (to: AtlasStop, here: AppBattle[]) => {
    clearSearch();
    setChoice('battles');
    setPicked([]);
    setStop(to);
    goHome();
    setBare(false);
    const there = stopBattles(BATTLES, to);
    setAt(Math.max(0, there.findIndex(battle => battle === here[0])));
    const y = wide && to === stop && here.length ? (here[0] === battles[0] ? 0 : spots.current.get(here[0].slug)) : undefined;
    if (y !== undefined) setSpot({ y });
    setFound({ stop: to, slugs: here.map(battle => battle.slug), places: [...new Set(here.flatMap(battle => (battle.place ? [battle.place.name] : [])))] });
  };
  const findPlaces = (names: string[]) => {
    const to = stop === 'all' ? stop : stopOf(battlesAt(BATTLES, names, stop)[0]);
    find(to, battlesAt(BATTLES, names, to).filter(battle => atStop(battle, to)));
  };
  const tapPin = useLatest((names: string[]) => (byBattles ? findPlaces(names) : pickPlaces(names)));
  const pickPlace = (name: string) => {
    closeList();
    const place = known.find(each => each.name === name)!;
    if (byBattles && place.kinds.includes('battles')) { findPlaces([name]); return; }
    if (!placesOfKind([place], choice).length) pickChoice('all');
    goHome();
    pickPlaces([name]);
  };
  const pickFound = (battle: AppBattle) => { Keyboard.dismiss(); find(stopOf(battle), [battle]); };
  const shown = found?.stop === stop ? found : undefined;
  const ringed = (current?.place ? [current.place.name] : shown?.places ?? []).join('|');
  const battlePins = useMemo(() => stopPins(BATTLES, stop).map(pin => (ringed.split('|').includes(pin.name) ? { ...pin, look: 'found' as const, kind: current ? battleKind(current) : pin.kind } : pin)), [stop, ringed, current]);
  const placePins = useMemo(() => chosen.flatMap(({ name, at: point }) => (point ? [{ name, at: point, look: picked.includes(name) ? 'found' as const : 'lit' as const }] : [])), [chosen, picked]);
  const pins: MapPlace[] = byBattles ? battlePins : placePins;
  const firstFound = battles.find(battle => shown?.slugs.includes(battle.slug));
  const tapMap = useLatest(() => { if (!wide && !searching) setBare(was => !was); });
  useWhileOpen(() => (focused && bare ? holdImmersive() : undefined), [focused, bare]);
  useAdjustOn([params.year, params.place, params.asked, stops], () => {
    clearSearch();
    const there = params.place ? BATTLES.find(battle => battle.place?.name === params.place) : undefined;
    const to = there ? stopOf(there) : params.year && stops.includes(Number(params.year)) ? Number(params.year) : undefined;
    if (there) findPlaces([there.place!.name]);
    else if (to !== undefined) pickStop(to);
  });
  useBackButton(searching ? closeList : back);
  const topSlide = useSlideAway(bare || searching, 'top', panelEnd + GAP);
  const cardSlide = useSlideAway(bare || searching, 'bottom', CARDS + tabBar);
  const byYear = (
    <View style={{ gap: 6 }}>
      {stops.filter(each => each !== 'all').map(each => (
        <View key={String(each)} style={{ gap: 2 }}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 20, textAlign: 'right', paddingTop: 14, paddingBottom: 4 }}>{stopTitle(each)}</Text>
          {stopBattles(BATTLES, each).map(battle => <BattleRow key={battle.slug} battle={battle} grouped onPress={() => pickFound(battle)} palette={palette} />)}
        </View>
      ))}
    </View>
  );
  const placeRows = <View style={{ gap: 6 }}>{chosen.map(place => <PlaceRow key={place.name} place={place} onPick={pickPlace} palette={palette} />)}</View>;
  const results = !query.trim() ? (byBattles ? byYear : placeRows) : matches.length || foundPlaces.length || foundYear
    ? <View style={{ gap: 6 }}>
      {foundYear ? <TapRow role="button" label={`السنة ${num(foundYear)} للهجرة`} onPress={() => { closeList(); pickStop(foundYear); }}>
        <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{`السنة ${num(foundYear)}`}<Text style={{ color: palette.muted, fontSize: 14 }}> للهجرة</Text></Text>
      </TapRow> : null}
      {foundPlaces.length > 0 && <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>المواضع</Text>}
      {foundPlaces.map(place => <PlaceRow key={place.name} place={place} onPick={pickPlace} palette={palette} />)}
      {matches.length > 0 && <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>الغزوات والمعارك</Text>}
      {matches.map(battle => <BattleRow key={battle.slug} battle={battle} onPress={() => pickFound(battle)} palette={palette} />)}
    </View>
    : <Empty text="لا موضع ولا غزوة ولا سنة بهذا الاسم" palette={palette} />;
  const kindRow = (inset: number) => <KindRow picked={choice} onPick={pickChoice} inset={inset} palette={palette} />;
  const yearHead = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: wide ? 28 : 20, textAlign: 'right' }}>
          {stopTitle(stop)}{typeof stop === 'number' && <Text style={{ color: palette.muted, fontSize: 14 }}> للهجرة</Text>}
        </Text>
        {!wide && battles.length > 1 && <View style={{ flexShrink: 0 }}><StepDots names={battles.map(battle => battle.name)} at={Math.min(at, battles.length - 1)} palette={palette} label={`${num(Math.min(at, battles.length - 1) + 1)} من ${num(battles.length)}`} /></View>}
      </View>
      <YearRuler marks={marks} picked={stop} onPick={pickStop} palette={palette} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 4 }}>
        <KindLegend palette={palette} />
        <Legend palette={palette} />
      </View>
      {unplaced ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>لم يعيّن كتاب موضع شيء من هذه السنة، فلا دبوس مضيء</Text> : null}
    </>
  );
  const yearRow = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0 }}><YearRuler marks={marks} picked={stop} onPick={pickStop} titled palette={palette} /></View>
        <IconButton Icon={Layers} name="الطبقات" onPress={() => setKeyOpen(open => !open)} expanded={keyOpen} on={keyOpen} />
      </View>
      {keyOpen && <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 4 }}>
        <KindLegend palette={palette} />
        <Legend palette={palette} />
      </View>}
      {unplaced ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>لم يعيّن كتاب موضع شيء من هذه السنة، فلا دبوس مضيء</Text> : null}
    </>
  );
  const bareName = byBattles ? stopTitle(stop) : choiceName(choice);
  const cities = useNearCities(pins);
  const labelRoom = bare ? { top: insets.top + 52, bottom: size.height - insets.bottom } : band;
  const settled = view ?? home;
  const mapMarks = useMemo(() => (world && settled ? placeMarks({ places: pins, cities, world, view: settled, width: mapW, height: size.height, room: labelRoom }) : []),
    [world, settled, pins, cities, mapW, size.height, labelRoom.top, labelRoom.bottom]); // eslint-disable-line react-hooks/exhaustive-deps
  const pinSpots = useMemo(() => mapMarks.filter(mark => mark.look !== 'city').map(mark => mark.world), [mapMarks]);
  const map = world && home && (
    <MapFrame places={pins}>
      <ZoomPan width={mapW} height={size.height} content={world} home={home} homeTurn={homeTurn} most={MOST_ZOOM} onSettle={setView} onTap={() => tapMap.current()} spots={pinSpots}
        over={camera => <MapMarks marks={mapMarks} camera={camera} palette={palette} onPin={names => tapPin.current(names)} places={pins} />}>
        <Relief world={world} view={view ?? home} size={{ width: mapW, height: size.height }} moves palette={palette} />
      </ZoomPan>
    </MapFrame>
  );
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper, overflow: 'hidden' }} onLayout={event => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
      <View style={{ position: 'absolute', top: 0, left: 0, width: mapW, bottom: 0, overflow: 'hidden' }}>{map}</View>
      {wide ? (
        size.height > 0 && <View style={{ position: 'absolute', right: 0, top: barsEnd, bottom: 0, width: panelW, backgroundColor: palette.card, borderLeftWidth: 1, borderColor: palette.rule }}>
          <ScrollView ref={panel} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: tabBar + 12, gap: 12 }}>
            {searching ? results : <>
              {kindRow(16)}
              {!byBattles && <>
                {pickedPlaces.map(place => <PlaceCard key={place.name} place={place} peeks={false} palette={palette} />)}
                {placeRows}
              </>}
              {byBattles && yearHead}
              {byBattles && battles.map(battle => <AtlasBattle key={battle.slug} battle={battle} here={!!shown?.slugs.includes(battle.slug)} dated={stop === 'all'} onSpot={y => { spots.current.set(battle.slug, y); if (battle === firstFound) setSpot({ y: battle === battles[0] ? 0 : y }); }} palette={palette} />)}
            </>}
          </ScrollView>
        </View>
      ) : <>
        <Animated.View {...hiddenProps(bare || searching, 'box-none')} style={[{ position: 'absolute', top: barsEnd + GAP + FLOAT_DROP, left: side + 12, right: side + 12, gap: GAP }, topSlide.content]}
          onLayout={event => { if (!keyOpen) setPanelEnd(Math.round(barsEnd + GAP + FLOAT_DROP + event.nativeEvent.layout.height)); }}>
          {kindRow(12)}
          {byBattles && <GlassBar label="السنة" plain panel>{yearRow}</GlassBar>}
        </Animated.View>
        <Animated.View {...hiddenProps(bare || searching, 'box-none')} style={[{ position: 'absolute', left: side, right: side, top: cardsTop, height: CARDS }, cardSlide.content]}>
          {pickedPlaces.length > 0 && <Pager key={picked.join()} peek={pickedPlaces.length > 1 ? CARD_PEEK : 0} data={pickedPlaces} index={Math.min(at, pickedPlaces.length - 1)} onIndex={setAt} keyOf={place => place.name}
            renderPage={place => <PlaceCard place={place} height={CARDS - GAP} peeks={pickedPlaces.length > 1} palette={palette} />} />}
          {byBattles && battles.length > 0 && <Pager key={String(stop)} peek={battles.length > 1 ? CARD_PEEK : 0} data={battles} index={Math.min(at, battles.length - 1)} onIndex={setAt} keyOf={battle => battle.slug}
            renderPage={battle => <BattleCard battle={battle} height={CARDS - GAP} peeks={battles.length > 1} dated={stop === 'all'} palette={palette} />} />}
        </Animated.View>
        {searching && <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: palette.paper }}>
          <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: side + 16, paddingTop: barsEnd + FLOAT_DROP + GAP, paddingBottom: tabBar + 12 }}>{results}</ScrollView>
        </View>}
        {bare && <GlassPill small label={`${bareName}، أظهر الأدوات`} text={bareName} onPress={() => setBare(false)} style={{ top: insets.top + 12, right: 16, alignSelf: 'auto' }} />}
      </>}
      <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: wide ? mapW : side, right: wide ? 0 : side }}>
        <TopBar pinned floating away={bare} back={searching ? closeList : back} search={{ value: query, onChangeText: setQuery, onFocus: () => setListing(true), placeholder: 'ابحث في الخريطة', label: 'ابحث في الخريطة' }} />
      </View>
    </View>
  );
}
