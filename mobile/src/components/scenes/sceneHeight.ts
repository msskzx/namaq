import { useCardCap } from '@/ui/column';

const SCENE_RATIO = 5 / 4;
const CARD_END = 12;

export const useSceneHeight = (width: number) => Math.min(width * SCENE_RATIO, useCardCap() - CARD_END);
