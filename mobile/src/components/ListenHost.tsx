import { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePalette } from '@/lib/theme';
import { useListening } from '@/lib/listen';
import { useListenBarOwned } from '@/lib/listenBarOwner';
import { tabBarTop } from '@/ui/tabBarSpace';
import { TOP_BAR } from '@/ui/TopBar';
import ListenFloat from './ListenFloat';
import ListenSheet from './ListenSheet';

export default function ListenHost() {
  const palette = usePalette();
  const listening = useListening();
  const owned = useListenBarOwned();
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState<{ open: boolean; from: string | null }>({ open: false, from: null });
  return (
    <>
      {listening && !owned && (
        <ListenFloat screen={screen} clear={{ top: insets.top + TOP_BAR + 8, bottom: tabBarTop(insets.bottom) + 8 }} palette={palette}
          onRepeat={() => setSheet({ open: true, from: listening.key })} />
      )}
      <ListenSheet open={sheet.open} start={sheet.from} onClose={() => setSheet(was => ({ ...was, open: false }))} palette={palette} />
    </>
  );
}
