import type { Places } from '../drawnPen';

export type SceneAssets = { sound: number; cover: number; stills: number[]; sheets: Record<string, number>; places: Places[] };
