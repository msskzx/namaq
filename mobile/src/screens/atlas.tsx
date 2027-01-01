import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { useIsFocused, useLocalSearchParams, usePreventZoomTransitionDismissal } from 'expo-router';
import { atlasStops, atStop, battlesAt, stopBattles, rulerMarks, screenBox, stopPins, yearBox, type AtlasStop } from '@shared/battles/atlas';
import { battleKind, kindBesideName, yearTitle } from '@shared/battles/timeline';
import { searchBattles, type AppBattle } from '@shared/battles/battle';
import { centreView, homeView, worldOf, zoomApart, type LonLat } from '@shared/battles/map';
import { LANDS } from '@shared/battles/lands';
import { lastYear } from '@shared/battles/states';
import { placesOfKind, type MapChoice } from '@shared/mapPlaces';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import TopBar, { FLOAT_DROP } from '@/ui/TopBar';
import { TOP_BAR, useTopBarSpace } from '@/ui/topBarSpace';
import Empty from '@/ui/Empty';
import TapRow from '@/ui/TapRow';
import QuoteBar from '@/ui/QuoteBar';
import EdgeBar from '@/ui/EdgeBar';
import GlassBar from '@/ui/GlassBar';
import GlassPill from '@/ui/GlassPill';
import Card, { CARD_PAD } from '@/ui/Card';
import Pager from '@/ui/Pager';
import StepDots from '@/ui/StepDots';
import ZoomPan from '@/ui/ZoomPan';
import IconButton from '@/ui/IconButton';
import { Layers } from 'lucide-react-native';
import { coverCamera, type Camera } from '@/lib/camera';
import { battleStops } from '@/lib/journey';
import { headCamera } from '@/lib/placeRise';
import { CutWindow } from '@/ui/FadeCut';
import { hiddenProps, useSlideAway } from '@/ui/motion';
import Animated, { useSharedValue } from 'react-native-reanimated';
import { HERE_SAID, hereRow } from '@/ui/hereRow';
import { useBackButton } from '@/lib/hooks/useBackButton';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';
import { useLatest } from '@/lib/hooks/useLatest';
import { holdImmersive } from '@/lib/chrome';
import { columnSide, isWide } from '@/ui/column';
import { light, PAGE_GUTTER, usePalette, type Palette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back, openBattle } from '@/lib/ways';
import { BATTLES } from '@shared/history';
import { mapPlaces, placesFound } from '@/lib/mapPlaces';
import { FEED_MAP_ASPECT, MapFrame, Relief } from '@/components/battles/BattleMap';
import MapMarks, { marksRoom, placeMarks, useNearCities, type MapPlace } from '@/components/battles/MapMarks';
import StatesLayer from '@/components/battles/StatesLayer';
import StateNames from '@/components/battles/StateNames';
import OrderKey from '@/components/battles/OrderKey';
import StatesKey, { YearNote } from '@/components/battles/StatesKey';
import YearRuler, { stopTitle } from '@/components/battles/YearRuler';
import { ArmyNumbers, isBigBattle } from '@/components/battles/BattleTimeline';
import { BattleKindIcon, KindLegend } from '@/components/battles/KindIcon';
import { choiceName, KindRow, PlaceCard, PlaceRow } from '@/components/battles/PlaceKinds';
import PlaceSheet from '@/components/battles/PlaceSheet';
import { KindChips, NameRow, placeNamesOf, personPlaces, pickedPlaces } from '@/components/tarajim/PersonPlaces';
import { personLifeAndStories } from '@/lib/life';
import { findPerson, ofName } from '@/lib/tarajim';
import { usePlaceRise } from '@/components/battles/usePlaceRise';
import { GuideDot, GuideLight } from '@/components/HubGuide';
import { TapDot } from '@/ui/GestureHint';
import { useGuidePress } from '@/lib/hooks/useGuidePress';

const PIN_ROOM = 12;
const PANEL_PAD = 16;
const GAP = 8;
const CARDS = 200;
const CARD_PEEK = 30;
const PLACE_LINES = 2;
const NOTE = 84;
const NAMES = 56;
const YEAR_ROOM = 1.1;
const LEAST_BAND = 140;
const ANATOLIA: LonLat = [33.4, 39.6];
const MOST_ZOOM = 8;
const SEEN_TOGETHER = 0.62;
const PINS_APART = 110;
const NEAR_SPAN = 9.5;
const APART = 1.1;
const MOST_OPENING = 150;
const NONE: readonly { name: string; at: LonLat }[] = [];

