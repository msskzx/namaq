import { Platform, useWindowDimensions } from 'react-native';
import { usePalette } from './theme';
import { isTablet, showsSideList, SIDE_LIST, useColumnSide } from '@/ui/column';
import { FULL_PAGES } from './tabGroups';

const BACK_ARROW_ONLY = new Set(['atlas', 'play']);
const EDGE_TO_EDGE = new Set(['read', 'mushaf', 'atlas', 'scene', 'watch', 'play']);

export function useStackOptions(listed = true) {
  const palette = usePalette();
  const { width, height } = useWindowDimensions();
  const column = useColumnSide();
  const side = isTablet(width, height) ? 0 : column;
  const beside = listed && showsSideList(width, height) ? { paddingRight: SIDE_LIST } : {};
  const shared = { headerShown: false, gestureEnabled: true, fullScreenGestureEnabled: false } as const;
  const inColumn = { ...shared, contentStyle: { backgroundColor: palette.paper, paddingHorizontal: side } };
  const edgeToEdge = { ...shared, contentStyle: { backgroundColor: palette.paper } };
  return ({ route }: { route: { name: string; params?: object } }) => ({
    ...(EDGE_TO_EDGE.has(route.name) ? edgeToEdge : FULL_PAGES.has(route.name) ? inColumn : { ...inColumn, contentStyle: { ...inColumn.contentStyle, ...beside } }),
    ...((route.name === 'scene' || route.name === 'play') && route.params && 'cover' in route.params ? { animation: 'none' as const } : {}),
    ...(BACK_ARROW_ONLY.has(route.name) ? { gestureEnabled: false } : {}),
  });
}

export const BACK_EDGE_SLOP = Platform.OS === 'ios' ? { right: -24 } : {};
