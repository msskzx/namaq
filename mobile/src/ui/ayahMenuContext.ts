import { createContext } from 'react';
import type { MenuAt } from './FloatingMenu';

export type AyahWordPlace = { key: string; word: number };

export type OpenAyahMenu = (keys: readonly string[], at: MenuAt, word?: AyahWordPlace) => void;

export const AyahMenuContext = createContext<OpenAyahMenu | null>(null);