type Target = { at: LonLat[]; from: number };
type Found = { stop: AtlasStop; slugs: string[]; places: string[] };

const yearLine = (battle: Pick<AppBattle, 'year'>) => (battle.year ? `${yearTitle(battle.year.value)} للهجرة` : '');
const stopOf = (battle: Pick<AppBattle, 'year'>): AtlasStop => (typeof battle.year?.value === 'number' ? battle.year.value : 'undated');

const NO_PLACE = 'لم يُعيَّن موضعها';

function NameNote({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const note = [kindBesideName(battle), battle.place ? '' : NO_PLACE].filter(Boolean).join('، ');
  return note ? <Text style={{ color: palette.muted, fontSize: 14 }}>{note}</Text> : null;
}

const QuotedPlace = ({ name, palette }: { name: string; palette: Palette }) => <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>موضعها: {name}</Text>;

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
        {said && battle.place ? <QuotedPlace name={battle.place.name} palette={palette} /> : null}
        {said ? <QuoteBar pieces={[{ text: said.text, name: false }]} tone={palette.rule} size={16} palette={palette} /> : null}
      </TapRow>
      <ArmyNumbers battle={battle} palette={palette} />
    </EdgeBar>
    </View>
  );
}

function BattleCard({ battle, pointed, height, least, peeks, dated, onTall, palette }: { battle: AppBattle; pointed: boolean; height: number; least?: number; peeks: boolean; dated: boolean; onTall: (tall: number) => void; palette: Palette }) {
  const said = battle.place?.quote;
  const armies = battle.counts.muslims && battle.counts.others;
  return (
    <Card palette={palette} gap={6} onLayout={event => onTall(Math.round(event.nativeEvent.layout.height))} style={{ minHeight: least, maxHeight: height, marginRight: 16, marginLeft: peeks ? 6 : 16, marginTop: 'auto' }}>
      <View style={{ flexShrink: 1, flexGrow: 1, overflow: 'hidden' }}>
        <CutWindow most={height - 2 * CARD_PAD - 2} fade={36} palette={palette} gap={6}>
          <TapRow hint="يفتح المعركة" onPress={() => openBattle(battle.slug)} style={{ flexDirection: 'column', gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <BattleKindIcon battle={battle} palette={palette} />
              <Text style={{ flexShrink: 1, color: palette.ink, fontSize: isBigBattle(battle) ? 23 : 21, textAlign: 'right' }}>{battle.name}</Text>
              <NameNote battle={battle} palette={palette} />
            </View>
            {dated && yearLine(battle) ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{yearLine(battle)}</Text> : null}
            {said && battle.place && !armies ? <QuotedPlace name={battle.place.name} palette={palette} /> : null}
            {said && !armies ? <QuoteBar pieces={[{ text: said.text, name: false }]} lines={PLACE_LINES} tone={palette.rule} size={16} palette={palette} /> : null}
          </TapRow>
          <ArmyNumbers battle={battle} palette={palette} />
        </CutWindow>
      </View>
      {pointed && <GuideDot step="battle" at="title" lights="none" />}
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
  usePreventZoomTransitionDismissal();
  const params = useLocalSearchParams<{ year?: string; place?: string; at?: string; asked?: string; person?: string; show?: string }>();
  const person = findPerson(params.person ?? '');
  const ofPerson = useMemo(() => (person ? personPlaces(person, personLifeAndStories(person).items) : undefined), [person]);
  const [mine, setMine] = useState<string>();
  const stops = useMemo(() => atlasStops(BATTLES, [lastYear(LANDS)]), []);
  const [stop, setStop] = useState<AtlasStop>();
  const personal = useMemo(() => ofPerson && mine !== undefined ? pickedPlaces(ofPerson, mine) : undefined, [ofPerson, mine]);
  const years = useMemo(() => personal ? atlasStops(personal.fought) : stops, [personal, stops]);
  const marks = useMemo(() => rulerMarks(years.filter(each => each !== 'all')), [years]);
  const scoped = useMemo(() => personal && stop ? { lived: [], fought: stopBattles(personal.fought, stop) } : personal, [personal, stop]);
  const [choice, setChoice] = useState<MapChoice>();
  const [picked, setPicked] = useState<string[]>([]);
  const [crowd, setCrowd] = useState<string[]>([]);
  const [target, setTarget] = useState<Target>();
  const [opening, setOpening] = useState(0);
  const byBattles = choice === 'battles';
  const year = typeof stop === 'number' ? stop : undefined;
  const known = mapPlaces();
  const chosen = useMemo(() => {
    if (!scoped) return choice ? placesOfKind(known, choice) : known;
    const names = placeNamesOf(scoped);
    return known.filter(place => names.has(place.name));
  }, [known, choice, scoped]);
  const lit = choice !== undefined || mine !== undefined;
  const risenPlaces = useMemo(() => picked.flatMap(name => known.find(place => place.name === name) ?? []), [known, picked]);
  const [query, setQuery] = useState('');
  const [listing, setListing] = useState(false);
  const clearSearch = () => { setQuery(''); setListing(false); };
  const closeList = () => { clearSearch(); Keyboard.dismiss(); };
  const [found, setFound] = useState<Found>();
  const press = !byBattles ? 0 : found ? 2 : 1;
  const guided = useGuidePress('battle', press);
  const [at, setAt] = useState(0);
  const [view, setView] = useState<Camera>();
  const [homeTurn, setHomeTurn] = useState(0);
  const [bare, setBare] = useState(false);
  const [keyOpen, setKeyOpen] = useState(false);
  const [borders, setBorders] = useState(true);
  const [tall, setTall] = useState<Record<string, number>>({});
  const wide = isWide(size.width, size.height);
  const panelW = wide ? Math.min(400, Math.round(size.width * 0.36)) : 0;
  const mapW = size.width - panelW;
  const side = columnSide(size.width);
  const barsEnd = insets.top + TOP_BAR;
  const searching = query.trim() !== '' || listing;
  const cardsTop = size.height - tabBar - CARDS;
  const forYear = byBattles && year !== undefined;
  const yearLit = useMemo(() => (year === undefined || personal ? undefined : stopPins(BATTLES, year).filter(pin => pin.look === 'lit').map(pin => pin.at)), [year, personal]);
  const tight = !wide && !!yearLit?.length && cardsTop - NOTE - panelEnd - GAP * 2 < LEAST_BAND;
  const band = wide ? { top: barsEnd, bottom: size.height - insets.bottom - PIN_ROOM } : { top: panelEnd + GAP, bottom: cardsTop - GAP - (forYear && !tight ? NOTE : PIN_ROOM) + (mine === undefined ? 0 : CARDS - NAMES) };
  const framed = useMemo(() => {
    if (!mapW || band.bottom <= band.top) return undefined;
    const screen = { width: mapW, height: size.height, top: band.top, bottom: band.bottom };
    const points = chosen.flatMap(place => (place.at ? [place.at] : []));
    if (!points.length) return screenBox(known.flatMap(place => place.at ? [place.at] : []), screen);
    return yearLit ? yearBox([...points, ANATOLIA], yearLit, screen, YEAR_ROOM, PIN_ROOM) : screenBox(points, screen);
  }, [known, chosen, yearLit, mapW, size.height, band.top, band.bottom]);
  const pageTop = useTopBarSpace();
  const head = pageTop + Math.round(mapW * FEED_MAP_ASPECT);
  const peek = opening ? Math.min(opening, MOST_OPENING) + PAGE_GUTTER + GAP + tabBar : 0;
  const risen = wide ? undefined : risenPlaces[0];
  const rise = usePlaceRise({ picked: risen?.name, travel: Math.max(1, size.height - head - peek), peek, onPutAway: () => setPicked([]) });
  const sheetPlace = wide ? undefined : known.find(place => place.name === rise.name);
  const pageOpen = !!risen && rise.stage === 'open';
  const barsAway = bare || searching || (!!risen && rise.stage !== 'peek');
  const squeeze = framed ? (mapW * (framed[3] - framed[1])) / (size.height * (framed[2] - framed[0])) : 1;
  const world = useMemo(() => (framed ? worldOf(framed, mapW, squeeze) : undefined), [framed, mapW, squeeze]);
  const wideHome = useMemo(() => (world && framed ? homeView(world, framed) : undefined), [world, framed]);
  const freeTop = band.top + (size.height - (target?.at.length === 1 ? MOST_OPENING + PAGE_GUTTER + GAP : 0) - tabBar - band.top) / 2;
  const aimed = useMemo(() => {
    if (!world || !target) return undefined;
    const near = mapW / (world.at([NEAR_SPAN, 0])[0] - world.at([0, 0])[0]);
    const s = target.at.length > 1 ? zoomApart(world, target.at) * APART : Math.max(near, target.from);
    return coverCamera(centreView(world, target.at, Math.min(MOST_ZOOM, s), [mapW / 2, freeTop]), world, { width: mapW, height: size.height }, MOST_ZOOM);
  }, [world, target, mapW, size.height, freeTop]);
  const home = aimed ?? wideHome;
  const goHome = () => { setTarget(undefined); setView(undefined); setHomeTurn(turn => turn + 1); };
  const goNear = (places: LonLat[]) => { setTarget({ at: places, from: view?.s ?? 0 }); setHomeTurn(turn => turn + 1); };
  const sheetAt = sheetPlace?.at;
  const headScale = Math.max(aimed?.s ?? 0, view?.s ?? 0);
  const pageView = useMemo(() => (world && sheetAt && headScale
    ? headCamera(world, sheetAt, Math.min(MOST_ZOOM, headScale), { width: mapW, height: size.height }, { top: pageTop, bottom: head })
    : undefined), [world, sheetAt, headScale, mapW, size.height, pageTop, head]);
  const battles = useMemo(() => (byBattles && stop ? stopBattles(BATTLES, stop) : []), [byBattles, stop]);
  const current = wide || !byBattles ? undefined : battles[Math.min(at, battles.length - 1)];
  const passed = useSharedValue(0);
  const route = useMemo(() => {
    if (!world || !wideHome || wide || !byBattles || !battles.some(battle => battle.place)) return undefined;
    const focus = [mapW / 2, (band.top + band.bottom) / 2] as const;
    const near = mapW / (world.at([NEAR_SPAN, 0])[0] - world.at([0, 0])[0]);
    const start = { x: (focus[0] - wideHome.x) / wideHome.s, y: (focus[1] - wideHome.y) / wideHome.s, s: wideHome.s };
    return { focus, both: mapW * SEEN_TOGETHER, stops: battleStops(battles.map(battle => battle.place && world.at(battle.place.at)), start, near, MOST_ZOOM, PINS_APART) };
  }, [world, wideHome, wide, byBattles, battles, mapW, band.top, band.bottom]);
  const unplaced = !!stop && stop !== 'undated' && battles.length > 0 && battles.every(battle => !battle.place);
  const matches = useMemo(() => searchBattles(BATTLES, query), [query]);
  const foundPlaces = useMemo(() => placesFound(query), [query]);
  const foundYear = useMemo(() => {
    const typed = Number(query.trim().replace(/^السنة\s*/, '').replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)));
    return query.trim() && years.includes(typed) ? typed : undefined;
  }, [query, years]);
  const clearPlaces = () => { setPicked([]); setCrowd([]); };
  const pickMine = (to: string) => { setKeyOpen(false); setChoice(undefined); setStop(undefined); clearPlaces(); setFound(undefined); setMine(to); goHome(); };
  const pickChoice = (to: MapChoice) => { setKeyOpen(false); setMine(undefined); setChoice(to); setStop(to === 'battles' ? 'all' : undefined); clearPlaces(); setAt(0); setFound(undefined); goHome(); };
  const pickPlaces = (names: string[]) => {
    const points = known.flatMap(place => (place.at && names.includes(place.name) ? [place.at] : []));
    const together = !wide && names.length > 1;
    setPicked(together ? [] : names);
    setCrowd(together && world && zoomApart(world, points) * APART > MOST_ZOOM ? names : []);
    setAt(0);
    setBare(false);
    setSpot({ y: 0 });
    if (!wide) goNear(points);
  };
  const pickStop = (to: AtlasStop) => { setMine(undefined); setChoice('battles'); clearPlaces(); setStop(to); setAt(0); goHome(); setFound(undefined); };
  const pickYear = (to: AtlasStop) => {
    if (!personal) return pickStop(to);
    clearPlaces();
    setStop(!searching && to === stop ? undefined : to);
    goHome();
  };
  const spots = useRef(new Map<string, number>());
  const panel = useRef<ComponentRef<typeof ScrollView>>(null);
  const [spot, setSpot] = useState<{ y: number }>();
  useOnChange([spot], () => { if (wide && spot) panel.current?.scrollTo({ y: Math.max(0, spot.y - 12), animated: true }); });
  const [aim, setAim] = useState({ turn: 0, index: 0 });
  useOnChange([stop], () => { passed.set(at); });
  const find = (to: AtlasStop, here: AppBattle[]) => {
    clearSearch();
    setMine(undefined);
    setChoice('battles');
    clearPlaces();
    setStop(to);
    setBare(false);
    const index = Math.max(0, stopBattles(BATTLES, to).findIndex(battle => battle === here[0]));
    setAt(index);
    if (to === stop && !wide) setAim(({ turn }) => ({ turn: turn + 1, index })); else goHome();
    const y = wide && to === stop && here.length ? (here[0] === battles[0] ? 0 : spots.current.get(here[0].slug)) : undefined;
    if (y !== undefined) setSpot({ y });
    setFound({ stop: to, slugs: here.map(battle => battle.slug), places: [...new Set(here.flatMap(battle => (battle.place ? [battle.place.name] : [])))] });
  };
  const findPlaces = (names: string[]) => {
    const to = stop === 'all' ? stop : stopOf(battlesAt(BATTLES, names, stop ?? 'all')[0]);
    find(to, battlesAt(BATTLES, names, to).filter(battle => atStop(battle, to)));
  };
  const tapPin = useLatest((names: string[]) => (byBattles ? findPlaces(names) : pickPlaces(names)));
  const pickPlace = (name: string) => {
    closeList();
    const place = known.find(each => each.name === name)!;
    if (byBattles && place.kinds.includes('battles')) { findPlaces([name]); return; }
    if (lit && !chosen.includes(place)) pickChoice('all');
    pickPlaces([name]);
  };
  const pickFound = (battle: AppBattle) => { Keyboard.dismiss(); find(stopOf(battle), [battle]); };
  const shown = found?.stop === stop ? found : undefined;
  const ringed = (current?.place ? [current.place.name] : shown?.places ?? []).join('|');
  const battlePins = useMemo(() => (stop ? stopPins(BATTLES, stop) : []).map(pin => (ringed.split('|').includes(pin.name) ? { ...pin, look: 'found' as const, kind: current ? battleKind(current) : pin.kind } : pin)), [stop, ringed, current]);
  const placePins = useMemo(() => chosen.flatMap(({ name, at: point }) => (point ? [{ name, at: point, look: picked.includes(name) ? 'found' as const : lit ? 'lit' as const : 'quiet' as const }] : [])), [chosen, picked, lit]);
  const pins: MapPlace[] = byBattles ? battlePins : placePins;
  const firstFound = battles.find(battle => shown?.slugs.includes(battle.slug));
  const tapMap = useLatest(() => {
    if (wide || searching) return;
    if (picked.length || crowd.length) clearPlaces(); else setBare(was => !was);
  });
  useWhileOpen(() => (focused && bare ? holdImmersive() : undefined), [focused, bare]);
  useAdjustOn([params.year, params.place, params.at, params.asked, params.person, params.show, stops], () => {
    clearSearch();
    const there = params.place ? BATTLES.find(battle => battle.place?.name === params.place) : undefined;
    const to = there ? stopOf(there) : params.year && stops.includes(Number(params.year)) ? Number(params.year) : undefined;
    if (params.at && known.some(place => place.name === params.at && place.at)) pickPlaces([params.at]);
    else if (there) findPlaces([there.place!.name]);
    else if (to !== undefined) pickStop(to);
    else if (person) pickMine(params.show ?? 'all');
  });
  useBackButton(searching ? closeList : risen && rise.stage !== 'peek' ? rise.lower : back);
  const bordersYear = borders ? year : undefined;
  const noted = year !== undefined && (borders || !battles.length) ? year : undefined;
  const names = !crowd.length && !risen ? scoped : undefined;
  const cards = crowd.length > 0 || !!names || (byBattles && battles.length > 0) || noted !== undefined;
  const topSlide = useSlideAway(barsAway, 'top', panelEnd + GAP);
  const cardsAway = barsAway || !cards || keyOpen;
  const cardSlide = useSlideAway(cardsAway, 'bottom', CARDS + tabBar);
  const byYear = (
    <View style={{ gap: 6 }}>
      {stops.filter(each => each !== 'all' && stopBattles(BATTLES, each).length > 0).map(each => (
        <View key={String(each)} style={{ gap: 2 }}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 20, textAlign: 'right', paddingTop: 14, paddingBottom: 4 }}>{stopTitle(each)}</Text>
          {stopBattles(BATTLES, each).map(battle => <BattleRow key={battle.slug} battle={battle} grouped onPress={() => pickFound(battle)} palette={palette} />)}
        </View>
      ))}
    </View>
  );
  const placeRows = <View style={{ gap: 6 }}>{chosen.map(place => <PlaceRow key={place.name} place={place} onPick={pickPlace} palette={palette} />)}</View>;
  const results = !query.trim() ? (!lit || byBattles ? byYear : placeRows) : matches.length || foundPlaces.length || foundYear
    ? <View style={{ gap: 6 }}>
      {foundYear ? <TapRow role="button" label={`السنة ${num(foundYear)} للهجرة`} onPress={() => { closeList(); pickYear(foundYear); }}>
        <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{`السنة ${num(foundYear)}`}<Text style={{ color: palette.muted, fontSize: 14 }}> للهجرة</Text></Text>
      </TapRow> : null}
      {foundPlaces.length > 0 && <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>المواضع</Text>}
      {foundPlaces.map(place => <PlaceRow key={place.name} place={place} onPick={pickPlace} palette={palette} />)}
      {matches.length > 0 && <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>الغزوات والمعارك</Text>}
      {matches.map(battle => <BattleRow key={battle.slug} battle={battle} onPress={() => pickFound(battle)} palette={palette} />)}
    </View>
    : <Empty text="لا موضع ولا غزوة ولا سنة بهذا الاسم" palette={palette} />;
  const hisPlaces = person && `أماكن ${ofName(person)}`;
  const title = personal && hisPlaces ? [hisPlaces, stop && stopTitle(stop)].filter(Boolean).join('، ') : stop && stop !== 'all' ? stopTitle(stop) : choiceName(choice);
  const kindRow = (inset: number) => <KindRow first={hisPlaces ? { label: hisPlaces, on: mine !== undefined, onPick: () => pickMine('all') } : undefined} picked={choice} onPick={pickChoice} inset={inset} palette={palette} />;
  const kindsOfHis = (inset: number) => ofPerson && mine !== undefined && ofPerson.lived.length > 0
    && <View style={{ marginHorizontal: -inset }}><KindChips places={ofPerson} f={person?.sex === 'FEMALE'} picked={mine} onPick={pickMine} palette={palette} /></View>;
  const layers = (
    <>
      <StatesKey on={borders} onChange={setBorders} year={year} palette={palette} />
      {byBattles && year !== undefined && <OrderKey year={year} battles={battles} palette={palette} />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 4 }}>
        <KindLegend palette={palette} />
        <Legend palette={palette} />
      </View>
    </>
  );
  const yearHead = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: wide ? 28 : 20, textAlign: 'right' }}>
          {title}{typeof stop === 'number' && <Text style={{ color: palette.muted, fontSize: 14 }}> للهجرة</Text>}
        </Text>
        {!wide && battles.length > 1 && <View style={{ flexShrink: 0 }}><StepDots names={battles.map(battle => battle.name)} at={Math.min(at, battles.length - 1)} palette={palette} label={`${num(Math.min(at, battles.length - 1) + 1)} من ${num(battles.length)}`} /></View>}
      </View>
      <YearRuler marks={marks} picked={stop} onPick={pickYear} palette={palette} />
      {noted !== undefined && <YearNote year={noted} palette={palette} />}
      {layers}
      {unplaced ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>لم يعيّن كتاب موضع شيء من هذه السنة، فلا دبوس مضيء</Text> : null}
    </>
  );
  const yearRow = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0 }}><YearRuler marks={marks} picked={stop} onPick={pickYear} titled palette={palette} /></View>
        <IconButton Icon={Layers} name="الطبقات" onPress={() => setKeyOpen(open => !open)} expanded={keyOpen} on={keyOpen} />
      </View>
      {keyOpen && noted !== undefined && (tight || personal) && <YearNote year={noted} palette={palette} />}
      {keyOpen && layers}
      {unplaced ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>لم يعيّن كتاب موضع شيء من هذه السنة، فلا دبوس مضيء</Text> : null}
    </>
  );
  const near = useNearCities(pins);
  const cities = lit ? near : NONE;
  const labelRoom = pageOpen ? { top: pageTop, bottom: head } : bare ? { top: insets.top + 52, bottom: size.height - insets.bottom } : risen ? { top: band.top, bottom: size.height - peek } : wide ? band : cards ? { top: band.top, bottom: band.bottom + PIN_ROOM } : { top: band.top, bottom: size.height - tabBar - PIN_ROOM };
  const settled = pageOpen && pageView ? pageView : view ?? home;
  const mapMarks = useMemo(() => (world && settled ? placeMarks({ places: pins, cities, world, view: settled, width: mapW, height: size.height, room: labelRoom, dots: !lit }) : []),
    [world, settled, pins, cities, lit, mapW, size.height, labelRoom.top, labelRoom.bottom]); // eslint-disable-line react-hooks/exhaustive-deps
  const pinSpots = useMemo(() => mapMarks.filter(mark => mark.look !== 'city').map(mark => mark.world), [mapMarks]);
  const middle = (band.top + band.bottom) / 2;
  const fromMiddle = ({ screen: [x, y] }: (typeof mapMarks)[number]) => Math.hypot(x - mapW / 2, y - middle);
  const toPress = mapMarks.filter(mark => mark.look === 'lit' && mark.label && !mark.name.includes('، ')).sort((a, b) => fromMiddle(a) - fromMiddle(b))[0]?.key;
  const map = world && home && (
    <MapFrame places={pins}>
      <ZoomPan width={mapW} height={size.height} content={world} home={home} homeTurn={homeTurn} most={MOST_ZOOM} onSettle={setView} onTap={() => tapMap.current()} spots={pinSpots} journey={{ route, at: passed, aim }} lead={{ to: pageView, at: rise.zoom }} travels={!!target}
        over={camera => <>
          {bordersYear !== undefined && settled && <StateNames year={bordersYear} world={world} view={settled} taken={marksRoom(mapMarks)} room={[0, labelRoom.top, mapW, labelRoom.bottom]} camera={camera} palette={palette} />}
          <MapMarks marks={mapMarks} camera={camera} palette={palette} onPin={names => tapPin.current(names)} places={pins} point={guided && press === 1 ? { key: toPress, dot: <TapDot colour={light.card} /> } : undefined} />
        </>}>
        <Relief world={world} view={settled ?? home} size={{ width: mapW, height: size.height }} moves palette={palette} />
        {bordersYear !== undefined && <StatesLayer world={world} year={bordersYear} zoom={(settled ?? home).s} palette={palette} />}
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
              {kindsOfHis(16)}
              {!choice && marks.length > 0 && yearHead}
              {!byBattles && <>
                {risenPlaces.map(place => <PlaceCard key={place.name} place={place} palette={palette} />)}
                {placeRows}
              </>}
              {byBattles && yearHead}
              {byBattles && battles.map(battle => <AtlasBattle key={battle.slug} battle={battle} here={!!shown?.slugs.includes(battle.slug)} dated={stop === 'all'} onSpot={y => { spots.current.set(battle.slug, y); if (battle === firstFound) setSpot({ y: battle === battles[0] ? 0 : y }); }} palette={palette} />)}
            </>}
          </ScrollView>
        </View>
      ) : <>
        <Animated.View {...hiddenProps(barsAway, 'box-none')} style={[{ position: 'absolute', top: barsEnd + GAP + FLOAT_DROP, left: side + 12, right: side + 12, gap: GAP }, topSlide.content]}
          onLayout={event => { if (!keyOpen) setPanelEnd(Math.round(barsEnd + GAP + FLOAT_DROP + event.nativeEvent.layout.height)); }}>
          {kindRow(12)}
          {kindsOfHis(12)}
          {(!choice || byBattles) && marks.length > 0 && <GlassBar label="السنة" plain panel>{yearRow}</GlassBar>}
        </Animated.View>
        <Animated.View {...hiddenProps(cardsAway, 'box-none')} style={[{ position: 'absolute', left: side, right: side, top: cardsTop, height: CARDS }, cardSlide.content]}>
          {guided && press === 2 && <View pointerEvents="none" style={{ position: 'absolute', right: 16, left: battles.length > 1 ? CARD_PEEK + 6 : 16, bottom: 0, height: tall[String(stop)] }}><GuideDot step="battle" at="under" lights="card" /></View>}
          {names && <View pointerEvents="box-none" style={{ marginTop: 'auto' }}><NameRow places={names} picked={mine!} palette={palette} /></View>}
          {crowd.length > 0 && (
            <Card palette={palette} gap={0} style={{ maxHeight: CARDS - GAP, marginHorizontal: 16, marginTop: 'auto' }}>
              <ScrollView>{known.filter(place => crowd.includes(place.name)).map(place => <PlaceRow key={place.name} place={place} onPick={name => pickPlaces([name])} palette={palette} />)}</ScrollView>
            </Card>
          )}
          {byBattles && battles.length > 0 && <Pager key={String(stop)} peek={battles.length > 1 ? CARD_PEEK : 0} data={battles} progress={passed} index={Math.min(at, battles.length - 1)} onIndex={setAt} keyOf={battle => battle.slug}
            renderPage={battle => <BattleCard battle={battle} pointed={press === 2 && battle === current} height={CARDS - GAP} peeks={battles.length > 1} dated={stop === 'all'} least={tall[String(stop)]} onTall={now => setTall(was => (now <= (was[String(stop)] ?? 0) ? was : { ...was, [String(stop)]: now }))} palette={palette} />} />}
          {!personal && noted !== undefined && !tight && <View pointerEvents="none" style={{ position: 'absolute', left: 16, right: 16, bottom: current ? (tall[String(stop)] ?? CARDS - GAP) + GAP : 0 }}>
            <GlassBar label="العهد" plain panel><YearNote year={noted} palette={palette} /></GlassBar>
          </View>}
        </Animated.View>
        {sheetPlace && <PlaceSheet shown={!!risen} place={sheetPlace} rise={rise} head={head} height={size.height} peek={peek} side={side} bottom={tabBar} onOpening={setOpening} palette={palette} />}
        {searching && <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: palette.paper }}>
          <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: side + 16, paddingTop: barsEnd + FLOAT_DROP + GAP, paddingBottom: tabBar + 12 }}>{results}</ScrollView>
        </View>}
        {bare && <GlassPill small label={`${title}، أظهر الأدوات`} text={title} onPress={() => setBare(false)} style={{ top: insets.top + 12, right: 16, alignSelf: 'auto' }} />}
      </>}
      {guided && press === 1 && <View pointerEvents="none" style={{ position: 'absolute', top: wide ? barsEnd : panelEnd, left: 0, right: 0, bottom: wide || cardsAway ? 0 : tabBar + (tall[String(stop)] ?? CARDS - GAP) + GAP }}><GuideLight step="battle" lights="across" /></View>}
      <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: wide ? mapW : side, right: wide ? 0 : side }}>
        <TopBar pinned floating away={bare || (!!risen && rise.stage !== 'peek')} back={searching ? closeList : back} search={{ value: query, onChangeText: setQuery, onFocus: () => setListing(true), placeholder: 'ابحث في الخريطة', label: 'ابحث في الخريطة' }} />
      </View>
    </View>
  );
}
