import { useMemo, useRef, useState } from 'react';
import { ScrollView, View, type LayoutChangeEvent } from 'react-native';
import { Text } from '@/ui/Text';
import BranchTree, { type Direction, type NodeActions } from '@/components/BranchTree';
import { aroundOf, cardOf, surahNames, treeList } from '@/lib/branches';
import { sizeKey, type Shipped } from '@/lib/treeSizes';
import { light } from '@/lib/theme';
import { useLater } from '@/lib/hooks/useLater';

const BATCH = 8;
const DIRECTIONS: Direction[] = ['side', 'down'];
const ACTIONS: NodeActions = { onSubtree: () => {} };

export default function TreeSizesScreen() {
  const pieces = useMemo(() => treeList().filter(piece => piece.keys.length > 1), []);
  const [at, setAt] = useState(0);
  const later = useLater();
  const sizes = useRef<Record<string, Shipped>>({});
  const batchOf = (from: number) => pieces.slice(from, from + BATCH);
  const left = useRef(batchOf(0).length * 4);
  const batch = batchOf(at);

  const measured = (key: string, direction: Direction, ayat: number) => (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    const entry = sizes.current[key] ?? [0, 0, 0, 0, ayat];
    const slot = direction === 'side' ? 0 : 2;
    if (entry[slot]) return;
    entry[slot] = Math.round(width);
    entry[slot + 1] = Math.round(height);
    sizes.current[key] = entry;
    left.current -= 1;
    if (left.current > 0) return;
    if (at + BATCH < pieces.length) later.after(0, () => { left.current = batchOf(at + BATCH).length * 4; setAt(at + BATCH); });
    else (globalThis as { treeSizes?: Record<string, Shipped> }).treeSizes = sizes.current;
  };

  return (
    <ScrollView>
      <Text>{Math.min(at + BATCH, pieces.length)} / {pieces.length}</Text>
      {batch.map(piece => {
        const card = cardOf(piece);
        return [false, true].map(around => DIRECTIONS.map(direction => {
          const key = sizeKey(piece.id, around);
          return (
            <View key={`${at}:${key}:${direction}`} style={{ width: 20000, alignItems: 'flex-start', direction: 'ltr' }}>
              <BranchTree presentation={card.presentation} matches={card.matches} names={surahNames} palette={light} onTap={() => {}}
                direction={direction} around={around ? aroundOf(card.presentation) : undefined} onLayout={measured(key, direction, card.presentation.ayat.length)} actions={ACTIONS} />
            </View>
          );
        }));
      })}
    </ScrollView>
  );
}
