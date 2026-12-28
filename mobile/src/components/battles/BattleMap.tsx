import { useMemo, useState, type ReactNode } from 'react';
import { Image, PixelRatio, View } from 'react-native';
import { useDerivedValue } from 'react-native-reanimated';
import land from '@shared/data/battles/land.json';
import { coastFrame, homeView, projector, worldOf, type Box, type LonLat, type MapSize, type MapView, type MapWorld } from '@shared/battles/map';
import { tileRect, tilesToDraw } from '@shared/battles/reliefTiles';
import { RELIEF_TILE_FILES } from './reliefTileFiles';
import TapLayer from '@/ui/TapLayer';
import type { Palette } from '@/lib/theme';
import MapMarks, { placeMarks, useNearCities, type MapPlace } from './MapMarks';

export type { MapPlace, PinLook } from './MapMarks';

export const MAP_ASPECT = 0.85;
export const FEED_MAP_ASPECT = 0.6;

const RELIEF: Record<Palette['scheme'], number> = {
  dark: require('../../../assets/maps/relief-dark.webp'),
  light: require('../../../assets/maps/relief-light.webp'),
};

export function Relief({ world, view, size, moves = false, palette }: { world: MapWorld; view: MapView; size: MapSize; moves?: boolean; palette: Palette }) {
  const tiles = tilesToDraw(world, view, size, PixelRatio.get(), moves);
  return (
    <>
      <Image source={RELIEF[palette.scheme]} resizeMode="stretch" fadeDuration={0} accessible={false}
        style={{ position: 'absolute', left: 0, top: 0, width: world.width, height: world.height }} />
      {tiles.map(tile => (
        <Image key={tile.key} source={RELIEF_TILE_FILES[tile.key][palette.scheme]} resizeMode="stretch" fadeDuration={0} accessible={false}
          style={{ position: 'absolute', ...tileRect(tile, world) }} />
      ))}
    </>
  );
}

export const mapLabel = (places: readonly MapPlace[]) => `خريطة: ${places.filter(place => place.look !== 'choice' && place.look !== 'selected').map(place => place.name).join('، ')}`;

export function MapFrame({ places, children }: { places: readonly MapPlace[]; children: ReactNode }) {
  return <View accessibilityRole="image" accessibilityLabel={mapLabel(places)} style={{ width: '100%' }}>{children}</View>;
}

export default function BattleMap({ places: given, palette, box: fixed, squeeze, frame, onPin, open, aspect = MAP_ASPECT }: {
  places: readonly MapPlace[]; palette: Palette; box?: Box; squeeze?: number; frame?: readonly LonLat[]; onPin?: (names: string[]) => void; open?: { onPress: () => void; label: string }; aspect?: number;
}) {
  const [width, setWidth] = useState(0);
  const key = given.map(place => `${place.name}@${place.at.join(',')}@${place.look ?? ''}`).join('|');
  const places = useMemo(() => given, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const cities = useNearCities(places);
  const boxKey = fixed?.join(',');
  const frameKey = frame?.join('|');
  const drawing = useMemo(() => {
    if (!width) return null;
    const box = fixed ?? coastFrame(frame ?? [...places.map(place => place.at), ...cities.map(city => city.at)], aspect, land as unknown as LonLat[][]);
    const world = worldOf(box, width, squeeze);
    const view = homeView(world, box);
    const { height } = projector(box, width, squeeze);
    return { world, view, height, marks: placeMarks({ places, cities, world, view, width, height }) };
  }, [width, places, cities, boxKey, frameKey, aspect, squeeze]); // eslint-disable-line react-hooks/exhaustive-deps
  const still: MapView = drawing?.view ?? { s: 1, x: 0, y: 0 };
  const camera = useDerivedValue(() => still);
  return (
    <View onLayout={event => setWidth(Math.round(event.nativeEvent.layout.width))} style={{ width: '100%' }}>
      <MapFrame places={places}>
        {drawing && (
          <View style={{ width, height: drawing.height, overflow: 'hidden', backgroundColor: palette.paper, direction: 'ltr' }}>
            <View style={{ position: 'absolute', left: still.x, top: still.y, width: drawing.world.width, height: drawing.world.height }}>
              <Relief world={drawing.world} view={still} size={{ width, height: drawing.height }} palette={palette} />
            </View>
            {open && <TapLayer label={open.label} onPress={open.onPress} />}
            <MapMarks marks={drawing.marks} camera={camera} palette={palette} onPin={onPin} places={places} />
          </View>
        )}
      </MapFrame>
    </View>
  );
}
