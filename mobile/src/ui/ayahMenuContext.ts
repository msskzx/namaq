import { createContext } from 'react';
import type { HeldLines } from '@shared/quran/selection';
import type { Palette } from '@/lib/theme';
import type { MenuAt } from './FloatingMenu';
import type { WordAddress } from '@/lib/hooks/useWordViews';

export type AyahLinesOf = Readonly<Record<string, HeldLines | undefined>>;
export type OpenAyahMenu = (keys: readonly string[], at: MenuAt, word?: WordAddress, from?: string, holding?: boolean, lines?: AyahLinesOf, palette?: Palette) => void;
export type DragAyahWords = (from: string | undefined, now: number, at: MenuAt, done: boolean) => void;
export type AyahMenuOpeners = { open: OpenAyahMenu; drag: DragAyahWords; release: (from: string | undefined) => void };
export type HeldAyah = { from?: string; key: string; words?: { from: number; to: number } };

export const AyahMenuContext = createContext<AyahMenuOpeners | null>(null);
export type HeldAyahStore = { read: () => HeldAyah | null; set: (held: HeldAyah | null) => void; subscribe: (listener: () => void) => () => void };

export function heldAyahStore(): HeldAyahStore {
  let held: HeldAyah | null = null;
  const listeners = new Set<() => void>();
  return {
    read: () => held,
    set: next => { held = next; listeners.forEach(listener => listener()); },
    subscribe: listener => { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
}

export const HeldAyahContext = createContext<HeldAyahStore | null>(null);
