import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useHoldPager } from '@/ui/Pager';
import { HoldTabSwipe } from '@/ui/TabSwipe';

export type RowSpot = { from: number; width: number };

export default function RowScroll({ children, gap = 8, bleed = 16, contentStyle, keep }: { children: ReactNode;
 gap?: number;
 bleed?: number;
  contentStyle?: StyleProp<ViewStyle>;
  keep?: RowSpot }) {
  const row = useRef<ComponentRef<typeof ScrollView>>(null);
  const moved = useRef(false);
  const sizes = useRef({ content: 0, view: 0 });
  const [runsOver, setRunsOver] = useState(false);
  const holdPager = useHoldPager();
  const measure = (size: Partial<typeof sizes.current>) => {
    Object.assign(sizes.current, size);
    const { content, view } = sizes.current;
    setRunsOver(view > 0 && content - view > 1);
  };
  const show = (animated: boolean) => {
    const { content, view } = sizes.current;
    if (!keep || !content || !view) return;
    const left = content - bleed - keep.from - keep.width;
    row.current?.scrollTo({ x: Math.max(0, Math.min(content - view, left + keep.width / 2 - view / 2)), animated });
  };
  useOnChange([keep?.from, keep?.width], () => { moved.current = false; show(true); });
  return (
    <View style={{ direction: 'ltr', marginHorizontal: -bleed }} onTouchStart={() => holdPager(runsOver)} onTouchEnd={() => holdPager(false)} onTouchCancel={() => holdPager(false)}
      onLayout={e => { measure({ view: e.nativeEvent.layout.width }); if (!moved.current) show(false); }}>
      <HoldTabSwipe on={runsOver}>
        <ScrollView ref={row} horizontal alwaysBounceHorizontal={runsOver} showsHorizontalScrollIndicator={false} onScrollBeginDrag={() => { moved.current = true; }}
          onContentSizeChange={width => {
            measure({ content: width });
            if (moved.current) return;
            if (keep) show(false);
            else row.current?.scrollToEnd({ animated: false });
          }}
          contentContainerStyle={[{ flexDirection: 'row-reverse', flexGrow: 1, justifyContent: 'flex-start', gap, paddingHorizontal: bleed }, contentStyle]}>
          {children}
        </ScrollView>
      </HoldTabSwipe>
    </View>
  );
}
