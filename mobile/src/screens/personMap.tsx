import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams, usePreventZoomTransitionDismissal } from 'expo-router';
import { screenBox } from '@shared/battles/atlas';
import { homeView, worldOf } from '@shared/battles/map';
import BarShade from '@/ui/BarShade';
import PicturePage from '@/ui/PicturePage';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import ZoomPan from '@/ui/ZoomPan';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import type { Camera } from '@/lib/camera';
import { personLifeAndStories } from '@/lib/life';
import { findPerson } from '@/lib/tarajim';
import { usePalette } from '@/lib/theme';
import { goTo, personWay } from '@/lib/ways';
import { MapFrame, Relief } from '@/components/battles/BattleMap';
import MapMarks, { placeMarks, useNearCities } from '@/components/battles/MapMarks';
import { KindChips, NameRow, openPin, personPlaces, pickedPlaces, pinsOf } from '@/components/tarajim/PersonPlaces';

const CHIPS = 56;
const MOST_ZOOM = 8;

export default function PersonMapScreen() {
  const palette = usePalette();
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  usePreventZoomTransitionDismissal();
  const { slug = '', show = 'all' } = useLocalSearchParams<{ slug?: string; show?: string }>();
  const person = findPerson(slug);
  const places = useMemo(() => (person ? personPlaces(person, personLifeAndStories(person).items) : { fought: [], lived: [] }), [person]);
  const [picked, setPicked] = useState(show);
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const [view, setView] = useState<Camera>();
  const shown = useMemo(() => pickedPlaces(places, picked), [places, picked]);
  const pins = useMemo(() => pinsOf(shown), [shown]);
  const cities = useNearCities(pins);
  const room = useMemo(() => ({ top: top + CHIPS, bottom: height - bottom - CHIPS }), [top, bottom, height]);
  const drawing = useMemo(() => {
    const points = pinsOf(places).map(({ at }) => at);
    if (!width || !points.length) return undefined;
    const box = screenBox(points, { width, height, ...room });
    const world = worldOf(box, width, (width * (box[3] - box[1])) / (height * (box[2] - box[0])));
    return { world, home: homeView(world, box) };
  }, [places, width, height, room]);
  const settled = view ?? drawing?.home;
  const marks = useMemo(() => (drawing && settled ? placeMarks({ places: pins, cities, world: drawing.world, view: settled, width, height, room }) : []), [drawing, settled, pins, cities, width, height, room]);
  const f = person?.sex === 'FEMALE';
  return (
    <PicturePage palette={palette} atHead>
    <View style={{ flex: 1, overflow: 'hidden' }} onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}>
      {drawing && settled && (
        <MapFrame places={pins}>
          <ZoomPan width={width} height={height} content={drawing.world} home={drawing.home} homeTurn={0} most={MOST_ZOOM} onSettle={setView}
            over={camera => <MapMarks marks={marks} camera={camera} palette={palette} onPin={pin => openPin(shown, pin)} places={pins} />}>
            <Relief world={drawing.world} view={settled} size={{ width, height }} moves palette={palette} />
          </ZoomPan>
        </MapFrame>
      )}
      <BarShade />
      <View pointerEvents="box-none" style={{ position: 'absolute', top, left: 0, right: 0 }}><KindChips places={places} f={f} picked={picked} onPick={setPicked} palette={palette} /></View>
      <View pointerEvents="box-none" style={{ position: 'absolute', bottom, left: 0, right: 0 }}><NameRow places={places} picked={picked} palette={palette} /></View>
    </View>
    <TopBar back={() => (router.canGoBack() ? router.back() : goTo(person ? personWay(slug) : '/tarajim'))} />
    </PicturePage>
  );
}
