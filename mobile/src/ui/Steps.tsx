import { useState, type ReactNode } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { setCompact } from '@/lib/chrome';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import type { Palette } from '@/lib/theme';
import Button from '@/ui/Button';
import Pager from '@/ui/Pager';
import { usePageScroll, type usePicturePage } from '@/ui/PicturePage';
import StepLine from '@/ui/StepLine';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useTopBarSpace } from '@/ui/TopBar';

type Pages = ReturnType<typeof usePicturePage>['pages'];

export const stepKey = (step: number, of = '') => `${of}-${step}`;

function Step({ name, height, first, shown, pages, onRead, onEnd, children }: { name: string; height: number; first: boolean; shown: boolean; pages: Pages; onRead: (share: number) => void; onEnd: () => void; children: ReactNode }) {
  const onScroll = usePageScroll(pages, name);
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const [tall, setTall] = useState(0);
  const [passed, setPassed] = useState(0);
  const ended = tall > 0 && passed + height >= tall - 1;
  const share = tall > 0 ? Math.min(1, (passed + height) / tall) : 0;
  useOnChange([shown, share], () => { if (shown && share) onRead(share); });
  useOnChange([shown, ended], () => { if (shown && ended) onEnd(); });
  return (
    <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false} bounces={false} scrollEnabled={tall > height || Platform.OS === 'web'} style={{ height }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: first ? 0 : top, paddingBottom: bottom, gap: 12 }}
      onContentSizeChange={(_, size) => setTall(size)} scrollEventThrottle={16} onScroll={event => { onScroll(event); setPassed(event.nativeEvent.contentOffset.y); }}>
      {children}
    </ScrollView>
  );
}

export default function Steps({ keys, of, start = 0, open = true, pages, next, palette, onStep, onEnd, renderStep }: { keys: readonly (string | number)[]; of?: string; start?: number; open?: boolean; pages: Pages; next: string; palette: Palette; onStep?: (step: number, turned: boolean) => void; onEnd?: (step: number) => void; renderStep: (step: number) => ReactNode }) {
  const [step, setStep] = useState(start);
  const read = useSharedValue(start);
  const reader = useScreenReader();
  useOnChange([open, step], () => { if (open) onStep?.(step, step > start); });
  const turn = (to: number) => { setCompact(false); setStep(to); };
  return (
    <View style={{ flex: 1 }}>
      <Pager vertical data={keys} index={step} onIndex={turn} keyOf={String} renderPage={(key, { height }) => {
        const i = keys.indexOf(key);
        return (
          <Step name={stepKey(i, of)} height={height} first={i === 0} shown={open && i === step} pages={pages} onRead={share => read.set(i + share)} onEnd={() => onEnd?.(i)}>
            {renderStep(i)}
            {reader && i + 1 < keys.length && <Button label={next} onPress={() => turn(i + 1)} />}
          </Step>
        );
      }} />
      {keys.length > 1 && <StepLine count={keys.length} read={read} palette={palette} />}
    </View>
  );
}
