import { type Outputs, writeBuild } from '../build/manifest';
import { pinnedJson } from '../inputs/pinned';
import { clipRing, type Box, type LonLat } from '../../shared/battles/map';

export const LAND_BOX: Box = [20, 6, 58, 48];

type Geometry = { type: 'Polygon'; coordinates: number[][][] } | { type: 'MultiPolygon'; coordinates: number[][][][] };

export function landOutputs(): Outputs {
  const { features } = pinnedJson<{ features: { geometry: Geometry }[] }>('natural-earth-land-50m');
  const rings = features
    .flatMap(({ geometry }) => (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates))
    .flatMap(polygon => polygon)
    .map(ring => clipRing(ring.map(([lon, lat]) => [lon, lat] as LonLat), LAND_BOX))
    .filter(ring => ring.length > 2)
    .map(ring => ring.map(([lon, lat]) => [Math.round(lon * 100) / 100, Math.round(lat * 100) / 100]));
  return { 'shared/data/battles/land.json': `${JSON.stringify(rings)}\n` };
}

if (process.argv[1]?.endsWith('buildLand.ts')) void writeBuild('battles:land', [], landOutputs);
