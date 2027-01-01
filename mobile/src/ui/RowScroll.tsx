import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, type NativeScrollEvent, type NativeSyntheticEvent, type StyleProp, type ViewStyle } from 'react-native';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { HoldPagerWhileTouched } from '@/ui/Pager';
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
  const rest = ({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!keep) moved.current = contentSize.width - layoutMeasurement.width - contentOffset.x > 1;
  };
  useOnChange([keep?.from, keep?.width], () => { moved.current = false; show(true); });
  return (
    <HoldPagerWhileTouched on={runsOver} style={{ direction: 'ltr', marginHorizontal: -bleed }} onLayout={e => { measure({ view: e.nativeEvent.layout.width }); if (!moved.current) show(false); }}>
      <HoldTabSwipe on={runsOver}>
        <ScrollView ref={row} horizontal alwaysBounceHorizontal={runsOver} showsHorizontalScrollIndicator={false} onScrollBeginDrag={() => { moved.current = true; }} onScrollEndDrag={rest} onMomentumScrollEnd={rest}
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
    </HoldPagerWhileTouched>
  );
}
