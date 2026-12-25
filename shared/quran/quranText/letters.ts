const MARKS = '\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED';
const LETTER = new RegExp(`[^${MARKS}][${MARKS}]*`, 'g');

export const lettersOf = (word: string): string[] => word.match(LETTER) ?? [];
