import type { Palette } from '@/lib/theme';

export const stepTones = (palette: Palette) => ({ left: palette.toggleOff, read: palette.scheme === 'dark' ? palette.highlight : palette.ink });
