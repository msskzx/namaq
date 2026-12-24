import { Platform } from 'react-native';
import { usePalette } from './theme';
import { useColumnSide } from '@/ui/column';

const EDGE_TO_EDGE = new Set(['read', 'mushaf', 'atlas', 'scene']);

export function useStackOptions(column?: number) {
  const palette = usePalette();
  const side = useColumnSide(column);
  const shared = { headerShown: false, gestureEnabled: true, fullScreenGestureEnabled: false } as const;
  const inColumn = { ...shared, contentStyle: { backgroundColor: palette.paper, paddingHorizontal: side } };
  const edgeToEdge = { ...shared, contentStyle: { backgroundColor: palette.paper } };
  return ({ route }: { route: { name: string } }) => (EDGE_TO_EDGE.has(route.name) ? edgeToEdge : inColumn);
}

export const BACK_EDGE_SLOP = Platform.OS === 'ios' ? { right: -24 } : {};
