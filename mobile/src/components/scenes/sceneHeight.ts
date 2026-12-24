import { useCardCap } from '@/ui/Card';
import { flowLine } from '../quran/text/AyahFlow';

const SCENE_RATIO = 5 / 4;
const CAPTION_LINE = 28;
const CAPTION_GAP = 4;
const CAPTION_SPACE = 26;

export function useSceneHeight(width: number, caption = flowLine(width) + CAPTION_GAP + CAPTION_LINE) {
  const cap = useCardCap();
  return Math.min(width * SCENE_RATIO, cap - caption - CAPTION_SPACE);
}
