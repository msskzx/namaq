import { num } from '../../quran/arabicNumber';
import { surahName } from '../../quran/surahNames';
import waqiah from './waqiah.json';

export type DrawnMeaning = { ayah: number; word: number; phrase: string; meaning: string };
export type DrawnPage = { from: number; to: number; start: number; stop: number; darkInk: boolean; meanings: DrawnMeaning[] };
export type DrawnScene = { id: string; surah: number; pages: DrawnPage[] };

export const DRAWN_SCENES: DrawnScene[] = [waqiah];
export const drawnScene = (id?: string) => DRAWN_SCENES.find(scene => scene.id === id);

const range = (from: number, to: number) => (from === to ? num(from) : `${num(from)} إلى ${num(to)}`);
export const drawnRange = ({ pages }: DrawnScene) => range(pages[0].from, pages[pages.length - 1].to);
export const drawnName = (scene: DrawnScene) => `${surahName(scene.surah)} ${drawnRange(scene)}`;
export const pageName = ({ from, to }: DrawnPage) => (from === to ? `الآية ${num(from)}` : `الآيات ${range(from, to)}`);
export const pageKeys = (scene: DrawnScene, { from, to }: DrawnPage) => Array.from({ length: to - from + 1 }, (_, i) => `${scene.surah}:${from + i}`);
