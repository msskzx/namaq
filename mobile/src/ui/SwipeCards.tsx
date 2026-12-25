import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Card, { CARD_PAD } from '@/ui/Card';
import Pager from '@/ui/Pager';
import { CARD_EDGE } from '@/ui/cardLook';
import type { Palette } from '@/lib/theme';

export const SWIPE_GAP = 8;
export const SWIPE_PEEK = CARD_PAD - 2;

type Sizes = { head?: number; body?: number };

export default function SwipeCards<T>({ data, keyOf, label, palette, onIndex, onPress, head, body }: {
  data: readonly T[]; keyOf: (item: T) => string; label: (item: T) => string; palette: Palette;
  onIndex?: (index: number) => void; onPress?: (item: T) => void;
  head: (item: T) => ReactNode; body: (item: T) => ReactNode;
}) {
  const [at, setAt] = useState(0);
  const [sizes, setSizes] = useState<Record<string, Sizes>>({});
  const measured = (key: string, part: keyof Sizes, height: number) =>
    setSizes(now => (now[key]?.[part] === height ? now : { ...now, [key]: { ...now[key], [part]: height } }));
  const known = data.map(item => sizes[keyOf(item)]).filter((one): one is Required<Sizes> => one?.head !== undefined && one.body !== undefined);
  const tallest = known.length === data.length ? Math.max(...known.map(one => one.head + one.body)) + 2 * CARD_PAD + 2 * CARD_EDGE : 0;
  const turn = (next: number) => { setAt(next); onIndex?.(next); };
  return (
    <View style={{ height: tallest || undefined }}>
      <Pager data={data} index={at} onIndex={turn} keyOf={keyOf} peek={SWIPE_PEEK + SWIPE_GAP}
        renderPage={item => (
          <View style={{ flex: 1, paddingLeft: SWIPE_GAP }}>
            <Card tile palette={palette} pad={0} clip style={{ flex: tallest ? 1 : undefined }} onPress={onPress && (() => onPress(item))}
              accessibilityRole={onPress ? 'link' : undefined} accessibilityLabel={label(item)}>
              <View onLayout={event => measured(keyOf(item), 'head', event.nativeEvent.layout.height)}>{head(item)}</View>
              <View style={{ flex: tallest ? 1 : undefined, justifyContent: 'center', padding: CARD_PAD }}>
                <View onLayout={event => measured(keyOf(item), 'body', event.nativeEvent.layout.height)}>{body(item)}</View>
              </View>
            </Card>
          </View>
        )} />
    </View>
  );
}
