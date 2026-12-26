import { useCardCap } from '@/ui/column';
import { flowLine } from '../quran/text/AyahFlow';

const SCENE_RATIO = 5 / 4;
const CAPTION_LINE = 28;
const CAPTION_GAP = 4;
const CAPTION_SPACE = 26;

export function useSceneHeight(width: number, ayahLines?: number) {
  const cap = useCardCap();
  const text = ayahLines ? ayahLines * flowLine(width) : flowLine(width) + CAPTION_GAP + CAPTION_LINE;
  return Math.min(width * SCENE_RATIO, cap - text - CAPTION_SPACE);
}
