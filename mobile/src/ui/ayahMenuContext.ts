import { createContext } from 'react';
import type { MenuAt } from './FloatingMenu';
import type { WordAddress } from '@/lib/hooks/useWordViews';

export type OpenAyahMenu = (keys: readonly string[], at: MenuAt, word?: WordAddress, from?: string) => void;
export type HeldAyah = { from?: string; key: string; word?: number };

export const AyahMenuContext = createContext<OpenAyahMenu | null>(null);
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
