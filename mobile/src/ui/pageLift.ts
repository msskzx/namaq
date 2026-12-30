import { createContext, useContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';

export type InSight = { top: number; bottom: number; at: number };

const CLEAR = 12;

export const PageLift = createContext<SharedValue<number> | null>(null);

export const usePageLift = () => useContext(PageLift);

export function liftFor({ top, bottom, at }: InSight, ceiling: number, sheetTop: number, room = Infinity): number {
  const whole = bottom + CLEAR - sheetTop;
  const start = Math.max(0, top - CLEAR - ceiling);
  const held = at + 3 * CLEAR - sheetTop;
  return Math.min(room, Math.max(0, Math.min(whole, start), held));
}

export const inSight = (at: number, lines?: { top: number; height: number }): InSight =>
  (lines ? { at, top: Math.min(at, lines.top), bottom: Math.max(at, lines.top + lines.height) } : { at, top: at, bottom: at });
