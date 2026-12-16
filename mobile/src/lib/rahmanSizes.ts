import { PixelRatio } from 'react-native';
import shipped from './rahmanSizes.json';

export function shippedRahmanHeights(): Record<string, number> | null {
  return PixelRatio.getFontScale() === 1 ? shipped.heights : null;
}

export function reportRahmanHeights(heights: Record<string, number>) {
  (globalThis as { rahmanSizes?: Record<string, number> }).rahmanSizes = Object.fromEntries(Object.entries(heights).map(([key, height]) => [key, Math.round(height * 100) / 100]));
}
