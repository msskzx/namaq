import { useCardCap } from '@/ui/Card';
import { flowLine } from '../quran/text/AyahFlow';

const SCENE_RATIO = 5 / 4;
const CAPTION_LINE = 28;
const CAPTION_SPACE = 30;

export function useSceneHeight(width: number) {
  const cap = useCardCap();
  return Math.min(width * SCENE_RATIO, cap - flowLine(width) - CAPTION_LINE - CAPTION_SPACE);
}
