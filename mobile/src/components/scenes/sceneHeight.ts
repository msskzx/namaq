import { useWindowDimensions } from 'react-native';
import { isTablet, useCardCap } from '@/ui/column';

const SCENE_RATIO = 5 / 4;
const CARD_END = 12;
const NO_HEAD_ABOVE = 120;

export function useSceneHeight(width: number) {
  const { width: screen, height } = useWindowDimensions();
  return Math.min(width * SCENE_RATIO, useCardCap() - CARD_END + (isTablet(screen, height) ? NO_HEAD_ABOVE : 0));
}
