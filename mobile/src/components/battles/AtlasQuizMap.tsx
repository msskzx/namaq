import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import Card, { useInsideCard } from '@/ui/Card';
import { atlasPins, LAYER_ASPECT, layerBox, type AtlasLayer } from '@shared/battles/atlas';
import { BATTLES } from '@shared/history';
import type { Palette } from '@/lib/theme';
import { useMapAspect, usePageWidth } from '@/ui/column';
import BattleMap, { type MapPlace } from './BattleMap';

const TALL_ASPECT = 1;
const MOST_OF_SCREEN = 0.6;

export default function AtlasQuizMap({ layer, choices, picked, right, onPick, palette }: {
  layer: AtlasLayer; choices: string[]; picked?: string; right?: string; onPick?: (name: string) => void; palette: Palette;
}) {
  const width = usePageWidth();
  const { height: screen } = useWindowDimensions();
  const aspect = useMapAspect(Math.max(LAYER_ASPECT[layer], Math.min(TALL_ASPECT, (screen * MOST_OF_SCREEN) / width)));
  const box = useMemo(() => layerBox(BATTLES, layer, aspect), [layer, aspect]);
  const at = useMemo(() => new Map(atlasPins(BATTLES, layer, Infinity).map(pin => [pin.name, pin.at])), [layer]);
  const places: MapPlace[] = choices.flatMap(name => {
    const where = at.get(name);
    if (!where) return [];
    const look = right !== undefined
      ? (name === right ? 'right' : name === picked ? 'wrong' : 'choice')
      : name === picked ? 'selected' : 'choice';
    return [{ name, at: where, look }];
  });
  const inside = useInsideCard();
  const map = <BattleMap places={places} box={box} palette={palette} onPin={onPick ? names => onPick(names[0]) : undefined} />;
  return inside ? map : <Card palette={palette} pad={0} clip gap={0} style={{ marginHorizontal: 16 }}>{map}</Card>;
}
