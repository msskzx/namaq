import { createContext } from 'react';
import type { MenuAt } from './FloatingMenu';
import type { WordAddress } from '@/lib/hooks/useWordViews';

export type OpenAyahMenu = (keys: readonly string[], at: MenuAt, word?: WordAddress) => void;

export const AyahMenuContext = createContext<OpenAyahMenu | null>(null);
