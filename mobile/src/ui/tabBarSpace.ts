import { useListening } from '@/lib/listen';
import { useListenBarOwned } from '@/lib/listenBarOwner';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const TAB_BAR = { height: 64, side: 20 };

export const tabBarBottom = (bottomInset: number) => (bottomInset > 40 ? bottomInset + 8 : Math.max(8, bottomInset - 10));

export const tabBarTop = (bottomInset: number) => tabBarBottom(bottomInset) + TAB_BAR.height;

export const LISTEN_BAR = 64;

export function useTabBarSpace() {
  const listening = useListening();
  const owned = useListenBarOwned();
  const listenBar = !!listening && !owned;
  return tabBarTop(useSafeAreaInsets().bottom) + 8 + (listenBar ? LISTEN_BAR + 8 : 0);
}
