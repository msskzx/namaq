import { lettersOf } from './quranText/letters';

// see docs/tajweed-colours.md
export const TAJWEED_RULES = [
  { id: 'lazim', name: 'مد لازم' },
  { id: 'joined', name: 'مد متصل ومنفصل' },
  { id: 'pausal', name: 'مد عارض للسكون' },
  { id: 'ghunnah', name: 'غنة' },
  { id: 'qalqalah', name: 'قلقلة' },
  { id: 'silent', name: 'لا يُنطق' },
] as const;

export type TajweedRule = (typeof TAJWEED_RULES)[number]['id'];

const PLAIN = '0';

export const tajweedCode = (rule: TajweedRule | undefined) => (rule ? String(TAJWEED_RULES.findIndex(({ id }) => id === rule) + 1) : PLAIN);

export type TajweedPart = { text: string; rule?: TajweedRule };

export function tajweedParts(word: string, codes: string | undefined): TajweedPart[] {
  const letters = lettersOf(word);
  if (!codes || letters.filter(letter => letter.trim()).length !== codes.length) return [{ text: word }];
  let at = 0;
  return letters.reduce<TajweedPart[]>((parts, text) => {
    const rule = text.trim() ? TAJWEED_RULES[Number(codes[at++]) - 1]?.id : undefined;
    const last = parts.at(-1);
    return last && last.rule === rule ? [...parts.slice(0, -1), { text: last.text + text, rule }] : [...parts, { text, rule }];
  }, []);
}

let read: ((ayah: string) => string) | undefined;
const ayat = new Map<string, string[]>();

export function installTajweed(reader: NonNullable<typeof read>) {
  read = reader;
  ayat.clear();
}

export function tajweedOf(ayah: string): string[] {
  if (!read) throw Error('The tajweed marks have not opened');
  const known = ayat.get(ayah) ?? read(ayah).split(' ');
  ayat.set(ayah, known);
  return known;
}
