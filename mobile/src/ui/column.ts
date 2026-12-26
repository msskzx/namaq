import { createContext, useContext } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { CARD_CAP_SHARE } from '@shared/homeFeed';

export const COLUMN = 680;
export const SIDE_LIST = 176;
export const ALL_ORIENTATIONS = ['portrait', 'portrait-upside-down', 'landscape', 'landscape-left', 'landscape-right'] as const;
const WIDE = 900;

export function isTablet(width: number, height: number) {
  if (Platform.OS === 'ios') return Platform.isPad;
  return Math.min(width, height) >= 600;
}

export const isWide = (width: number, height: number) => width >= WIDE && width > height;

export const showsSpread = (width: number, height: number) => isTablet(width, height) && isWide(width, height);

export const showsSideList = showsSpread;

export const pageRoom = (width: number, height: number) =>
  (isTablet(width, height) ? width - (showsSideList(width, height) ? SIDE_LIST : 0) : Math.min(width, COLUMN));

const AROUND_CARD = 390;
const BAR_BELOW = 80;

export const cardCap = (width: number, height: number) =>
  Math.round(isTablet(width, height) ? Math.min(height * CARD_CAP_SHARE, height - AROUND_CARD - (showsSideList(width, height) ? 0 : BAR_BELOW)) : height * CARD_CAP_SHARE);

export function useCardCap() {
  const { width, height } = useWindowDimensions();
  return cardCap(width, height);
}

export const spreadPairs = <T,>(items: readonly T[]): T[][] =>
  Array.from({ length: Math.ceil(items.length / 2) }, (_, i) => items.slice(i * 2, i * 2 + 2));

export const spreadStart = (page: number) => page - (page % 2);

export const columnSide = (width: number, column = COLUMN) => Math.max(0, Math.round((width - column) / 2));

export function useColumnSide(column = COLUMN) {
  return columnSide(useWindowDimensions().width, column);
}

const PageWidth = createContext<number | null>(null);

export const PageWidthProvider = PageWidth.Provider;

export const BesideList = createContext(false);

export const drawingWidth = (width: number, height: number, page: number) =>
  (isTablet(width, height) ? Math.min(page, COLUMN, cardCap(width, height)) : page);

export function useDrawingWidth() {
  const page = usePageWidth();
  const { width, height } = useWindowDimensions();
  return drawingWidth(width, height, page);
}

export function useMapAspect(aspect: number, over = 0) {
  const page = usePageWidth();
  const { width, height } = useWindowDimensions();
  return isTablet(width, height) ? Math.min(aspect, (cardCap(width, height) - over) / page) : aspect;
}

export function usePageWidth() {
  const own = useContext(PageWidth);
  const { width } = useWindowDimensions();
  return own ?? Math.min(width, COLUMN);
}
