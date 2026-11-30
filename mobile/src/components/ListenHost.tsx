import { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Headphones } from 'lucide-react-native';
import { usePalette } from '@/lib/theme';
import { useListening } from '@/lib/listen';
import FloatingBar from '@/ui/FloatingBar';
import { TAB_BAR, tabBarTop } from '@/ui/tabBarSpace';
import ListenBar, { LISTEN_BAR } from './ListenBar';
import ListenSheet from './ListenSheet';

export default function ListenHost() {
  const palette = usePalette();
  const listening = useListening();
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState<{ open: boolean; from: string | null }>({ open: false, from: null });
  const clear = { top: insets.top + 8, bottom: tabBarTop(insets.bottom) + 8 };
  return (
    <>
      {listening && (
        <FloatingBar id="listen" label="شريط الاستماع" Icon={Headphones} screen={screen} clear={clear} palette={palette}
          start={{ x: screen.width / 2, y: screen.height - clear.bottom - LISTEN_BAR / 2 }}>
          {fold => <ListenBar width={Math.min(screen.width - TAB_BAR.side * 2, 420)} palette={palette} onFold={fold}
            onRepeat={() => setSheet({ open: true, from: listening.key })} />}
        </FloatingBar>
      )}
      <ListenSheet open={sheet.open} start={sheet.from} onClose={() => setSheet(was => ({ ...was, open: false }))} palette={palette} />
    </>
  );
}
