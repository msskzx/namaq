import { useCardCap } from '@/ui/Card';

const SCENE_RATIO = 5 / 4;
const CAPTION_ROOM = 104;

export const useSceneHeight = (width: number) => Math.min(width * SCENE_RATIO, useCardCap() - CAPTION_ROOM);
