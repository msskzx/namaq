import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import type { ShareFlow } from '@/lib/shareImage';
import { NoCopy } from '@/ui/copySlot';

const MOST_PAGES = 40;

export default function FlowPages({ flow, width, height, onPages, onFail }: { flow: ShareFlow; width: number; height: number; onPages: (pictures: ReactNode[]) => void; onFail: () => void }) {
  const [count, setCount] = useState(1);
  const [heights, setHeights] = useState<Readonly<Record<string, number>>>({});
  const { space, sizes } = flow;
  const pieces = Array.from({ length: count }, (_, at) => at);
  const settle = (next: Readonly<Record<string, number>>) => {
    const waiting = next.foot === undefined || pieces.some(at => sizes.some(size => next[`${count}:${at}:${size}`] === undefined));
    if (waiting) return;
    const room = height - next.foot - space.top - space.bottom;
    const size = sizes.find(each => pieces.every(at => next[`${count}:${at}:${each}`] <= room));
    if (size !== undefined) onPages(pieces.map(at => flow.picture(flow.words(at, count, size))));
    else if (count < MOST_PAGES) setCount(count + 1);
    else onFail();
  };
  const [measured] = useState(() => new Map<string, number>());
  const measure = (key: string) => (event: { nativeEvent: { layout: { height: number } } }) => {
    if (heights[key] !== undefined) return;
    measured.set(key, event.nativeEvent.layout.height);
    const next = Object.fromEntries(measured);
    setHeights(next);
    settle(next);
  };
  return (
    <NoCopy>
      <View style={{ width, direction: 'rtl' }}>
        <View key="foot" collapsable={false} onLayout={measure('foot')}>{flow.foot}</View>
        {pieces.flatMap(at => sizes.map(size => (
          <View key={`${count}:${at}:${size}`} collapsable={false} onLayout={measure(`${count}:${at}:${size}`)} style={{ marginHorizontal: space.side }}>{flow.words(at, count, size)}</View>
        )))}
      </View>
    </NoCopy>
  );
}
