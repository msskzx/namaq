import { useState, type ReactNode } from 'react';
import { Platform, ScrollView } from 'react-native';
import { setCompact } from '@/lib/chrome';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import Button from '@/ui/Button';
import Pager from '@/ui/Pager';
import { usePageScroll, type usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useTopBarSpace } from '@/ui/TopBar';

type Pages = ReturnType<typeof usePicturePage>['pages'];

export const stepKey = (step: number, of = '') => `${of}-${step}`;

function Step({ name, height, first, shown, pages, onEnd, children }: { name: string; height: number; first: boolean; shown: boolean; pages: Pages; onEnd?: () => void; children: ReactNode }) {
  const onScroll = usePageScroll(pages, name);
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const [tall, setTall] = useState(0);
  const [passed, setPassed] = useState(0);
  const ended = tall > 0 && passed + height >= tall - 1;
  useOnChange([shown, ended], () => { if (shown && ended) onEnd?.(); });
  return (
    <ScrollView nestedScrollEnabled bounces={false} scrollEnabled={tall > height || Platform.OS === 'web'} style={{ height }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: first ? 0 : top, paddingBottom: bottom, gap: 12 }}
      onContentSizeChange={(_, size) => setTall(size)} scrollEventThrottle={16} onScroll={event => { onScroll(event); setPassed(event.nativeEvent.contentOffset.y); }}>
      {children}
    </ScrollView>
  );
}

export default function Steps({ keys, of, start = 0, open = true, pages, next, onStep, onEnd, renderStep }: { keys: readonly (string | number)[]; of?: string; start?: number; open?: boolean; pages: Pages; next: string; onStep?: (step: number, turned: boolean) => void; onEnd?: (step: number) => void; renderStep: (step: number) => ReactNode }) {
  const [step, setStep] = useState(start);
  const reader = useScreenReader();
  useOnChange([open, step], () => { if (open) onStep?.(step, step > start); });
  const turn = (to: number) => { setCompact(false); setStep(to); };
  return (
    <Pager vertical data={keys} index={step} onIndex={turn} keyOf={String} renderPage={(key, { height }) => {
      const i = keys.indexOf(key);
      return (
        <Step name={stepKey(i, of)} height={height} first={i === 0} shown={open && i === step} pages={pages} onEnd={() => onEnd?.(i)}>
          {renderStep(i)}
          {reader && i + 1 < keys.length && <Button label={next} onPress={() => turn(i + 1)} />}
        </Step>
      );
    }} />
  );
}
