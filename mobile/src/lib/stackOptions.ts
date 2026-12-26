import { Platform } from 'react-native';
import { usePalette } from './theme';
import { useColumnSide } from '@/ui/column';

const BACK_ARROW_ONLY = new Set(['atlas']);
const EDGE_TO_EDGE = new Set(['read', 'mushaf', 'atlas', 'scene', 'watch']);

export function useStackOptions(column?: number) {
  const palette = usePalette();
  const side = useColumnSide(column);
  const shared = { headerShown: false, gestureEnabled: true, fullScreenGestureEnabled: false } as const;
  const inColumn = { ...shared, contentStyle: { backgroundColor: palette.paper, paddingHorizontal: side } };
  const edgeToEdge = { ...shared, contentStyle: { backgroundColor: palette.paper } };
  return ({ route }: { route: { name: string; params?: object } }) => ({
    ...(EDGE_TO_EDGE.has(route.name) ? edgeToEdge : inColumn),
    ...(route.name === 'scene' && route.params && 'cover' in route.params ? { animation: 'none' as const } : {}),
    ...(BACK_ARROW_ONLY.has(route.name) ? { gestureEnabled: false } : {}),
  });
}

export const BACK_EDGE_SLOP = Platform.OS === 'ios' ? { right: -24 } : {};
