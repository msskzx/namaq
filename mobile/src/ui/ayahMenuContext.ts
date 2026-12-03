import { createContext } from 'react';
import type { MenuAt } from './FloatingMenu';
import type { WordAddress } from '@/lib/hooks/useWordViews';

export type OpenAyahMenu = (keys: readonly string[], at: MenuAt, word?: WordAddress, from?: string) => void;
export type HeldAyah = { from?: string; key: string; word?: number };

export const AyahMenuContext = createContext<OpenAyahMenu | null>(null);
export const HeldAyahContext = createContext<HeldAyah | null>(null);
