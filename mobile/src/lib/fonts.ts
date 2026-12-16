export const QURAN_FONT = 'KFGQPC Hafs';
export const UI_FONT = 'Amiri';
export const UI_FONT_BOLD = 'Amiri-Bold';

export const FONT_ROLE: Readonly<Record<string, 'ui' | 'uiBold' | 'quran'>> = { [UI_FONT]: 'ui', [UI_FONT_BOLD]: 'uiBold', [QURAN_FONT]: 'quran' };
export const MARKS_LINE = 2.4;
export const markedLine = (size: number) => { 'worklet'; return Math.ceil(size * MARKS_LINE); };
