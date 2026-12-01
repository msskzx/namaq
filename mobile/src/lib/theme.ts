import { useColorScheme } from 'react-native';
import { createContext, useContext, useMemo } from 'react';
import type { ConnectionTone } from '@shared/quran/mutashabih/connections';
import { paletteOf, type Palette } from './palette';
import { cardTints, markMode, themeChoice } from './settings';

export * from './palette';

export const CARD = { borderRadius: 14 } as const;

export { QURAN_FONT, UI_FONT, UI_FONT_BOLD } from './fonts';

const Forced = createContext<Palette | null>(null);
export const ForcePalette = Forced.Provider;

export function usePalette(): Palette {
  const scheme = useColorScheme();
  const [choice] = themeChoice.use();
  const [tints] = cardTints.use();
  const [mode] = markMode.use();
  const shown = (choice === 'system' ? scheme === 'dark' : choice === 'dark') ? 'dark' : 'light';
  const tint = tints[shown];
  const palette = useMemo(() => paletteOf(shown, tint, mode), [shown, tint, mode]);
  return useContext(Forced) ?? palette;
}

export const toneOf = (palette: Palette, conj: string | undefined) => conj === 'و' ? palette.green : conj === 'ف' ? palette.root : palette.ink;

export { blend } from '@shared/quran/compareCardLook';

export function toneColor(palette: Palette, tone: ConnectionTone) {
  if (tone === 'root' || tone === 'green' || tone === 'muted') return palette[tone];
  return palette.slots[Number(tone.slice(4)) - 1];
}
