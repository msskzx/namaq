import Animated, { useAnimatedStyle, type DerivedValue } from 'react-native-reanimated';
import { LABEL_HALO, onScreen, type LonLat, type MapView, type MapWorld } from '@shared/battles/map';
import { LANDS } from '@shared/battles/lands';
import { freeSpot, STATE_IDS, STATE_NAMES, statesIn, type NameBox, type StateId } from '@shared/battles/states';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';

const SIZE = [92, 36] as const;

export default function StateNames({ year, world, view, taken, room, camera, palette }: {
  year: number; world: MapWorld; view: MapView; taken: readonly NameBox[]; room: NameBox; camera: DerivedValue<MapView>; palette: Palette;
}) {
  const here = new Set(statesIn(LANDS, year).flatMap(state => state.by));
  return STATE_IDS.filter(state => here.has(state)).map(state => {
    const spot = freeSpot(state, at => onScreen(view, world.at(at)), taken, room, SIZE);
    return spot && <Name key={state} state={state} at={spot} world={world} camera={camera} palette={palette} />;
  });
}

function Name({ state, at, world, camera, palette }: { state: StateId; at: LonLat; world: MapWorld; camera: DerivedValue<MapView>; palette: Palette }) {
  const place = world.at(at);
  const follow = useAnimatedStyle(() => {
    const [x, y] = onScreen(camera.get(), place);
    return { transform: [{ translateX: x }, { translateY: y }] };
  });
  const [width, height] = SIZE;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -width / 2, top: -height / 2, width, height, alignItems: 'center', justifyContent: 'center' }, follow]}>
      <Text style={{ color: palette.states[state], fontSize: 25, fontWeight: '700', textShadowColor: palette.paper, textShadowRadius: LABEL_HALO * 2 }}>{STATE_NAMES[state]}</Text>
    </Animated.View>
  );
}
