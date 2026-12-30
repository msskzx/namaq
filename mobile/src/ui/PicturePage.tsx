import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { ForcePalette, onPicture, usePalette, type Palette } from '@/lib/theme';
import { BarOnPicture } from '@/ui/barOnPicture';
import { OpenCards } from '@/ui/cardContext';
import type { PostArt } from '@/ui/headArt';

const WORDS_NEAR_BAR = 16;

type Scrolled = NativeSyntheticEvent<NativeScrollEvent>;

export function usePicturePage(art?: PostArt, shown = '', modal = false) {
  const plain = usePalette();
  const palette = art ? onPicture(plain, art) : plain;
  const shrink = useShrinkOnScroll();
  const [scrolled, setScrolled] = useState<Record<string, boolean>>({});
  const scrollOf = useCallback((key: string) => (event: Scrolled) => {
    if (!modal) shrink(event);
    const away = event.nativeEvent.contentOffset.y > WORDS_NEAR_BAR;
    setScrolled(now => (!!now[key] === away ? now : { ...now, [key]: away }));
  }, [shrink, modal]);
  const onScroll = useMemo(() => scrollOf(shown), [scrollOf, shown]);
  const forget = useCallback((key: string) => setScrolled(now => (now[key] ? { ...now, [key]: false } : now)), []);
  const pages = useMemo(() => ({ scrollOf, forget }), [scrollOf, forget]);
  return { palette, onScroll, pages, atHead: !scrolled[shown] };
}

export function usePageScroll({ scrollOf, forget }: ReturnType<typeof usePicturePage>['pages'], key: string) {
  useOnLeave(() => forget(key));
  return useMemo(() => scrollOf(key), [scrollOf, key]);
}

export default function PicturePage({ palette, atHead, children }: { palette: Palette; atHead: boolean; children: ReactNode }) {
  const focused = useIsFocused();
  return (
    <ForcePalette value={palette}>
      <OpenCards.Provider value>
        <BarOnPicture.Provider value={atHead}>
          <View style={{ flex: 1, backgroundColor: palette.paper }}>{children}</View>
          {atHead && focused ? <StatusBar style="light" /> : null}
        </BarOnPicture.Provider>
      </OpenCards.Provider>
    </ForcePalette>
  );
}
