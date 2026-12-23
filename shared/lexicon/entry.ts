import { normalizeWord } from '../quran/normalize';

export const fold = (text: string) => normalizeWord(text).replace(/[ؤئء]/g, 'ا');
const HEADING = /^[ء-ي]+(?: [ء-يـ]+){1,4}(?=:)/;
export const headingOf = (heading: string, raw: string) => heading ? raw.match(HEADING)?.[0] ?? null : null;
