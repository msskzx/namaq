import { createContext, useContext } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

export const COLUMN = 680;
export const FEED_LANDSCAPE_COLUMN = 592;

export const feedColumn = (width: number, height: number) =>
  Math.min(width, width > height ? FEED_LANDSCAPE_COLUMN : COLUMN);
export const ALL_ORIENTATIONS = ['portrait', 'portrait-upside-down', 'landscape', 'landscape-left', 'landscape-right'] as const;
const WIDE = 900;

export function isTablet(width: number, height: number) {
  if (Platform.OS === 'ios') return Platform.isPad;
  return Math.min(width, height) >= 600;
}

export const isWide = (width: number, height: number) => width >= WIDE && width > height;

export const showsSpread = (width: number, height: number) => isTablet(width, height) && isWide(width, height);

export const spreadPairs = <T,>(items: readonly T[]): T[][] =>
  Array.from({ length: Math.ceil(items.length / 2) }, (_, i) => items.slice(i * 2, i * 2 + 2));

export const spreadStart = (page: number) => page - (page % 2);

export const columnSide = (width: number, column = COLUMN) => Math.max(0, Math.round((width - column) / 2));

export function useColumnSide(column = COLUMN) {
  return columnSide(useWindowDimensions().width, column);
}

const PageWidth = createContext<number | null>(null);

export const PageWidthProvider = PageWidth.Provider;

export function usePageWidth() {
  const own = useContext(PageWidth);
  const { width } = useWindowDimensions();
  return own ?? Math.min(width, COLUMN);
}
