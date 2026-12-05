export const QURAN_FONT = 'KFGQPC Hafs';
export const UI_FONT = 'Amiri';
export const UI_FONT_BOLD = 'Amiri-Bold';

export const UI_FONT_METRICS = { unitsPerEm: 1000, ascender: 1124, descender: -634 };
export const UI_LINE = (UI_FONT_METRICS.ascender - UI_FONT_METRICS.descender) / UI_FONT_METRICS.unitsPerEm;
export const fittedLine = (fontSize: number, lineHeight: number) => Math.max(lineHeight, Math.ceil(fontSize * UI_LINE));
