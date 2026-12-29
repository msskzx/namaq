import { useState, type ReactNode } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import type { ShareFlow } from '@/lib/shareImage';
import { NoCopy } from '@/ui/copySlot';

const MOST_PAGES = 40;

export default function FlowPages({ flow, width, height, onPages, onFail }: { flow: ShareFlow; width: number; height: number; onPages: (pictures: ReactNode[]) => void; onFail: () => void }) {
  const { space, sizes } = flow;
  const smallest = sizes[sizes.length - 1];
  const [{ count, fits }, setTry] = useState({ count: 1, fits: true });
  const [measured] = useState(() => new Map<string, number>());
  const pieces = Array.from({ length: count }, (_, at) => at);
  const tried = fits ? sizes : [smallest];
  const settle = () => {
    const foot = measured.get('foot');
    const heightOf = (at: number, size: number) => measured.get(`${count}:${at}:${size}`);
    if (foot === undefined || pieces.some(at => tried.some(size => heightOf(at, size) === undefined))) return;
    const room = height - foot - space.top - space.bottom;
    const tallest = (size: number) => Math.max(...pieces.map(at => heightOf(at, size) ?? 0));
    const size = tried.find(each => tallest(each) <= room);
    const next = Math.max(count + 1, count === 1 ? Math.ceil(tallest(smallest) / room) : 0);
    if (size === undefined) {
      if (next > MOST_PAGES) onFail();
      else setTry({ count: next, fits: false });
    } else if (!fits) setTry({ count, fits: true });
    else onPages(pieces.map(at => flow.picture(flow.words(at, count, size))));
  };
  const measure = (key: string) => (event: LayoutChangeEvent) => {
    if (measured.has(key)) return;
    measured.set(key, event.nativeEvent.layout.height);
    settle();
  };
  return (
    <NoCopy>
      <View style={{ width, direction: 'rtl' }}>
        <View key="foot" collapsable={false} onLayout={measure('foot')}>{flow.foot}</View>
        {pieces.flatMap(at => tried.map(size => (
          <View key={`${count}:${at}:${size}`} collapsable={false} onLayout={measure(`${count}:${at}:${size}`)} style={{ marginHorizontal: space.side }}>{flow.words(at, count, size)}</View>
        )))}
      </View>
    </NoCopy>
  );
}
