import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path, Pattern, Rect } from 'react-native-svg';
import type { LonLat, MapWorld } from '@shared/battles/map';
import { LANDS } from '@shared/battles/lands';
import { ringOf, statesIn } from '@shared/battles/states';
import type { Palette } from '@/lib/theme';

const LINE = { wide: 2.4, much: 0.85 };
const GLOW = [{ wide: 30, much: 0.1 }, { wide: 18, much: 0.12 }, { wide: 9, much: 0.16 }];
const STRIPE = 9;
/** On a person's close-in map the borders are thousands of points wide, more than an iPhone can hold as one picture, so they are drawn at this size at most and scaled up. */
const LARGEST_DRAWN = 1200;
const points = LANDS.arcs.flat();
const [lons, lats] = [points.map(([lon]) => lon), points.map(([, lat]) => lat)];
const CORNERS: readonly [LonLat, LonLat] = [[Math.min(...lons), Math.max(...lats)], [Math.max(...lons), Math.min(...lats)]];

export default function StatesLayer({ world, year, zoom, palette }: { world: MapWorld; year: number; zoom: number; palette: Palette }) {
  const [[left, top], [right, bottom]] = useMemo(() => CORNERS.map(world.at), [world]);
  const states = useMemo(() => {
    const line = (arc: readonly LonLat[]) => `M${arc.map(point => world.at(point).map(n => n.toFixed(1)).join(' ')).join('L')}`;
    return statesIn(LANDS, year).map(({ by, lands, edge }) => ({
      by, key: by.join('-'),
      area: lands.flatMap(land => land.rings.map(ring => `${line(ringOf(LANDS, ring))}Z`)).join(''),
      edge: edge.map(arc => line(LANDS.arcs[arc])).join(''),
    }));
  }, [world, year]);
  const stripe = STRIPE / zoom;
  const [width, height] = [right - left, bottom - top];
  const shrink = Math.min(1, LARGEST_DRAWN / Math.max(width, height));
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left, top, transformOrigin: 'left top', transform: [{ scale: 1 / shrink }] }}>
      <Svg pointerEvents="none" width={width * shrink} height={height * shrink} viewBox={`${left} ${top} ${width} ${height}`} style={{ direction: 'ltr' }}>
        {states.map(({ by: [first, second], key, area, edge }) => {
          const tone = palette.states[second ?? first];
          return (
            <G key={key}>
              <Defs>
                <ClipPath id={`land-${key}`}><Path d={area} /></ClipPath>
                {second && <Pattern id={`stripes-${key}`} width={stripe * 2} height={stripe * 2} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <Rect width={stripe} height={stripe * 2} fill={palette.states[first]} />
                  <Rect x={stripe} width={stripe} height={stripe * 2} fill={palette.states[second]} />
                </Pattern>}
              </Defs>
              <Path d={area} fill={second ? `url(#stripes-${key})` : tone} fillOpacity={second ? 0.42 : 0.26} />
              <G clipPath={`url(#land-${key})`}>
                {[...(second ? [] : GLOW), LINE].map(({ wide, much }) => <Path key={wide} d={edge} fill="none" stroke={tone} strokeWidth={wide / zoom} strokeOpacity={much} strokeLinejoin="round" />)}
              </G>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}
